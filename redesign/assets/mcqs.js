(() => {
 const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
 let selectedSet=null,questions=[],answers={},index=0,startAt=0,active=false;
 const panels=["auth-panel","set-panel","test-panel","result-panel"];
 const show=id=>panels.forEach(p=>$("#"+p).classList.toggle("hidden",p!==id));
 const status=s=>$("#auth-status").textContent=s;
 async function api(url,opts){const r=await fetch(url,Object.assign({credentials:"same-origin",cache:"no-store"},opts||{}));const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||"Request failed.");return d;}
 async function googleInit(){
  try{const cfg=await api("/api/auth/google/config");if(!cfg.clientId){status("Google sign-in is not configured.");return;}
   let tries=0;const wait=()=>{if(!window.google?.accounts?.id){if(++tries<40)setTimeout(wait,250);else status("Google sign-in could not load. Refresh and try again.");return;}
    google.accounts.id.initialize({client_id:cfg.clientId,callback:async response=>{try{await api("/api/auth/google",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({credential:response.credential})});status("Signed in successfully.");show("set-panel");}catch(e){status(e.message);}}});
    google.accounts.id.renderButton($("#google-button"),{theme:"outline",size:"large",shape:"rectangular",text:"continue_with",width:230});
   };wait();
  }catch(e){status(e.message);}
 }
 function renderQuestion(){
  const q=questions[index];$("#test-set-label").textContent="SET "+String(selectedSet).padStart(2,"0");$("#question-position").textContent="Question "+(index+1)+" of "+questions.length;$("#question-number").textContent="QUESTION "+String(index+1).padStart(2,"0");$("#question-text").textContent=q.text;$("#answered-count").textContent=Object.keys(answers).length+" answered";$("#progress-fill").style.width=((index+1)/questions.length*100)+"%";
  const box=$("#answer-options");box.replaceChildren();q.options.forEach((option,i)=>{const b=document.createElement("button");b.type="button";b.className="answer-option"+(answers[index]===i?" chosen":"");const key=document.createElement("span");key.className="option-key";key.textContent=String.fromCharCode(65+i);const label=document.createElement("span");label.textContent=option;b.append(key,label);b.addEventListener("click",()=>{answers[index]=i;renderQuestion();});box.append(b);});
  $("#previous-question").disabled=index===0;$("#next-question").classList.toggle("hidden",index===questions.length-1);$("#submit-test").classList.toggle("hidden",index!==questions.length-1);
 }
 async function start(){
  try{const d=await api("/api/quiz/questions?set="+selectedSet);questions=d.questions||[];if(questions.length!==100)throw new Error("This set is not ready yet. Expected 100 questions; found "+questions.length+".");answers={};index=0;startAt=Date.now();active=true;$("#test-heading").textContent="Civil Engineering · Set "+selectedSet;$("#test-status").textContent="";$("#submit-test").disabled=false;show("test-panel");renderQuestion();}
  catch(e){$("#test-status").textContent=e.message;show("set-panel");}
 }
 async function submit(){
  if(!confirm("Submit this test now? You cannot change your answers afterwards."))return;
  $("#submit-test").disabled=true;$("#test-status").textContent="Submitting your answers…";
  const payload=questions.map((q,i)=>({set:q.set,number:q.number,choice:answers[i]===undefined?null:String.fromCharCode(97+answers[i])}));
  try{const d=await api("/api/quiz/submit",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({set:String(selectedSet),answers:payload,durationSeconds:Math.floor((Date.now()-startAt)/1000)})});active=false;renderResult(d.attempt,d.review);}
  catch(e){$("#test-status").textContent=e.message;$("#submit-test").disabled=false;}
 }
 function renderResult(a,review){
  show("result-panel");const root=$("#result-content");root.replaceChildren();const hero=document.createElement("div");hero.className="result-hero";hero.append(Object.assign(document.createElement("span"),{className:"eyebrow",textContent:"TEST COMPLETED"}),Object.assign(document.createElement("h2"),{textContent:"Your result"}),Object.assign(document.createElement("p"),{textContent:"Set "+selectedSet+" · "+a.total+" questions"}));
  const score=document.createElement("div");score.className="result-score";score.textContent=a.correct+" / "+a.total;hero.append(score,Object.assign(document.createElement("strong"),{className:"result-percent",textContent:a.percentage+"%"}));root.append(hero);
  const stats=document.createElement("div");stats.className="result-stats";[["Correct",a.correct],["Incorrect",a.wrong],["Unanswered",a.unanswered]].forEach(([k,v])=>{const c=document.createElement("div");c.className="result-stat";c.append(Object.assign(document.createElement("b"),{textContent:String(v)}),Object.assign(document.createElement("span"),{textContent:k}));stats.append(c);});root.append(stats);
  root.append(Object.assign(document.createElement("h3"),{className:"review-title",textContent:"Answer review"}));
  review.forEach((r,i)=>{const q=questions[i],card=document.createElement("article");card.className="review-card";const head=document.createElement("div");head.className="review-head";head.append(Object.assign(document.createElement("b"),{textContent:"Question "+(i+1)}),Object.assign(document.createElement("span"),{className:r.isCorrect?"review-correct":"review-wrong",textContent:r.isCorrect?"Correct":r.selected?"Incorrect":"Not answered"}));card.append(head,Object.assign(document.createElement("p"),{textContent:q.text}));const selectedIndex=r.selected?r.selected.charCodeAt(0)-97:-1,correctIndex=r.correctAnswer.charCodeAt(0)-97;card.append(Object.assign(document.createElement("small"),{textContent:"Your answer: "+(selectedIndex<0?"Not answered":String.fromCharCode(65+selectedIndex)+". "+q.options[selectedIndex])}),Object.assign(document.createElement("small"),{textContent:"Correct answer: "+String.fromCharCode(65+correctIndex)+". "+q.options[correctIndex]}));if(r.explanation)card.append(Object.assign(document.createElement("p"),{className:"review-explanation",textContent:r.explanation}));root.append(card);});
  const actions=document.createElement("div");actions.className="result-actions";const again=document.createElement("button");again.className="btn btn-primary";again.textContent="Choose another set";again.addEventListener("click",()=>{selectedSet=null;$("#selected-set").classList.add("hidden");$$(".set-card").forEach(x=>x.classList.remove("selected"));show("set-panel");});const progress=document.createElement("a");progress.className="btn btn-outline";progress.href="./dashboard.html";progress.textContent="View my progress";actions.append(again,progress);root.append(actions);
 }
 document.addEventListener("DOMContentLoaded",()=>{
  $("#year").textContent=new Date().getFullYear();fetch("/api/me",{credentials:"same-origin",cache:"no-store"}).then(r=>r.json()).then(d=>{if(d.authenticated)show("set-panel");}).catch(()=>{});googleInit();
  $$(".set-card").forEach(b=>b.addEventListener("click",()=>{selectedSet=Number(b.dataset.set);$$(".set-card").forEach(x=>x.classList.toggle("selected",x===b));$("#selected-title").textContent="Set "+selectedSet+" selected";$("#selected-set").classList.remove("hidden");}));
  $("#start-test").addEventListener("click",start);$("#previous-question").addEventListener("click",()=>{if(index>0){index--;renderQuestion();}});$("#next-question").addEventListener("click",()=>{if(index<questions.length-1){index++;renderQuestion();}});$("#submit-test").addEventListener("click",submit);
  $("#exit-test").addEventListener("click",()=>{if(confirm("Leave this test? Your unsaved answers will be lost.")){active=false;show("set-panel");}});
  window.addEventListener("beforeunload",e=>{if(active){e.preventDefault();e.returnValue="";}});
 });
})();