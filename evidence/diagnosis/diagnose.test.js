'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {system,diagnose}=require('./diagnose.js');
const states=['healthy','failed','unknown'];
// Exhaustively compare 81 possible observation sets with an independent brute-force oracle.
function oracle(obs,max) {
 const parts=[...new Set(Object.values(system).flat())].sort(), valid=[];
 for(let mask=1;mask<2**parts.length;mask++){
  const h=parts.filter((_,i)=>mask&(1<<i));
  if(h.length>max)continue;
  if(Object.entries(obs).every(([n,s])=>s==='unknown'||(s==='failed')===system[n].some(c=>h.includes(c))))valid.push(h);
 }
 return valid.filter(h=>!valid.some(k=>k.length<h.length&&k.every(c=>h.includes(c)))).map(h=>h.join(',')).sort();
}
for(const a of states)for(const b of states)for(const c of states)for(const d of states){
 const obs={checkout:a,search:b,worker:c,catalog:d};
 test(Object.values(obs).join('/'),()=>{
  for(const max of [1,2,3]){
   const r=diagnose(system,obs,max);
   const expected=Object.values(obs).includes('failed')?oracle(obs,max):[];
   assert.deepEqual(r.hypotheses.map(h=>h.join(',')).sort(),expected);
   assert.equal(r.status,!Object.values(obs).includes('failed')?'no-failure-observed':expected.length===0?'inconsistent-or-out-of-bound':expected.length===1?'unique-within-model':'ambiguous');
   if(r.nextProbe){const n=r.hypotheses.filter(h=>h.includes(r.nextProbe)).length;assert(n>0&&n<r.hypotheses.length);}
  }
 });
}
test('reject malformed inputs and excessive search bounds',()=>{
 assert.throws(()=>diagnose(system,{},2),TypeError);
 assert.throws(()=>diagnose(system,{checkout:'failed',search:'healthy',worker:'unknown',catalog:'healthy',extra:'failed'}),TypeError);
 assert.throws(()=>diagnose(system,{},4),RangeError);
});
