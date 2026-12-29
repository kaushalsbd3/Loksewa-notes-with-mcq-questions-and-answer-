(() => {
 const $=s=>document.querySelector(s), el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;};
 const grade=s=>s.slug.startsWith("grade-11")?"Grade 11":s.slug.startsWith("grade-12")?"Grade 12":"Loksewa preparation";
 function makeTopic(t,i){
  const d=el("details","topic-accordion");const sum=el("summary","topic-summary");const num=el("span","topic-number",String(i+1).padStart(2,"0"));const title=el("span","topic-summary-title");title.append(el("small","",t.code||"TOPIC"),el("strong","",t.title||"Untitled topic"));const plus=el("span","topic-plus","+");sum.append(num,title,plus);d.append(sum);
  const body=el("div","topic-body");if(t.summary)body.append(el("p","topic-summary-text",t.summary));
  if(t.notes)body.append(el("div","topic-notes",t.notes));
  if(Array.isArray(t.points)&&t.points.length){const h=el("h4","","Key study points");body.append(h);const ul=el("ul","topic-points");t.points.forEach(p=>ul.append(el("li","",p)));body.append(ul);}
  if(t.formula){const f=el("div","topic-formula");f.append(el("span","formula-label","FORMULA / TECHNICAL REMINDER"),el("code","",t.formula));body.append(f);}
  if(t.exam){const exam=el("div","topic-exam");exam.append(el("b","","Examination focus"),el("p","",t.exam));body.append(exam);}
  d.append(body);return d;
 }
 async function init(){
  $("#year").textContent=new Date().getFullYear();const slug=new URLSearchParams(location.search).get("slug");
  if(!slug){$("#subject-title").textContent="Choose a subject";$("#subject-description").textContent="Return to the learning library and select a subject.";return;}
  try{
   const r=await fetch("./data/content.json");if(!r.ok)throw new Error();const data=await r.json();const s=(data.subjects||[]).find(x=>x.slug===slug);if(!s)throw new Error();
   const level=grade(s);$("#crumb-title").textContent=s.name;$("#subject-title").textContent=s.name;$("#subject-description").textContent=s.description||"Study this subject topic by topic.";$("#subject-level").textContent=level;$("#subject-track").textContent=level.toUpperCase();$("#subject-topic-count").textContent=(s.topics||[]).length+" learning topics";
   const index=$("#topic-index"),list=$("#topic-list");index.replaceChildren();list.replaceChildren();
   (s.topics||[]).forEach((t,i)=>{const a=el("a","topic-index-link",(t.code?t.code+" · ":"")+t.title);a.href="#topic-"+i;index.append(a);const item=makeTopic(t,i);item.id="topic-"+i;list.append(item);});
   const [fcData,qData]=await Promise.all([fetch("./data/flashcards.json").then(x=>x.ok?x.json():null).catch(()=>null),fetch("./data/quizzes.json").then(x=>x.ok?x.json():null).catch(()=>null)]);const deck=fcData?.subjects?.[slug]||[],quiz=qData?.subjects?.[slug]||[];if(deck.length||quiz.length){$("#study-tools").classList.remove("hidden");if(deck.length){$("#flashcards-section").classList.remove("hidden");window.EducationHubFlashcards?.mount($("#flashcards-root"),deck);}if(quiz.length){$("#quiz-section").classList.remove("hidden");window.EducationHubQuiz?.mount($("#quiz-root"),quiz);}}$("#expand-topics").addEventListener("click",()=>{const all=Array.from(list.querySelectorAll("details"));const open=all.some(x=>!x.open);all.forEach(x=>x.open=open);$("#expand-topics").textContent=open?"Collapse all topics":"Expand all topics";});
  }catch(e){$("#subject-title").textContent="Subject unavailable";$("#subject-description").textContent="We could not load this subject. Return to the library and try again.";}
 }
 document.addEventListener("DOMContentLoaded",init);
})();