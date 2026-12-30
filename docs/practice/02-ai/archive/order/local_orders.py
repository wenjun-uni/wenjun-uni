"""本地 Qwen 文本复核实验。只向本地 Ollama 发送虚构订单，约数分钟，要求已安装 qwen3:4b。"""
from pathlib import Path
import json, urllib.request
from collections import Counter
server=urllib.request.build_opener(urllib.request.ProxyHandler({}))
def request(route,data=None):
    req=urllib.request.Request("http://127.0.0.1:11434/api/"+route,
        data=json.dumps(data,ensure_ascii=False).encode() if data is not None else None,
        headers={"Content-Type":"application/json"})
    with server.open(req,timeout=100) as r:return json.load(r)
model="qwen3:4b"
if __name__ == '__main__':
    listing=request('tags')
    meta=next(m for m in listing['models'] if m['name']==model)
    result={'version':request("version"),'name':meta['name'],'digest':meta['digest'],'quant':meta['details']['quantization_level'],'cases':[]}
    rows=[('P-07',15),('A-10',8),('A-10',3),('B-12',18),('P-07',15),('C-32',9)]
    entries=[dict(line=i+1,sku=s,qty=q) for i,(s,q) in enumerate(rows)]
    case1='line,sku,qty\n'+'\n'.join(f'{i},{s},{q}' for i,(s,q) in enumerate(rows,1))
    case2='\n'.join(f'第{i}行 | 商品 {s} | 数量 {q} 件' for i,(s,q) in enumerate(rows,1))
    case3='\n'.join(f'数量 {q} 件 ; SKU={s} ; 行号 {i}' for i,(s,q) in reversed(list(enumerate(rows,1))))
    case4='line,sku,old qty (void),new qty (current)\n'+'\n'.join(f'{i},{s},{q+i},{q}' for i,(s,q) in enumerate(rows,1))
    schema={'type':'object','required':['rows'],'properties':{'rows':{'type':'array','items':{'type':'object','required':['line','sku','qty'],'properties':{'line':{'type':'integer'},'sku':{'type':'string'},'qty':{'type':'integer'}},'additionalProperties':False}}},'additionalProperties':False}
    template='逐行提取以下订单明细，line 为原始行号，sku 为商品代码，qty 为当前有效的件数。相同商品不合并，保留每行，不要用作废的数量。输出 rows 数组。\n'
    result.update(expected=entries,schema=schema,prompt=template)
    for r in range(3):
        for label,case in zip(['csv','zh','reverse','revision'],[case1,case2,case3,case4]):
            body={'model':model,'messages':[{'role':'user','content':template+case}],'think':False,'format':schema,'stream':False,'options':{'temperature':0,'seed':17,'num_ctx':4096,'num_predict':350}}
            out=request('chat',body)
            msg=out['message']['content']
            try:
                obj=json.loads(msg);actual=obj['rows']
                valid=type(obj)==dict and set(obj)=={'rows'} and type(actual)==list and all(type(x)==dict and set(x)=={'line','sku','qty'} and type(x['line'])==int and type(x['qty'])==int and type(x['sku'])==str for x in actual)
            except (TypeError,KeyError,ValueError):valid=False
            correct=bool(valid and sorted(actual,key=lambda x:x['line'])==entries)
            result['cases'].append(dict(label=label,trial=r+1,source=case,output=msg,valid=valid,correct=correct,done=out.get('done_reason')))
            print(label,r+1,valid,correct,flush=True)
            Path('local_results.json').write_text(json.dumps(result,indent=2,ensure_ascii=False))
