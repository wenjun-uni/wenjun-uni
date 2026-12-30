"""Re-score the bundled data without opening a network connection. Python 3.9+."""
import json,csv,sys,statistics
from pathlib import Path
ROOT = Path(__file__).resolve().parent
def read(file):
    return json.loads((ROOT/file).read_text(encoding='utf8'))
def table(file):
    with (ROOT/file).open(encoding='utf-8-sig') as f:
        return list(csv.DictReader(f))
def verify(ok):
    if not ok:
        raise ValueError('Missing, duplicate or inconsistent source rows')
def metrics(rows):
    print('                                      exact    wrong-fill    known-correct    invalid')
    for arm in 'AB':
        a=[r for r in rows if r['expected']==0]
        b=[r for r in rows if r['expected']>0]
        print(f"{arm:>35}   {sum(i[arm]==i['expected'] for i in rows)}/{len(rows)}       {sum(i[arm] not in [None,0] for i in a)}/{len(a)}          {sum(i[arm]==i['expected'] for i in b)}/{len(b)}             {sum(i[arm] is None for i in rows)}")
def run():
    data=read(Path(sys.argv[1]).resolve() if len(sys.argv)>1 else 'lab/observed.json')
    tests=table('lab/testset.csv')
    by={(r['id'],r['arm']):r for r in data['rows']}
    verify(len(by)==len(data['rows'])==32 and len(set(r['id'] for r in tests))==len(tests)==16)
    for t in tests:
        t['expected']=int(t['expected'])
        for arm in 'AB':
            try:
                out=json.loads(by[t['id'],arm]['output'])
                valid=type(out) is dict and set(out)=={'quantity'} and type(out['quantity']) is int and out['quantity']>=0
                t[arm]=out['quantity'] if valid else None
            except ValueError:
                t[arm]=None
    print('Paired prompts / 16');metrics(tests)
    for arm in 'AB':
        print(arm,'errors', [t['id'] for t in tests if t[arm]!=t['expected']])
        print(arm,'median seconds incl first call', round(statistics.median(x['seconds'] for x in data['rows'] if x['arm']==arm),3))
    base=table('archive/inquiry/results.csv')
    q=read('archive/inquiry/inquiries.json')+read('archive/inquiry/unseen.json')
    verify(len(base)==len(q)==36)
    older=[]
    for r,known in zip(base,q):
        verify(r['英文询盘']==known[1] and str(known[2] or '')==r['数量标准答案'])
        t=dict(id=r['批次']+'-'+r['题号'],topic=r['类型'],email=r['英文询盘'],expected=int(r['数量标准答案'] or 0),A=int(r['原逻辑结果'] or 0),B=int(r['加规则后结果'] or 0))
        for arm,k in [('A','原逻辑正确'),('B','加规则后正确')]:
            verify((t[arm]==t['expected'])==(r[k]=='True'))
        older.append(t)
    for i in ['1','2']:
        print('Archive, group '+i);metrics([r for r in older if r['id'].startswith(i+'-')])
    a=read('archive/order/local_results.json')
    verify(len(a['cases'])==12 and {(r['label'],r['trial']) for r in a['cases']}=={(l,k) for l in ['csv','zh','reverse','revision'] for k in [1,2,3]})
    for r in a['cases']:
        out=json.loads(r['output'])
        verify(set(out)=={'rows'} and sorted(out['rows'],key=lambda z:z['line'])==a['expected'] and r['correct'])
    print('Archive / 12 of 12 matched one order')
    if len(sys.argv)==1:
        obj=dict(fresh=tests,older=older,prompts=data['prompts'])
        path=ROOT/'cases.js'
        verify(path.read_text(encoding='utf8')=='const cases='+json.dumps(obj,ensure_ascii=False)+';\n')
        print('Page snapshot OK')
if __name__=='__main__':run()
