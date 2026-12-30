/* Node 20+. Imports only pure functions from the local app. No requests or packages. */
import { readFileSync } from 'node:fs'
import { strict as assert } from 'node:assert'
import { runInNewContext } from 'node:vm'
const read = file => readFileSync(new URL(file,import.meta.url),'utf8')
const html=read('index.html')
const part=(a,b)=>html.slice(html.indexOf(a),html.indexOf(b,html.indexOf(a)))
const {compare,norm,fixture,cell}=runInNewContext(
 part('const names=',"el('schema')")+part('const trim=s=>','let batch=')+
 part('function cell(x)',"el('report').onclick")+';({compare,norm,fixture,cell})')
const rows=JSON.parse(read('sample.json'))
assert.deepEqual(rows,JSON.parse(JSON.stringify(fixture)))
assert.deepEqual(rows.map(r=>['diff','check','ok'].map(s=>compare(r).filter(x=>x.code===s).length)),[[5,0,2],[0,2,5],[0,0,7]])
assert.equal(norm(1,'0.8 kW'),800)
assert.equal(norm(3,'1,25 L'),1250)
assert.equal(norm(3,'1250 mL'),1250)
assert.equal(norm(3,'1,250 mL'),false)
assert.equal(norm(1,'800'),false)
assert.equal(norm(1,'800 L'),false)
assert.equal(norm(2,'1 kW'),false)
assert.equal(norm(2,'0 L'),false)
assert.equal(norm(4,'玻璃'),norm(4,'Glass'))
assert.notEqual(norm(5,'JC-01'),norm(5,'JC01'))
assert.notEqual(norm(5,'JC-01'),norm(5,'JC-1'))
assert.equal(norm(5,'TBD'),null)
assert.equal(norm(6,'cap | lid'),norm(6,'lid|cap'))
assert.notEqual(norm(6,'lid x1'),norm(6,'lid x2'))
assert.equal(cell(' =2+2'),'"\' =2+2"')
const test = compare({...rows[2],right:rows[2].right+'\nPower: 600 W\nSpecial feature: n/a'})
assert.ok(test.find(x=>x.key==='Power'&&x.code==='check'))
assert.ok(test.find(x=>x.key==='Unparsed'&&x.code==='check'))
assert.ok(compare({...rows[2],right:rows[2].right.replace('1250 mL','2.2 L')}).find(x=>x.key==='Capacity check'&&x.code==='diff'))
assert.ok(compare({...rows[2],source:''}).find(x=>x.key==='Source'&&x.code==='check'))
console.log('OK · 3 synthetic cases / 21 fields plus edge cases')
