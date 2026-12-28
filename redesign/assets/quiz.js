(function (global) {
  "use strict";
  function mount(root, questions) {
    if (!root || !Array.isArray(questions) || !questions.length) return;
    let index=0, score=0, answered=false;
    function renderQuestion() {
      answered=false;
      const q=questions[index];
      root.innerHTML='<div class="eh-quiz-app"><div class="eh-quiz-meta"><span>Question '+(index+1)+' of '+questions.length+'</span><span>Score: '+score+'</span></div><div class="eh-quiz-progress" role="progressbar" aria-label="Quiz progress" aria-valuemin="0" aria-valuemax="'+questions.length+'" aria-valuenow="'+index+'"><span style="width:'+((index/questions.length)*100)+'%"></span></div><h3 class="eh-quiz-question"></h3><div class="eh-quiz-options" role="group" aria-label="Answer options"></div><div class="eh-quiz-feedback" aria-live="polite"></div><button class="eh-quiz-next" type="button" disabled>'+(index===questions.length-1?'See result':'Next question')+'</button></div>';
      root.querySelector(".eh-quiz-question").textContent=q.question;
      const options=root.querySelector(".eh-quiz-options");
      q.options.forEach(function(option,i){
        const b=document.createElement("button"); b.type="button"; b.className="eh-quiz-option"; b.textContent=option; b.addEventListener("click",function(){choose(option,b);}); options.appendChild(b);
      });
      root.querySelector(".eh-quiz-next").addEventListener("click",function(){if(!answered)return;if(index<questions.length-1){index++;renderQuestion();}else renderResult();});
    }
    function choose(option,chosen) {
      if(answered)return; answered=true;
      const q=questions[index], correct=option===q.correctAnswer;
      if(correct)score++;
      root.querySelectorAll(".eh-quiz-option").forEach(function(b){b.disabled=true;if(b.textContent===q.correctAnswer)b.classList.add("is-correct");});
      if(!correct)chosen.classList.add("is-wrong");
      const feedback=root.querySelector(".eh-quiz-feedback");
      feedback.className="eh-quiz-feedback "+(correct?"is-correct":"is-wrong");
      feedback.innerHTML='<strong>'+(correct?'Correct!':'Not quite.')+'</strong><p></p>';
      feedback.querySelector("p").textContent=(correct?"":"Correct answer: "+q.correctAnswer+". ")+(q.explanation||"");
      root.querySelector(".eh-quiz-next").disabled=false;
      root.querySelector(".eh-quiz-meta span:last-child").textContent="Score: "+score;
    }
    function renderResult() {
      const percent=Math.round(score/questions.length*100);
      root.innerHTML='<div class="eh-quiz-result"><p class="eh-quiz-result-kicker">QUIZ COMPLETE</p><h3>Your score</h3><p class="eh-quiz-score"></p><p class="eh-quiz-result-note"></p><button type="button" class="eh-quiz-retry">Retry quiz</button></div>';
      root.querySelector(".eh-quiz-score").textContent=score+" / "+questions.length+" ("+percent+"%)";
      root.querySelector(".eh-quiz-result-note").textContent=percent>=80?"Excellent work. Keep it up!":percent>=50?"Good effort. Review the explanations and try again.":"Review the flashcards and explanations, then give it another try.";
      root.querySelector(".eh-quiz-retry").addEventListener("click",function(){index=0;score=0;renderQuestion();});
    }
    renderQuestion();
  }
  global.EducationHubQuiz={mount:mount};
})(window);
