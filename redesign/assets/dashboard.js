(() => {
 const $=s=>document.querySelector(s);
 async function init(){
  $("#year").textContent=new Date().getFullYear();
  try{
   const me=await fetch("/api/me",{credentials:"same-origin",cache:"no-store"}).then(r=>r.json());
   if(!me.authenticated)return;
   $("#progress-state").classList.add("hidden");$("#progress-content").classList.remove("hidden");
   const d=await fetch("/api/my-attempts",{credentials:"same-origin",cache:"no-store"}).then(r=>r.json());
   const rows=d.attempts||[];$("#progress-summary").textContent=rows.length+" saved test attempt(s)";
   const body=$("#attempt-rows");body.replaceChildren();
   if(!rows.length){const tr=document.createElement("tr"),td=document.createElement("td");td.colSpan=5;td.textContent="You have not completed a test yet.";tr.append(td);body.append(tr);return;}
   rows.forEach(a=>{const tr=document.createElement("tr");const values=["Set "+a.questionSet,a.percentage+"%",a.correct+" / "+a.total,a.attempted+" / "+a.total,a.submittedAt?new Date(a.submittedAt).toLocaleDateString():"—"];values.forEach((v,i)=>{const td=document.createElement("td");td.textContent=v;if(i===1)td.className="score-cell";tr.append(td);});body.append(tr);});
  }catch(e){$("#progress-summary").textContent="Unable to load your saved results. Please try again later.";}
 }
 document.addEventListener("DOMContentLoaded",init);
})();