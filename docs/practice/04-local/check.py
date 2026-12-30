"""Offline-ready first task. Run python3 check.py with a local Ollama and qwen3:4b.
Uses only the HTTP loopback interface and synthetic text. No downloads or settings changes.
"""
import json, sys, platform, datetime
from http.client import HTTPConnection

MODEL='qwen3:4b'
PROMPT='用中文给同事写一句提醒，保留英文日期中的星期和准确时间，不要添加日期。英文原话是 The demo starts at 3 pm on Friday.'
RETRY='The demo starts at 3 pm on Friday. 请将前面这句英文译成简体中文。只输出一条中文通知，不得保留英文，保留星期、上下午和时间，不编造日期。'
def call(path, body=None):
    c=HTTPConnection('127.0.0.1',11434,timeout=120)
    try:
        c.request('GET' if body is None else 'POST','/api/'+path,
                  None if body is None else json.dumps(body).encode(),
                  {'Content-Type':'application/json'})
        r=c.getresponse()
        return r.status,json.loads(r.read())
    finally:
        c.close()

def run():
    code,version=call('version')
    if code!=200:sys.exit('Open the local Ollama app and check its version.')
    _,catalog=call('tags')
    installed=next((m for m in catalog.get('models',[]) if m['name']==MODEL),None)
    if not installed or installed.get('remote_model') or installed.get('remote_host'):
        sys.exit('This check requires the downloaded local qwen3:4b. Nothing was installed.')
    rows=[]
    for tag,task in [('qwen3:4b-demo-missing',PROMPT),(MODEL,PROMPT),(MODEL,RETRY)]:
        if tag!=MODEL and any(x['name']==tag for x in catalog.get('models',[])):
            sys.exit('Test tag is already installed. Choose a new negative control.')
        data={'model':tag,'stream':False,'think':False,'messages':[{'role':'user','content':task}],
              'options':{'temperature':0,'seed':31,'num_predict':96}}
        status,result=call('chat',data)
        rows.append(dict(request=data,status=status,reply=result.get('message',{}).get('content',''),
                         error=result.get('error'),done=result.get('done'),output_tokens=result.get('eval_count')))
    print(json.dumps(dict(when=datetime.datetime.now(datetime.timezone.utc).isoformat(timespec='seconds'),
      system=platform.system(),arch=platform.machine(),ollama=version['version'],model=MODEL,
      model_id=installed['digest'][:12],runs=rows),ensure_ascii=False,indent=2))
    if rows[0]['status']!=404 or rows[1]['status']!=200 or not rows[1]['reply'].strip():
        sys.exit(1)
if __name__=='__main__':
    try:run()
    except (OSError,ValueError,KeyError) as exc:
        sys.exit('Check the default local Ollama server. No data has been sent to a remote address. '+type(exc).__name__)
