(function (global) {
  "use strict";
  function mount(root, deck) {
    if (!root || !Array.isArray(deck) || !deck.length) return;
    let index = 0;
    let flipped = false;
    root.innerHTML = '<div class="eh-flashcard-app"><div class="eh-flashcard" role="button" tabindex="0" aria-label="Flashcard. Activate to reveal the answer"><div class="eh-flashcard-inner"><div class="eh-flashcard-face eh-flashcard-front"><span class="eh-card-side">QUESTION / TERM</span><strong class="eh-card-text"></strong><span class="eh-card-hint">Tap or press Enter to flip</span></div><div class="eh-flashcard-face eh-flashcard-back"><span class="eh-card-side">ANSWER / DEFINITION</span><p class="eh-card-text"></p><span class="eh-card-hint">Tap or press Enter to return</span></div></div></div><div class="eh-card-controls"><button type="button" data-prev>Previous</button><span class="eh-card-count" aria-live="polite"></span><button type="button" data-next>Next</button></div></div>';
    const card=root.querySelector(".eh-flashcard"), inner=root.querySelector(".eh-flashcard-inner");
    const front=root.querySelector(".eh-flashcard-front .eh-card-text"), back=root.querySelector(".eh-flashcard-back .eh-card-text");
    const count=root.querySelector(".eh-card-count"), prev=root.querySelector("[data-prev]"), next=root.querySelector("[data-next]");
    function render() {
      const item=deck[index]; front.textContent=item.question || ""; back.textContent=item.answer || "";
      count.textContent=(index+1)+" / "+deck.length;
      prev.disabled=index===0; next.disabled=index===deck.length-1;
      flipped=false; inner.classList.remove("is-flipped"); card.setAttribute("aria-label","Flashcard "+(index+1)+". Activate to reveal the answer");
    }
    function flip() { flipped=!flipped; inner.classList.toggle("is-flipped",flipped); card.setAttribute("aria-label",flipped?"Answer shown. Activate to show question":"Question shown. Activate to reveal answer"); }
    card.addEventListener("click",flip);
    card.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();flip();}});
    prev.addEventListener("click",function(){if(index>0){index--;render();}});
    next.addEventListener("click",function(){if(index<deck.length-1){index++;render();}});
    render();
  }
  global.EducationHubFlashcards={mount:mount};
})(window);
