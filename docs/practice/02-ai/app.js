'use strict';
const $=id=>document.getElementById(id);
function el(tag,text='',cls=''){
  let node=document.createElement(tag); node.textContent=text;node.className=cls;return node;
}
let timer;
function notify(msg){
 clearTimeout(timer);$('toast').textContent=msg;timer=setTimeout(()=>$('toast').textContent='',5100);
}
if(!/\/02-ai\/(?:index.html)?$/.test(location.pathname)||location.protocol==='file:'&&!decodeURIComponent(location.pathname).includes('运营实战/02-ai/'))$('back').href='https://github.com/wenjun-uni/ops-portfolio';
function view(id){
 if(!['read','how','log'].includes(id))id='read';
 document.querySelectorAll('main>section').forEach(s=>s.hidden=s.id!==id);
 document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.go===id));
 window.scrollTo(0,0);
}
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{if(location.hash==='#'+b.dataset.go)view(b.dataset.go);else location.hash=b.dataset.go});
window.addEventListener('hashchange',()=>view(location.hash.slice(1)));
view(location.hash.slice(1));
document.querySelectorAll('[data-copy]').forEach(b=>b.onclick=async()=>{
 const node=$(b.dataset.copy);
 try{await navigator.clipboard.writeText(node.textContent);notify('已复制，发布前请亲自核实。')}
 catch(e){const r=document.createRange();r.selectNodeContents(node);const sel=window.getSelection();sel.removeAllRanges();sel.addRange(r);notify('内容已选中，请使用系统复制。')}
});
const showQ=x=>x===0?'留空':x===null?'无效':String(x);
for(const arm of ['A','B'])cases.fresh.filter(x=>!x.expected).forEach(x=>$('bar'+arm).append(el('i','',x[arm]?'bad':'')));
$('short').textContent='A　'+cases.prompts.A;
$('long').textContent='B　'+cases.prompts.B;
let selection=[];
function stats(id,fields){
 const nodes=fields.map(([label,val,bad])=>{const n=el('div','',bad?'warn':'');n.append(el('small',label),el('strong',val));return n});
 $(id).replaceChildren(...nodes);
}
function detail(){
 const x=selection.find(row=>row.id===$('msg').value);
 const old=$('set').value==='older';
 $('settings').hidden=old;
 $('email').textContent=x.email;
 stats('scores',[['预期',showQ(x.expected)],[old?'原逻辑':'短提示 A',showQ(x.A),x.A!==x.expected],[old?'加拦截':'加规则 B',showQ(x.B),x.B!==x.expected]]);
 const a=x.A===x.expected,b=x.B===x.expected;
 $('finding').textContent=(!old&&x.id==='05')?'240 是上次收货数。邮件说下次订单还未确认，当前数量应留空。':(a&&b?'两种处理都符合本题标准。':a?'只有第一种处理符合预期。':b?'第二种处理纠正了本题错误。':'两种处理都没有给出预期结果。')+(x.expected===0?' 本题没有唯一且明确的本次采购数量。':' 以本次明确询价的数量和报价单位为准。');
 $('limit').textContent=old?'同一模型输出，第二列为原处理，第三列加关键词拦截。编号前缀为批次。':'每封邮件各提示只跑一次，橙底为未通过。只计单个数量。';
}
function options(preferred){
 selection=cases[$('set').value].filter(x=>!$('only').checked||x.A!==x.expected||x.B!==x.expected);
 $('msg').replaceChildren(...selection.map(x=>new Option(x.id+'　'+x.topic,x.id)));
 if(selection.some(x=>x.id===preferred))$('msg').value=preferred;
 $('total').textContent='已选范围共 '+selection.length+' 封，选择一封查看';
 detail();
}
$('next').onclick=()=>{$('msg').selectedIndex=($('msg').selectedIndex+1)%selection.length;detail()};
$('msg').onchange=detail;$('only').onchange=()=>options($('msg').value);$('set').onchange=()=>options('');options('05');

const KEY='wenjun.aitask.log.v1';
const form=$('record'),tasks=['英文询盘与报价','海外产品调研','英文岗位核查','简历修改','视频制作','网站搭建','其他任务'];
const hints=[
 '逐项核对商品、数量与原句。历史收货量不能当成新订单，数量未定时要留空。',
 '抽查关键型号的官方页面，确认容量单位与配件，查不到的内容明确标为待确认。',
 '指出工时、住宿与培训对应的英文原句，区分预计和保证，冲突时保留英文追问。',
 '对照原始经历核对每项职务、时间与数字。没有材料支持的业绩不写入。',
 '导出后在目标设备完整播放一遍。检查开头、转场、字幕可读性和音画同步。',
 '用全新浏览器窗口在手机宽度下走完核心任务，核对结果是否保存，能否返回修改。',
 '先写下谁要完成什么、结果怎么查、哪种错误出现后必须停下来。'
];
function taskHint(){$('hint').textContent=hints[tasks.indexOf($('task').value)]}
$('task').onchange=taskHint;
$('useHint').onclick=()=>{const field=form.elements.namedItem('goal');if(!field.value||confirm('用当前验收参考替换已有条件？')){field.value=$('hint').textContent;field.focus()}};
const states=['一次通过' ,'返工后通过','未完成'];
const fields=['day','task','tool','goal','status','work','review','fix','fee','baseline','note'];
const limits={tool:60,goal:140,note:400};
for(const task of tasks){$('task').add(new Option(task,task));$('scope').add(new Option(task,task))}
const today=()=>{let d=new Date();return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10)};
const day=form.elements.namedItem('day');
day.max=today();day.min='2000-01-01';
let logs=[], editing=null,protectedMode=false;
function validate(x){
 if(!x||typeof x!=='object'||Array.isArray(x)||typeof x.id!=='string'||!/^[A-Za-z0-9_-]{10,72}$/.test(x.id))throw Error('无效的备份编号。');
 if(typeof x.day!=='string'||!/^\d{4}-\d\d-\d\d$/.test(x.day)||x.day<day.min||x.day>today()||!Number.isFinite(Date.parse(x.day))||new Date(x.day).toISOString().slice(0,10)!==x.day)throw Error('请检查记录日期。');
 if(!tasks.includes(x.task)||!states.includes(x.status))throw Error('请选任务和结果。');
 for(let [k,len] of Object.entries(limits)){
   if(typeof x[k]!=='string'||!x[k].trim()||x[k].length>len) throw Error('请写明工具、完成标准和核对过程。');
 }
 for(let k of ['work','review','fix','baseline','fee']){
  if((k==='fee'||k==='baseline')&&x[k]===null)continue;
  const f=k==='fee'?100:10,n=x[k];
  if(typeof n!=='number'||!Number.isFinite(n)||n<(k==='baseline'?.1:0)||n>(k==='fee'?1000000:100000)||Math.abs(n*f-Math.round(n*f))>0.00001)throw Error('费用最多两位小数，用时最多一位小数，数字必须有效。');
 }
 if(x.work+x.fix+x.review<=0)throw Error('至少要有一项用时大于 0。');
 if((x.status==='返工后通过'&&x.fix===0)||(x.status==='一次通过'&&x.fix>0))throw Error('结果与返工用时不符，请复查。');
 return Object.fromEntries(['id',...fields].map(k=>[k,x[k]]));
}
function parse(txt){
 const data=JSON.parse(txt);
 if(data?.format!=='ai-task-v1'||!Array.isArray(data.logs)||data.logs.length>1000)throw Error('仅支持本页导出、不超过 1000 条记录的备份。');
 const records=data.logs.map(validate);
 if(new Set(records.map(x=>x.id)).size!==records.length)throw Error('备份中的编号不唯一，未导入。');
 return records;
}
function encode(arr){return JSON.stringify({format:'ai-task-v1',logs:arr})}
let lastStore=null;
try{lastStore=localStorage.getItem(KEY);if(lastStore!==null)logs=parse(lastStore)}
catch(e){protectedMode=true;$('privacy').textContent='本机无法读写既有数据，请勿刷新。本页改用临时记录，操作后及时导出备份。'}
function persist(next,message){
 if(next.length>1000)throw Error('达到 1000 条上限，请先备份。');
 if(!protectedMode){
  try{
    if(localStorage.getItem(KEY)!==lastStore)throw Error('conflict');
    const update=encode(next);localStorage.setItem(KEY,update);lastStore=update;
  }catch(e){
    if(e.message==='conflict')throw Error('记录在其他标签发生变动，请刷新后重新编辑。');
    protectedMode=true;$('privacy').textContent='本机未成功写入，当前临时记录会在关闭后丢失，请先导出备份。';
  }
 }
 logs=next;refresh();notify(protectedMode?'临时保存，请立即导出备份。':message);
}
const fmt=x=>String(Math.round(x*10)/10);
const time=x=>x.work+x.review+x.fix;
function reset(){
 editing=null;form.reset();day.value=today();taskHint();$('error').textContent='';$('formTitle').textContent='新增记录';
}
$('resetBtn').onclick=reset;
form.onsubmit=e=>{
 e.preventDefault();
 try{
   const row=Object.fromEntries(new FormData(form));row.id=editing||Date.now().toString(36)+'_'+Math.random().toString(36).slice(2);
   for(const k of Object.keys(limits))row[k]=row[k].trim();
   for(const k of ['work','review','fix','fee','baseline'])row[k]=row[k]===''?null:Number(row[k]);
   const safe=validate(row);
   $('scope').value='';
   persist(editing?logs.map(x=>x.id===editing?safe:x):[safe,...logs],editing?'修改已保存。':'已保存到本浏览器。');reset();
 }catch(e){$('error').textContent=e.message}
};
function refresh(){
 const scope=$('scope').value;
 const rows=logs.filter(x=>!scope||x.task===scope).sort((a,b)=>b.day.localeCompare(a.day));
 const n=rows.length,counts=states.map(s=>rows.filter(x=>x.status===s).length);
 stats('counts',states.map((s,i)=>[s,String(counts[i]),i===2&&counts[i]>0]));
 const sum=(arr,f)=>arr.reduce((v,x)=>v+f(x),0);
 const withFee=rows.filter(x=>x.fee!==null), paired=rows.filter(x=>x.baseline!==null&&x.status!=='未完成');
 let output=(scope||'所有任务')+' · '+n+' 条个人记录，含未完成任务。';
 output+='一次通过 '+counts[0]+' 次，返工后通过 '+counts[1]+' 次，未完成 '+counts[2]+' 次。';
 output+='\n合计 '+fmt(sum(rows,time))+' 分钟，其中核对 '+fmt(sum(rows,x=>x.review))+' 分钟，返工 '+fmt(sum(rows,x=>x.fix))+' 分钟。';
 output+='\n'+(withFee.length?'已知增量支出 ¥'+sum(withFee,x=>x.fee).toFixed(2)+'，覆盖 '+withFee.length+'/'+n+' 条。':'支出尚未记录。');
 if(paired.length){
   const diff=sum(paired,x=>x.baseline-time(x));
   output+='\n有人工对照且已完成的 '+paired.length+' 条合计比纯人工'+(Math.abs(diff)<.05?'用时相同。':(diff>0?'少用 ':'多用 ')+fmt(Math.abs(diff))+' 分钟。')+'未完成项的代价仅计入上方总用时。';
 }else output+='\n暂无已完成且有纯人工对照的记录。';
 $('brief').textContent=n?output:'还没有记录。先选一件你本来就要做的事，写清怎样才算完成。';
 $('copyBrief').disabled=!n;$('save').disabled=!logs.length;$('storage').textContent='共 '+logs.length+' 条'+(protectedMode?' · 临时':'');
 $('history').replaceChildren();
 for(let x of rows){
  const box=el('details','', 'thin');box.append(el('summary',x.day+'　'+x.tool+' · '+x.status));
  box.append(el('p',x.task+'　'+x.goal),el('p',x.note),el('p','合计 '+fmt(time(x))+' 分钟，操作 '+x.work+'，核对 '+x.review+'，返工 '+x.fix+'。增量支出 '+(x.fee===null?'未知':'¥'+x.fee.toFixed(2))+'。纯人工 '+(x.baseline===null?'未测':x.baseline+' 分钟')+'。','muted'));
  const edit=el('button','编辑'),del=el('button','删除');
  const actions=el('div','','row field');actions.append(edit,del);box.append(actions);
  edit.onclick=()=>{reset();editing=x.id;for(const k of fields)form.elements.namedItem(k).value=x[k]??'';taskHint();$('formTitle').textContent='编辑记录';form.scrollIntoView();};
  del.onclick=()=>{if(confirm('删除此条记录？此操作无法撤回。'))try{persist(logs.filter(z=>z.id!==x.id),'记录已删除。');if(editing===x.id)reset()}catch(e){notify(e.message)}};
  $('history').append(box);
 }
}
$('scope').onchange=refresh;
$('save').onclick=()=>{
 const a=el('a');a.href=URL.createObjectURL(new Blob([encode(logs)],{type:'application/json'}));a.download='ai-task-log-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
};
$('open').onclick=()=>$('upload').click();
$('upload').onchange=async()=>{
 const f=$('upload').files[0];if(!f)return;
 try{
   if(f.size>5*1024*1024)throw Error('文件超过 5 MB。');
   const data=parse(await f.text());
   const ids=new Set(logs.map(x=>x.id));
   const added=data.filter(x=>!ids.has(x.id));
   $('scope').value='';
   persist([...added,...logs],'合并 '+added.length+' 条，跳过同编号 '+(data.length-added.length)+' 条。');
 }catch(e){notify(e instanceof SyntaxError?'无法读取，请选 JSON 备份。':e.message)}
 $('upload').value='';
};
reset();refresh();
