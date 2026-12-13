'use strict';
(() => {
const form=document.querySelector('#engagement-form'),button=document.querySelector('#prepare-brief');
if(!form||!button)return;
button.disabled=false;
form.addEventListener('submit',e=>e.preventDefault());
button.addEventListener('click',()=>{
 const f=new FormData(form);
 const output=document.querySelector('#engagement-output');
 output.value=['Hello Sanket,','I would like to discuss a technology engagement.','','Engagement: '+f.get('type'),'Desired outcome: '+(f.get('outcome').trim()||'To discuss'),'Context and constraints: '+(f.get('context').trim()||'To discuss'),'','Could we discuss feasibility, scope, deliverables and next steps?'].join('\n');
 output.focus();output.select();
});
})();
