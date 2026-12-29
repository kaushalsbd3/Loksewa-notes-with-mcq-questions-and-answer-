(() => {
 const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>Array.from(r.querySelectorAll(s));
 let subjects=[];
 const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;};
 const slugGrade=s=>s.slug.startsWith("grade-11")?"11":s.slug.startsWith("grade-12")?"12":"";
 const isLoksewa=s=>s.slug.startsWith("federal-")||s.slug.startsWith("loksewa-")||s.slug.startsWith("pradesh-");
 function card(s){
  const a=el("a","subject-card");a.href="./subject.html?slug="+encodeURIComponent(s.slug);
  const symbol=el("span","subject-symbol",s.name.split(/\s+/).slice(0,2).map(x=>x[0]).join("").toUpperCase());
  const copy=el("div");copy.append(el("h3","",s.name),el("p","",s.description||"Explore structured notes and topic-by-topic learning resources."));
  const meta=el("div","subject-meta");meta.append(el("b","",String((s.topics||[]).length)+" topics"),el("span","","·"),el("span","",slugGrade(s)?"Grade "+slugGrade(s):"Loksewa library"));copy.append(meta);a.append(symbol,copy);return a;
 }
 function renderGrade(grade){
  const list=subjects.filter(s=>slugGrade(s)===grade);
  $("#catalog-title").textContent="Grade "+grade+" subjects";
  $("#catalog-count").textContent=list.length+" subject collections";
  const grid=$("#grade-subjects");grid.replaceChildren();
  if(!list.length){grid.append(el("div","loading-card","No subjects found for this grade."));return;}
  list.forEach(s=>grid.append(card(s)));
 }
 function renderLoksewa(kind="federal"){
  const list=subjects.filter(s=>kind==="all"?isLoksewa(s):kind==="pradesh"?s.slug.startsWith("pradesh-"):isLoksewa(s)&&!s.slug.startsWith("pradesh-")),grid=$("#loksewa-subjects");grid.replaceChildren();
  list.forEach(s=>grid.append(card(s)));
 }
 function search(q){
  const term=q.trim().toLowerCase();if(!term)return;
  const found=subjects.filter(s=>(s.name+" "+(s.description||"")+" "+(s.topics||[]).map(t=>t.title||"").join(" ")).toLowerCase().includes(term));
  const grid=$("#grade-subjects");grid.replaceChildren();
  $("#catalog-title").textContent="Search results";$("#catalog-count").textContent=found.length+" matches";
  found.slice(0,24).forEach(s=>grid.append(card(s)));
  if(!found.length)grid.append(el("div","loading-card","No matching subjects or topics. Try another search."));
  $("#curriculum").scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});
 }
 async function init(){
  $("#year").textContent=new Date().getFullYear();
  const menu=$("#menu-toggle"),nav=$("#main-nav");menu.addEventListener("click",()=>{const open=nav.classList.toggle("open");menu.setAttribute("aria-expanded",String(open));});
  nav.addEventListener("click",e=>{if(e.target.closest("a")){nav.classList.remove("open");menu.setAttribute("aria-expanded","false");}});
  $(".grade-tab[data-grade]").forEach(b=>b.addEventListener("click",()=>{$(".grade-tab[data-grade]").forEach(x=>{x.classList.toggle("selected",x===b);x.setAttribute("aria-selected",String(x===b));});renderGrade(b.dataset.grade);}));$(".grade-tab[data-loksewa]").forEach(b=>b.addEventListener("click",()=>{$(".grade-tab[data-loksewa]").forEach(x=>{x.classList.toggle("selected",x===b);x.setAttribute("aria-selected",String(x===b));});renderLoksewa(b.dataset.loksewa);}));
  $("#search-form").addEventListener("submit",e=>{e.preventDefault();search($("#course-search").value);});
  try{
   const r=await fetch("./data/content.json",{cache:"no-cache"});if(!r.ok)throw new Error("Curriculum data unavailable");
   const d=await r.json();subjects=d.subjects||[];
   $("#stat-subjects").textContent=String(subjects.length);
   renderGrade("11");renderLoksewa("federal");const syncHash=()=>{const g=location.hash==="#grade12"?"12":"11";$(".grade-tab[data-grade]").forEach(x=>{x.classList.toggle("selected",x.dataset.grade===g);x.setAttribute("aria-selected",String(x.dataset.grade===g));});renderGrade(g);};window.addEventListener("hashchange",syncHash);syncHash();
  }catch(e){$("#grade-subjects").replaceChildren(el("div","loading-card","We couldn't load the curriculum. Please refresh the page."));$("#loksewa-subjects").replaceChildren(el("div","loading-card","Preparation resources are temporarily unavailable."));}
 }
 document.addEventListener("DOMContentLoaded",init);
})();