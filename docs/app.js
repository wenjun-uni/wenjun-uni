const $=id=>document.getElementById(id),params=new URLSearchParams(location.search);
let en=params.get('lang')==='en',show=params.get('show')||'featured';
const tr=(cn,eng)=>en?eng:cn;
function el(tag,txt='',cl=''){const x=document.createElement(tag);if(cl)x.className=cl;if(txt)x.textContent=txt;return x}
function link(txt,href,cl=''){const x=el('a',txt,cl);x.href=href;return x}
function change(val){show=val;$('query').value='';paint()}
function paint(){
 document.documentElement.lang=tr('zh-Hans','en');
 $('lang').textContent=tr('English','中文');$('kicker').textContent=tr('独立开发者  /  WENJUN','INDEPENDENT DEVELOPER  /  WENJUN');
 $('title').textContent=tr('项目手记','Project notes');
 $('lead').textContent=tr('从一张询价单到一条电池产线，我把想弄懂的流程做成可以动手试的工具。','I build tools to understand how things work, from quoting an export order to assembling a battery cell.');
 $('jump').textContent=tr('浏览全部 34 个项目 ↓','Browse all 34 projects ↓');$('back').textContent=tr('回顶部 ↑','Back to top ↑');
 $('query').placeholder=tr('搜索项目或技术','Search name or stack');
 $('foot').textContent=tr('请用示例数据体验。第三方组件和数据的许可见各项目说明。','Use sample data. See each repository for third-party credits and data terms.');
 const opts={featured:tr('精选','Selected'),demo:tr('在线演示','Live demos'),all:tr('全部','All'),...Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,v[+en]]))};
 if(!Object.hasOwn(opts,show))show='featured';
 const q=$('query').value.trim().toLowerCase(),match=p=>[p.title,p.slug,p.cn,p.en,...p.tags].join(' ').toLowerCase().includes(q);
 const list=projects.filter(p=>q?match(p):show==='featured'?p.rank:show==='demo'?p.live:show==='all'||show===p.cat);
 const gallery=show==='featured'&&!q;
 if(gallery)list.sort((a,b)=>a.rank-b.rank);
 $('nav').replaceChildren();for(const [key,text] of Object.entries(opts)){const b=el('button',text);b.setAttribute('aria-pressed',String(!q&&key===show));b.onclick=()=>change(key);$('nav').append(b)}
 $('hint').textContent=list.length?String(list.length).padStart(2,'0')+tr(' 个项目',' PROJECTS')+'    /    '+(q?tr('搜索全部项目','Search across all projects'):show==='demo'?tr('仅使用示例数据，部分演示需要 WebGL。','Use sample data only. Some demos need WebGL.'):opts[show]):tr('没有匹配的项目。试试 Python 或 3D。','No results. Try Python or 3D.');
 const grid=$('items');grid.className=gallery?'gallery':'list';grid.replaceChildren();
 for(const [i,p] of list.entries()){
  const a=el('article'),repo='https://github.com/wenjun-uni/'+p.slug,local='demo/'+p.slug+'/',num=String(i+1).padStart(2,'0'),intro=el('div'),title=el('h3');title.append(link(p.title,repo));intro.append(title);
  if(gallery){const pic=link('',p.live?local:repo,'shot');const img=el('img');img.alt=p.title+tr(' 实际界面',' interface');img.src='images/'+p.slug+'.png';if(i>1)img.loading='lazy';pic.append(img);a.append(pic);const m=el('div','','meta');m.append(el('span',num+'  /  '+groups[p.cat][+en]),el('span',p.tags.slice(0,2).join(' · ')));a.append(m)}
  else{a.append(el('span',num,'num'));intro.append(el('span',p.tags.slice(0,3).join(' · '),'tags'))}
  a.append(intro,el('p',en?p.en:p.cn));
  const links=el('div','','links');if(p.live)links.append(link(tr('在线体验 ↗','Try demo ↗'),local));else if(p.rank)links.append(link(tr('操作演示 ↗','Walkthrough ↗'),repo+'/blob/main/showcase/demo.gif'));
  links.append(link(tr('代码与说明','Code & docs'),repo+(en?'/blob/main/README.en.md':'')));a.append(links);grid.append(a)
 }
 const u=new URL(location.href);u.search='';if(show!=='featured')u.searchParams.set('show',show);if(en)u.searchParams.set('lang','en');history.replaceState(null,'',u);
}
$('query').oninput=paint;$('lang').onclick=()=>{en=!en;paint()};$('jump').onclick=()=>change('all');paint();
