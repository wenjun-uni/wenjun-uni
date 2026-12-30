import fs from 'node:fs'
import {stripTypeScriptTypes} from 'node:module'
const input=['inquiries.json','unseen.json'].flatMap(name=>JSON.parse(fs.readFileSync(name)))
const str=fs.readFileSync('tested-snippet.txt','utf8')
const js=stripTypeScriptTypes(str,{mode:'transform'})
const model='qwen3:4b', host='http://127.0.0.1:11434/api/'
let lastReply=''
function chatFor(){
 return async({system,prompt,temperature,maxTokens})=>{
 const result=await fetch(host+'chat',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({model,stream:false,think:false,format:'json',messages:[{role:'system',content:system},{role:'user',content:prompt}],options:{temperature,num_predict:maxTokens,num_ctx:8192}}),signal:AbortSignal.timeout(90000)})
 if(!result.ok) throw new Error('Ollama '+result.status)
 const res=await result.json()
 if(res.done_reason==='length')throw Error('Truncated')
 lastReply=res.message.content
 return lastReply
 }}
const parse=new Function("chatFor",js+"\nreturn parseInquiry")(chatFor)
const records=[]
for(const [label,text,gold] of input){
 lastReply=''
 let pred='',err=''
 try{pred=(await parse({profile:{}},text)).quantity||''}catch(e){err=e.message}
 const hold=/\b(?:each of|between|versus|vs|separately|options|separate quote|not confirmed|not final|can this be lowered)\b/i.test(text)
 const gated=hold?'':pred
 records.push({label,text,gold,pred,gated,hold,err,raw:lastReply})
 fs.writeFileSync('rerun.json',JSON.stringify(records,null,2))
 console.log(records.length,label,gold,pred,gated,err)
}
