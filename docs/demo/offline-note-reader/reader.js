(() => {
 const el=id=>document.getElementById(id), all=s=>Array.from(document.querySelectorAll(s))
 const q=el('q'), toc=el('toc'), panel=el('menu'), links=all('.group a'), pages=all('article')
 const byKey=new Map(pages.map(a=>[a.id, a]))
 const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/\s+/gu,'')
 const corpus=new Map(pages.map(a=>[a.id,normalize(a.querySelector('h1').textContent+' '+a.querySelector('.summary').textContent+' '+a.querySelector('.by').textContent+' '+a.querySelector('.prose').textContent)]))
 const idOf=a=>a.getAttribute('href').slice(1)
 function expand(on){toc.classList.toggle('expanded',on);panel.setAttribute('aria-expanded',String(on));panel.textContent=on?'收起':'目录'}
 function filter(){
   const tests=q.value.trim().split(/\s+/u).map(normalize)
   let n=0
   links.forEach(a=>{a.hidden=!tests.every(t=>corpus.get(idOf(a)).includes(t));if(!a.hidden)n++})
   all('.group').forEach(g=>g.hidden=!g.querySelector('a:not([hidden])'))
   el('count').textContent=n+' 篇'; el('empty').hidden=n!==0; toc.scrollTop=0
 }
 function show(){
   const id=byKey.has(location.hash.slice(1))?location.hash.slice(1):pages[0].id
   pages.forEach(a=>a.hidden=a.id!==id)
   for(const a of all('.group a,.fast a')){
     if(idOf(a)===id)a.setAttribute('aria-current','page')
     else a.removeAttribute('aria-current')
   }
   expand(false)
   document.title=el('title-'+id).textContent+' · 最强大脑'
   window.scrollTo(0,0)
   const a=links.find(a=>idOf(a)===id)
   if(!a.hidden && window.innerWidth>800){
     const d=a.getBoundingClientRect(), b=toc.getBoundingClientRect()
     if(d.top<b.top || d.bottom>b.bottom)toc.scrollTop+=d.top-b.top-b.height/3
   }
 }
 panel.addEventListener('click',()=>expand(!toc.classList.contains('expanded')))
 q.addEventListener('focus',()=>{if(window.innerWidth<=800)expand(true)})
 q.addEventListener('input',()=>{filter();if(window.innerWidth<=800)expand(true)})
 q.addEventListener('keydown',e=>{
   if(e.key==='Enter'){const a=links.find(k=>!k.hidden);if(a){q.blur();a.click()}}
   if(e.key==='Escape'){q.value='';filter();expand(false);q.blur()}
 })
 document.addEventListener('click',e=>{
   const a=e.target.closest('a[href^="#a"]')
   if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
   e.preventDefault()
   if(location.hash!==a.hash){try{history.pushState(null,'',a.hash)}catch{location.hash=a.hash}}
   show()
 })
 window.addEventListener('popstate',show);window.addEventListener('hashchange',show)
 document.documentElement.classList.add('js');filter();show()
})()
