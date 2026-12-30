'use strict';
const $=id=>document.getElementById(id);
const canvas=$('ice');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
snowfall($('sky'),reduced);
let bands=[], audio='', color=0, rotation=0, recording=false, noteTimer;
let snow,other;
function redraw(){
 snow=Ice.make([$('name').value,$('text').value].join('|'),bands,color,rotation);
 other=$('reply').value && !$('letter').hidden ? Ice.make($('reply').value,[],(color+1)%3,-rotation) : null;
 Ice.render(canvas,snow,other)
}
function tell(text){$('notice').textContent=text;clearTimeout(noteTimer);noteTimer=setTimeout(()=>$('notice').textContent='',4500)}
for(const id of ['name','text','reply'])$(id).oninput=redraw;
$('color').onclick=()=>{color=(color+1)%3;redraw()};
let origin=null,initial=0;
function angle(e){
 const b=canvas.getBoundingClientRect();
 return Math.atan2(e.clientY-b.top-b.height/2,e.clientX-b.left-b.width/2)
}
canvas.onpointerdown=e=>{origin=angle(e);initial=rotation;canvas.setPointerCapture(e.pointerId)};
canvas.onpointermove=e=>{if(origin!==null){rotation=initial+angle(e)-origin;redraw()}};
canvas.onlostpointercapture=()=>origin=null;
$('sample').onclick=()=>{
 if(['name','to','text','from','reply'].some(k=>$(k).value.trim())&&!confirm('用示例替换当前信件与语音？'))return;
 $('to').value='远方的朋友';$('name').value='一场迟到的初雪';$('from').value='老同桌';
 $('text').value='还记得那扇能看见操场的窗吗？今天雪落在窗沿，我又想起了我们轮流借手套的那个冬天。\n有空一起去看雪吧。';
 $('reply').value='';clearAudio();redraw()
};
function clearAudio(){
 audio='';bands=[];
 for(const id of ['voice','playback']){$(id).pause();$(id).removeAttribute('src');$(id).load();$(id).hidden=true}
 $('remove').hidden=true;redraw()
}
$('remove').onclick=clearAudio;
function setRecording(on){
 recording=on;
 $('preview').disabled=$('remove').disabled=$('sample').disabled=on;
 $('record').textContent=on?'停止录音':audio?'重新录制':'附一段语音';
 $('time').textContent=on?'等待授权…':'最长 15 秒'
}
$('record').onclick=()=>{
 if(recording){Sound.finish();return}
 $('voice').pause();setRecording(true);
 Sound.record((s,level,energy)=>{
   $('time').textContent=Math.floor(s)+' / 15 秒';
   if(!reduced)Ice.render(canvas,{...snow,bands:energy},null,Math.min(1,.15+s/4))
 },(error,url,energy)=>{
   if(error)tell(error);
   else {
    audio=url;bands=Array.from(energy);
    $('voice').src=audio;$('remove').hidden=$('voice').hidden=false
   }
   setRecording(false);redraw()
 })
};
$('compose').onsubmit=e=>{
 e.preventDefault();
 if(recording)return;
 if(['to','from','name','text'].some(k=>!$(k).value.trim())){tell('请补全称呼、标题、正文和落款');return}
 $('voice').pause();$('compose').hidden=true;$('read').hidden=false;$('seal').hidden=false;$('letter').hidden=true;
 $('recipient').textContent='致 '+$('to').value;$('subject').textContent=$('name').value;
 $('dear').textContent=$('to').value+'，';$('body').textContent=$('text').value;$('sign').textContent=$('from').value;
 if(audio){$('playback').src=audio;$('playback').hidden=false}
};
$('open').onclick=()=>{$('seal').hidden=true;$('letter').hidden=false;redraw()};
$('back').onclick=()=>{$('playback').pause();$('read').hidden=$('letter').hidden=true;$('compose').hidden=false;redraw()};
function save(url,name){
 const link=document.createElement('a');link.href=url;link.download=name;document.body.append(link);link.click();link.remove()
}
$('download').onclick=()=>save(Ice.wallpaper({snow,snowName:$('name').value},other?{snow:other}:null),'SOMEDAY.png');
$('export').onclick=()=>{
 const doc=document.implementation.createHTMLDocument('SOMEDAY');
 const meta=doc.createElement('meta');meta.setAttribute('charset','utf-8');doc.head.prepend(meta);
 const viewport=doc.createElement('meta');viewport.name='viewport';viewport.content='width=device-width,initial-scale=1';doc.head.append(viewport);
 const css=doc.createElement('style');css.textContent='body{padding:32px 24px;max-width:620px;margin:auto;color:#163c3f;background:#fff8e9;font:18px/1.95 Georgia,serif;overflow-wrap:anywhere}p{white-space:pre-wrap}img{display:block;max-width:45%;margin:auto}audio{max-width:100%}';doc.head.append(css);
 const add=(tag,txt)=>{const node=doc.createElement(tag);node.textContent=txt;doc.body.append(node);return node};
 add('small','S O M E D A Y');const pic=add('img','');pic.src=canvas.toDataURL('image/png');pic.alt='这封信的雪花';
 add('h1',$('subject').textContent);
 for(const key of ['dear','body','sign'])add('p',$(key).textContent);
 if(audio){const player=add('audio','');player.controls=true;player.src=audio}
 if($('reply').value){add('hr','');add('h2','回信');add('p',$('reply').value)}
 const url=URL.createObjectURL(new Blob(['<!doctype html>\n',doc.documentElement.outerHTML],{type:'text/html;charset=utf-8'}));
 save(url,'SOMEDAY.html');setTimeout(()=>URL.revokeObjectURL(url),30000)
};
redraw();
