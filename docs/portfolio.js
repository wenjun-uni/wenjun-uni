const github='https://github.com/wenjun-uni/';
const portfolio=[
 ['SWT Fieldbook','swt','swt-fieldbook','ai','AI 质量评测','AI evaluation','短提示能让回答更可靠吗？','Can a shorter prompt make answers more reliable?','用 16 段虚构材料生成 56 份回答。短提示能稳定生成问句，却仍会漏掉冲突信息。两个候选版本均暂缓上线。','I compared 56 local model outputs across 16 fictional excerpts. Both prompt changes could miss conflicting conditions. I would hold both pending further review.'],
 ['AI Feedback Lab','feedback','ai-feedback-lab','ai','用户反馈与原型','Feedback and recovery','最后一步失败了，还能找回之前的回答吗？','What can a user recover if the last step fails?','70 条公开问题帖里，8 条包含同一条报错。原型根据是否还有可用回答，提供两条恢复路径。尚未测量恢复率。','Eight of 70 GitHub issues contained the same error. The bilingual prototype separates partial from empty results. Recovery rates have yet to be tested.'],
 ['One Stop','mandarin','mandarin-audio-pilot','ops ai','海外市场研究','Market discovery','纽约的临展更新，真正慢在哪一步？','What slows down a Mandarin audio update?','对照 5 家文化机构的公开资料，模拟改录 6 个展点的工时。先验证录音是不是瓶颈，再考虑投入。尚无馆方合作。','I reviewed five cultural institutions and modeled a six-stop update. Test whether recording is the bottleneck before investing. No museum partnerships or savings are claimed.'],
 ['Olist Support Ops','olist','olist-support-ops','ops','电商经营分析','Marketplace operations','每日人力上限会改变市场选择吗？','Does daily capacity change where to run a pilot?','从 40,270 笔已送达订单的分析出发，再按客服能行动的时间重排队列。用历史数据比较 60 种条件，未测干预效果。','I started with 40,270 delivered orders and separately replayed the support queue under 60 combinations. The replay measures coverage, not the effect of outreach.'],
 ['One Thing I Miss','someday','someday-winter-post','ops','海外增长实验','Growth design','一张壁纸，怎样才算一次有效使用？','When does making a wallpaper count as activation?','用 SOMEDAY 比较两种内容切入点。以保存并能打开壁纸为标准，区分现场观察与本人自述。10 人和 100 人都是目标。','Two campaign angles for students abroad. Activation requires opening a saved wallpaper. Observed saves and self-reports are tracked separately. 10 and 100 are targets.']
];
let lang=new URLSearchParams(location.search).get('lang')==='en',mode='all',cap='3';
const $=id=>document.getElementById(id),all=q=>[...document.querySelectorAll(q)],tr=(z,e)=>lang?e:z;
const captions=all('[data-en]');captions.forEach(x=>x.dataset.zh=x.textContent);
function chart(){
 const [a,b,c,d]={3:[57,78,48,95],10:[79,130,85,178],all:[79,130,91,201]}[cap];
 $('rj').textContent=a+' / '+b;$('sp').textContent=c+' / '+d;
 $('rio').style.width=a+'%';$('sao').style.width=c+'%';
 let diff=Math.abs(a-c),name=a>c?tr('里约州','Rio'):tr('圣保罗州','São Paulo');
 $('result').textContent=tr((cap==='all'?'处理量不限':'每天 '+cap+' 单')+'时，'+name+'的队列多覆盖 '+diff+' 笔后续低分订单。',(cap==='all'?'With no cap':'At '+cap+' orders a day')+', '+name+' reaches '+diff+' more orders that later received low ratings.');
 all('[data-cap]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.cap===cap))
}
function render(){
 document.documentElement.lang=tr('zh-Hans','en');document.title=tr('Wenjun · AI 产品运营与海外商业运营','Wenjun · AI Product & International Operations');
 captions.forEach(x=>x.textContent=lang?x.dataset.en:x.dataset.zh);
 $('lang').textContent=tr('English','中文');
 $('headline').innerHTML=tr('AI 产品运营<br>与海外商业运营','AI Product &amp;<br>International<br>Operations');
 for(const id of ['tryall','start'])document.getElementById(id).href='practice/index.html'+(lang?'?lang=en':'');
 const arch='projects.html';
 document.querySelector('.archive').href=arch+(lang?'?lang=en':'');
 document.querySelector('.demo').href=arch+'?show=demo'+(lang?'&lang=en':'');
 all('[data-mode]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.mode===mode));chart();
 $('cases').innerHTML=portfolio.filter(x=>mode==='all'||x[3].includes(mode)).map(([title,slug,repo,tracks,tag,tagEn,q,qEn,text,textEn])=>{
 const demo='cases/'+slug+'/'+(slug==='mandarin'&&!lang?'brief.html':slug==='feedback'&&lang?'prototype.html?lang=en':'index.html');
 return '<article><div><div class="type">'+tr(tag,tagEn)+'</div><h3><a href="'+demo+'">'+title+'</a></h3></div><div><h4>'+tr(q,qEn)+'</h4><p>'+tr(text,textEn)+'</p></div><div class="actions"><a href="'+demo+'">'+tr('查看案例','View case')+'</a><a href="'+github+repo+(slug==='swt'||slug==='someday'?'/tree/main/operations':'')+'">GitHub</a></div></article>'
 }).join('')
}
$('lang').onclick=()=>{lang=!lang;const url=new URL(location.href);if(lang)url.searchParams.set('lang','en');else url.searchParams.delete('lang');history.replaceState(null,'',url);render()}
all('[data-mode]').forEach(x=>x.onclick=()=>{mode=x.dataset.mode;render()})
all('[data-cap]').forEach(x=>x.onclick=()=>{cap=x.dataset.cap;chart()})
render()
