"""Compare the public issue slice with the local audit. Never prints posts or user data."""
import json,urllib.request,csv,pathlib
known=list(csv.DictReader(pathlib.Path(__file__).with_name('issues.csv').open(encoding='utf-8-sig')))
for j,p in enumerate('AB',1):
 url='https://api.github.com/repos/karpathy/llm-council/issues?state=all&per_page=100&sort=created&direction=asc&page='+str(j)
 with urllib.request.urlopen(url, timeout=30) as f: items=json.load(f)
 issues=[i for i in items if 'pull_request' not in i]
 ids={i['number'] for i in issues}
 matched={i['number'] for i in issues if 'unable to generate final synthesis' in (i['title']+' '+(i['body'] or '')).lower()}
 baseline={int(i['n']) for i in known if i['part']==p}
 old={int(i['n']) for i in known if i['part']==p and i['match']=='1'}
 print(p,len(issues),'issues / matches',sorted(matched),'membership diff',sorted(ids^baseline),'matching diff',sorted(old^matched))
