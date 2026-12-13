'use strict';
// A bounded, exact diagnosis model: each symptom is an OR over its dependencies.
// Healthy observations rule out candidates; unknown observations impose no constraint.
// This is a synthetic model, not causal inference from production telemetry.
const system = {
  checkout:['gateway','orders','database'],
  search:['gateway','catalog','database'],
  worker:['queue','orders','database'],
  catalog:['catalog','database']
};
function diagnose(graph, observations, maxFaults=2) {
  const names=Object.keys(graph);
  if (!names.length || !names.every(n=>Array.isArray(graph[n])&&graph[n].length&&graph[n].every(x=>typeof x==='string'&&x.length))) throw new TypeError('Invalid dependency graph');
  const components=[...new Set(names.flatMap(n=>graph[n]))].sort();
  if(components.length>15 || !Number.isInteger(maxFaults)||maxFaults<1||maxFaults>3) throw new RangeError('Model bounds exceeded');
  if(!observations || Object.keys(observations).some(n=>!Object.hasOwn(graph,n)) || names.some(n=>!['healthy','failed','unknown'].includes(observations[n]))) throw new TypeError('Invalid observations');
  const healthy=new Set(names.filter(n=>observations[n]==='healthy').flatMap(n=>graph[n]));
  const failures=names.filter(n=>observations[n]==='failed');
  if(!failures.length) return {status:'no-failure-observed', hypotheses:[], nextProbe:null};
  const candidates=components.filter(c=>!healthy.has(c));
  const hypotheses=[];
  function search(start,chosen) {
    if(hypotheses.some(h=>h.every(x=>chosen.includes(x)))) return;
    if(failures.every(n=>graph[n].some(c=>chosen.includes(c)))) {hypotheses.push([...chosen]);return;}
    if(chosen.length===maxFaults)return;
    for(let i=start;i<candidates.length;i++) search(i+1,[...chosen,candidates[i]]);
  }
  search(0,[]);
  const minimal=hypotheses.filter(h=>!hypotheses.some(k=>k.length<h.length&&k.every(x=>h.includes(x)))).sort((a,b)=>a.length-b.length||a.join(',').localeCompare(b.join(',')));
  let nextProbe=null,score=0;
  for(const c of candidates) {
    const count=minimal.filter(h=>h.includes(c)).length;
    const balance=Math.min(count,minimal.length-count);
    if(balance>score){score=balance;nextProbe=c;}
  }
  return {status:!minimal.length?'inconsistent-or-out-of-bound':minimal.length===1?'unique-within-model':'ambiguous',hypotheses:minimal,nextProbe};
}
if(typeof module!=='undefined'&&module.exports)module.exports={system,diagnose};
