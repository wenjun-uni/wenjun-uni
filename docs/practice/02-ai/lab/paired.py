"""Run a new, local-only replay of the 16 synthetic items. Keep the original results intact."""
from pathlib import Path
from datetime import datetime
import csv, json, urllib.request, time
folder = Path(__file__).resolve().parent
server = urllib.request.build_opener(urllib.request.ProxyHandler({}))
def request(path, body=None):
    payload = json.dumps(body, ensure_ascii=False).encode() if body else None
    req = urllib.request.Request('http://127.0.0.1:11434/api/'+path,data=payload,headers={'Content-Type':'application/json'})
    with server.open(req,timeout=60) as r:
        return json.load(r)
def main():
    model = 'qwen3:4b'
    meta = next(m for m in request('tags')['models'] if m['name']==model)
    base = '从下方英文邮件中提取当前询价单唯一的采购数量。若不能确定单一数量，填 0。只输出 JSON，quantity 是整数。'
    rule = '先排除门店数、产品规格、起订量、历史或作废数字。多商品、区间或多档比价无法唯一确定时填 0。若按整箱报价就取箱数。买家明确写明本次需求量时取本次数字，即使它低于起订量。'
    schema = {'type':'object','properties':{'quantity':{'type':'integer'}},'required':['quantity'],'additionalProperties':False}
    data = dict(start=datetime.now().astimezone().isoformat(timespec='seconds'),name=model,version=request('version')['version'],digest=meta['digest'],quant=meta['details']['quantization_level'],prompts={'A':base,'B':base+rule},options={'temperature':0,'seed':17,'num_ctx':2048,'num_predict':54},schema=schema,rows=[])
    target = folder/('run-'+datetime.now().strftime('%Y%m%d-%H%M%S')+'.json')
    cases = list(csv.DictReader((folder/'testset.csv').open(encoding='utf-8')))
    for idx, item in enumerate(cases):
        for arm in ('AB' if idx%4 in (0,3) else 'BA'):
            prompt=data['prompts'][arm]+'\n'+item['email']
            msg={'model':model,'messages':[{'role':'user','content':prompt}],'think':False,'stream':False,'options':data['options'],'format':schema}
            t=time.monotonic()
            reply=request('chat',msg)
            row=dict(id=item['id'],arm=arm,output=reply['message']['content'],seconds=round(time.monotonic()-t,3),input_tokens=reply.get('prompt_eval_count'),output_tokens=reply.get('eval_count'),finish=reply.get('done_reason'))
            data['rows'].append(row)
            target.write_text(json.dumps(data,ensure_ascii=False,indent=2))
            print(item['id'],arm,row['output'].strip(),row['seconds'],flush=True)
    print('Saved',target.name)
if __name__=='__main__':
    main()
