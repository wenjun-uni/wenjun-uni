'use strict';
const $=id=>document.getElementById(id);
const demos={
 A:'职位：海外社媒运营\n公司：示例工作室甲\n城市：上海\n月薪 9-13K\n负责 Instagram 和 YouTube 的社交媒体运营、短视频脚本与海外社群互动。',
 B:'职位：AI 产品运营\n公司：示例工作室乙\n城市：杭州\n月薪 11-16K\n负责 AI 产品体验、用户反馈、产品迭代、AIGC 用户教育和知识库维护。',
 C:'职位：数字营销策划\n公司：示例工作室丙\n城市：广州\n月薪 12-15K\n负责广告创意、素材策划、营销投放、转化率复盘与落地页 A/B 测试。'
};
let result, jobs=[],timeout;
const storageKey='jobfit:tracker:v1';
function statusText(s){clearTimeout(timeout);document.querySelector('output').textContent=s;timeout=setTimeout(()=>document.querySelector('output').textContent='',2600)}
try {const saved=JSON.parse(localStorage.getItem(storageKey));if(Array.isArray(saved)) jobs=saved.filter(x=>x&&typeof x.title==='string'&&typeof x.stage==='string')}catch{statusText('本机存储不可用')}
function run(version){
 const body=$('jd').value.trim();
 if(!body){$('match').hidden=true;statusText('请先粘贴一份岗位说明');return}
 const r=result=JobFit.analyze(body,{targetCity:$('city').value,minK:Number($('min').value),excludeSales:$('sales').checked,version});
 $('title').textContent=r.title||'未命名职位';
 $('meta').textContent=[r.company,r.city,r.salary].filter(Boolean).join(' · ');
 $('scores').replaceChildren();
 for(const [key,v] of Object.entries(r.scores)){
  const b=document.createElement('button');b.textContent=JobFit.profiles[key].short+' '+v;
  b.setAttribute('aria-pressed',String(r.version===key));b.onclick=()=>run(key);$('scores').append(b)
 }
 $('tags').textContent=r.hits.join(' · ')||'暂未识别到岗位关键词。';
 $('risks').textContent=r.risks.join('\n')||'未发现明显冲突，仍需核实实际要求。';
 $('ideas').textContent=r.evidence.join('\n');
 $('draft').value=r.greeting;$('match').hidden=false;
}
function update(){try{localStorage.setItem(storageKey,JSON.stringify(jobs))}catch{statusText('本次修改仅保留到关闭页面')}draw()}
function draw(){
 const body=document.querySelector('tbody');body.replaceChildren();
 for(const [i,job] of jobs.entries()){
  const tr=body.insertRow(),label=tr.insertCell();
  const detail=document.createElement('details'),name=document.createElement('summary');
  name.textContent=[job.company,job.title].filter(Boolean).join(' · ');
  detail.append(name,document.createTextNode(job.draft||''));label.append(detail);
  const stage=document.createElement('select');stage.setAttribute('aria-label','跟进阶段');
  for(const v of ['待联系','已沟通','面试中','已结束'])stage.add(new Option(v,v,false,v===job.stage));
  stage.onchange=()=>{job.stage=stage.value;update()};tr.insertCell().append(stage);
  const drop=document.createElement('button');drop.textContent='移除';drop.dataset.drop=String(i);
  drop.onclick=()=>{jobs.splice(i,1);update()};tr.insertCell().append(drop)
 }
 $('export').disabled=!jobs.length
}
$('save').onclick=()=>{
 if(!result)return;
 const record={title:result.title||'未命名职位',company:result.company,city:result.city,category:JobFit.profiles[result.version].short,draft:$('draft').value,stage:'待联系'};
 const prev=jobs.find(x=>x.title===record.title&&x.company===record.company);
 if(prev)Object.assign(prev,record,{stage:prev.stage});else jobs.unshift(record);
 statusText('已更新跟进');update()
};
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('draft').value);statusText('已复制')}catch{$('draft').select();statusText('选中文字后手动复制')}};
$('export').onclick=()=>{
 const quote=x=>'"'+String(x??'').replace(/^[\s]*[=+@-]/,"'$&").replaceAll('"','""')+'"';
 const rows=[['公司','岗位','城市','方向','阶段','草稿'],...jobs.map(x=>[x.company,x.title,x.city,x.category,x.stage,x.draft])];
 const url=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(row=>row.map(quote).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
 const a=document.createElement('a');a.href=url;a.download='job-tracker.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),20000)
};
for(const b of document.querySelectorAll('[data-demo]'))b.onclick=()=>{$('jd').value=demos[b.dataset.demo];run()};
for(const id of ['jd','min','sales','city'])$(id).oninput=()=>{$('match').hidden=true;result=null};
$('run').onclick=()=>{run();if(result)$('match').scrollIntoView({block:'start'})};draw();
