'use strict';
const $=selector=>document.querySelector(selector), all=selector=>[...document.querySelectorAll(selector)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths={
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.7"/><rect x="14" y="3" width="7" height="7" rx="1.7"/><rect x="3" y="14" width="7" height="7" rx="1.7"/><rect x="14" y="14" width="7" height="7" rx="1.7"/>',
 spark:'<path d="M10 3.6c-.9 6.2-2 7.5-8 8.4 6 .9 7.1 2.2 8 8.4.9-6.2 2-7.5 8-8.4-6-.9-7.1-2.2-8-8.4Z"/><path d="M19 2v5m-2.5-2.5h5M19 17v4m-2-2h4"/>',
 chat:'<path d="M21 11.6c0 4.7-4 8.5-9 8.5-1.5 0-2.6-.2-3.8-.7L3 21l1.4-4.6A8.2 8.2 0 0 1 3 11.6C3 7 7 3 12 3s9 4 9 8.6Z"/><path d="M8 12h.1m3.9 0h.1m3.9 0h.1" stroke-width="2.4"/>',
 sun:'<circle cx="12" cy="12" r="4.3"/><path d="M12 1v2m0 18v2M1 12h2m18 0h2M4.2 4.2l1.5 1.5m12.6 12.6 1.5 1.5M4.2 19.8l1.5-1.5M18.3 5.7l1.5-1.5"/>',
 moon:'<path d="M20.8 14.8A9.2 9.2 0 0 1 9.2 3.2a9.2 9.2 0 1 0 11.6 11.6Z"/>',
 compare:'<rect x="2" y="4" width="20" height="16" rx="3"/><path d="M12 4v16M6 9h2m-2 4h2m8-4h2m-2 4h2"/>',
 menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',close:'<path d="M6 6l12 12M6 18 18 6"/>',back:'<path d="m15 5-7 7 7 7"/>',
 sheet:'<path d="M9 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-3M8 11h8m-8 5h6"/><rect x="9" y="2" width="6" height="4" rx="1"/>',
 plus:'<path d="M4 12h16m-8-8v16"/>',down:'<path d="m6 9 6 6 6-6"/>',
 share:'<g><circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><circle cx="5" cy="12" r="3"/><path d="m7.8 10.6 7.5-4.2m-7.5 7 7.5 4.2"/></g>',
 copy:'<rect x="8" y="8" width="13" height="13" rx="2.5"/><path d="M16 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2"/>',
 save:'<path d="M5 3h12l4 4v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM8 3v6h8V3M8 21v-7h8v7"/>'
};
const ico=(n,s=19)=>'<svg width="'+s+'" height="'+s+'" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round">'+paths[n]+'</svg>';
const money=n=>n===null?'单独询价':'¥'+n.toLocaleString('zh-CN',{maximumFractionDigits:2});
const price=(p,from=false)=>'<span class="price">'+(p.price===null?'详询':'<em>¥</em>'+esc(money(p.price).slice(1))+'<small>/ '+esc(p.period)+(from?'起':'')+'</small>')+'</span>';
const pickById=id=>items.find(p=>p.id===id);
const select=(id,aria,choices,active)=>'<div class="sel"><select id="'+id+'" aria-label="'+aria+'">'+choices.map(([val,text])=>'<option value="'+esc(val)+'" '+(String(active)===String(val)?'selected':'')+'>'+esc(text)+'</option>').join('')+'</select>'+ico('down',17)+'</div>';
function theme(dark){
 document.documentElement.classList.toggle('night',dark);
 const btn=$('[data-act="theme"]');
 btn.innerHTML=ico(dark?'sun':'moon',20);
 btn.setAttribute('aria-pressed',String(dark));
 try{localStorage.setItem('spectra-night',dark?'1':'0')}catch{}
}

function saveText(name,text){
 const url=URL.createObjectURL(new Blob(['\uFEFF',text],{type:'text/plain;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download=''+name+'.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)
}
const options=items.map(p=>[p.id,p.name]);
$('#options').innerHTML=select('left','左侧服务',options,items[0].id)+select('right','右侧服务',options,items[1].id);
$('#cards').innerHTML=items.map(p=>'<button type="button" class="card" data-use="'+esc(p.id)+'" style="--tint:'+p.rgb+';--l1:rgba('+p.rgb+',.7);--l2:rgb('+p.rgb+')"><span class="cardname"><span class="icon-tile">'+ico(p.icon,23)+'</span><b>'+esc(p.name)+'</b></span><span class="cardtext">'+esc(p.use)+'</span><span class="cardfoot">'+price({price:p.month,period:'月'})+'<span class="cardlink">试算</span></span></button>').join('');
let cycle='month',summary='';
const cols=[$('#left'),$('#right')];let previous=cols.map(c=>c.value);
function draw(i){
 if(i!==undefined&&cols[0].value===cols[1].value)cols[1-i].value=previous[i];
 previous=cols.map(c=>c.value);
 const pair=previous.map(pickById);
 const line=(name,fn)=>'<div class="compare-row"><p class="field">'+name+'</p><div class="two">'+pair.map(p=>'<div>'+fn(p)+'</div>').join('')+'</div></div>';
 $('#matrix').innerHTML=line('适合用途',p=>esc(p.use))+line('产出示例',p=>esc(p.output))+line('每席月付',p=>money(p.month))+line('每席年付',p=>money(p.year));
 all('[data-use]').forEach(c=>c.setAttribute('aria-pressed',String(c.dataset.use===pair[0].id)));
 calculate();
}
function calculate(){
 const p=pickById(cols[0].value),seats=Number($('#seats').value);
 const valid=Number.isInteger(seats)&&seats>=1&&seats<=999;
 $('#current').textContent=p.name+' · 使用左侧对比项';
 all('[data-cycle]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.cycle===cycle)));
 $('#download').disabled=!valid;
 $('#bill').textContent=cycle==='year'?'年付合计':'月付合计';
 $('#total').textContent=valid?money(p[cycle]*seats):'—';
 $('#detail').textContent=valid?seats+' 席 × '+money(p[cycle])+'。'+(cycle==='year'?'比连续月付 12 个月少 '+money((12*p.month-p.year)*seats)+'。':'连续月付一年合计 '+money(12*p.month*seats)+'。'):'请输入 1 到 999 之间的整数。';
 summary=[p.name,$('#bill').textContent,$('#total').textContent,$('#detail').textContent,'虚构演示数据'].join('\n');
}
cols.forEach((el,i)=>el.onchange=()=>draw(i));
all('[data-use]').forEach(b=>b.onclick=()=>{cols[0].value=b.dataset.use;draw(0)});
all('[data-cycle]').forEach(b=>b.onclick=()=>{cycle=b.dataset.cycle;calculate()});
$('#seats').oninput=calculate;
$('#download').onclick=()=>saveText('预算说明',summary);
$('#theme').onclick=()=>theme(!document.documentElement.classList.contains('night'));
let night=false;try {night=localStorage.getItem('spectra-night')==='1'}catch{}
theme(night);draw();
