'use strict';
(() => {
 const form=document.querySelector('#diagnosis-form'), result=document.querySelector('#diagnosis-result');
 if(!form||!result)return;
 function render(){
  const obs=Object.fromEntries(new FormData(form));
  const max=Number(obs.bound);delete obs.bound;
  const r=diagnose(system,obs,max);
  const messages={'no-failure-observed':'No failure observed. Unknown signals do not establish health.','inconsistent-or-out-of-bound':'No explanation within the model and fault bound. Recheck telemetry, dependencies or assumptions.','unique-within-model':'One minimal explanation within these assumptions, not proof of causality.','ambiguous':'Multiple minimal explanations remain. Do not automate remediation from these symptoms alone.'};
  document.querySelector('#diagnosis-verdict').textContent=messages[r.status];
  const list=document.querySelector('#hypotheses');list.replaceChildren();
  for(const h of r.hypotheses){const li=document.createElement('li');li.textContent=h.join(' + ');list.append(li);}
  document.querySelector('#next-probe').textContent=r.nextProbe?'Discriminating component check: '+r.nextProbe+'. Chosen to split the surviving explanations, not by real-world failure probability.':'No discriminating component check identified within this model.';
 }
 form.querySelectorAll('select').forEach(e=>e.disabled=false);
 form.addEventListener('change',render);render();
})();
