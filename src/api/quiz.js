// MCQ practice: questions, marking, saved results and solutions.
import { bodyJson, json, sameOrigin } from "../lib/http.js";
import { getStudent } from "../lib/session.js";

export async function handleQuiz(request, env, url) {
  const path = url.pathname;
  if (path === "/api/quiz/questions" && request.method === "GET") {
    const student = await getStudent(request,env);
    if (!student) return json({error:"Please sign in to access the question bank."},401);
    const set = url.searchParams.get("set") || "all";
    let result;
    const fields = "SELECT set_no AS [set],question_no AS number,question_text AS text,option_a AS optionA,option_b AS optionB,option_c AS optionC,option_d AS optionD FROM quiz_questions";
    if (set === "all") result = await env.DB.prepare(fields + " ORDER BY set_no,question_no").all();
    else if (/^[1-4]$/.test(set)) result = await env.DB.prepare(fields + " WHERE set_no=? ORDER BY question_no").bind(Number(set)).all();
    else return json({error:"Invalid question set."},400);
    const questions = (result.results || []).map(q => ({set:q.set,number:q.number,text:q.text,options:[q.optionA,q.optionB,q.optionC,q.optionD]}));
    return json({questions});
  }
  if (path === "/api/quiz/submit" && request.method === "POST") {
    if (!sameOrigin(request)) return json({error:"Cross-origin request rejected."},403);
    const student = await getStudent(request,env);
    if (!student) return json({error:"Your session has expired. Please sign in again."},401);
    const data = await bodyJson(request);
    const set = data.set === "all" ? "all" : String(data.set);
    if (set !== "all" && !/^[1-4]$/.test(set)) return json({error:"Invalid question set."},400);
    if (!Array.isArray(data.answers) || data.answers.length > 2000) return json({error:"Invalid answer submission."},400);
    const rows = set === "all"
      ? await env.DB.prepare("SELECT set_no,question_no,correct_answer FROM quiz_questions ORDER BY set_no,question_no").all()
      : await env.DB.prepare("SELECT set_no,question_no,correct_answer FROM quiz_questions WHERE set_no=? ORDER BY question_no").bind(Number(set)).all();
    const questions = rows.results || [];
    if (!questions.length) return json({error:"No questions are available for this set."},500);
    const expected = new Set(questions.map(q => q.set_no + ":" + q.question_no));
    const submitted = new Map();
    for (const item of data.answers) {
      const key = Number(item.set) + ":" + Number(item.number);
      const choice = item.choice == null || item.choice === "" ? null : String(item.choice).toLowerCase();
      if (!expected.has(key) || submitted.has(key) || (choice !== null && !/^[a-d]$/.test(choice))) return json({error:"The submitted answers do not match this test."},400);
      submitted.set(key,choice);
    }
    const notes = await env.DB.prepare("SELECT set_no,question_no,explanation FROM question_explanations").all();
    const explanations = new Map((notes.results || []).map(n => [n.set_no + ":" + n.question_no, n.explanation]));
    const review = questions.map(q => {
      const key = q.set_no + ":" + q.question_no;
      const selected = submitted.get(key) || null;
      return {set:q.set_no,number:q.question_no,selected,correctAnswer:q.correct_answer,isCorrect:selected === q.correct_answer,explanation:explanations.get(key) || null};
    });
    const correct = review.filter(item => item.isCorrect).length;
    const attempted = review.filter(item => item.selected !== null).length;
    const wrong = attempted - correct;
    const unanswered = questions.length - attempted;
    // Negative marking takes off 20% of a mark for each wrong answer.
    const negative = data.negative === true;
    const score = negative ? Math.max(0, Number((correct - wrong * 0.2).toFixed(2))) : correct;
    const percentage = Number((score / questions.length * 100).toFixed(2));
    const duration = Number.isInteger(data.durationSeconds) ? Math.max(0,Math.min(86400,data.durationSeconds)) : null;
    const attemptId = crypto.randomUUID();
    const statements = [env.DB.prepare("INSERT INTO quiz_attempts (id,student_id,question_set,question_count,attempted_count,correct_count,wrong_count,unanswered_count,percentage,duration_seconds) VALUES (?,?,?,?,?,?,?,?,?,?)").bind(attemptId,student.id,set,questions.length,attempted,correct,wrong,unanswered,percentage,duration)];
    for (const item of review) statements.push(env.DB.prepare("INSERT INTO quiz_attempt_answers (attempt_id,question_set,question_number,selected_answer,correct_answer,is_correct) VALUES (?,?,?,?,?,?)").bind(attemptId,item.set,item.number,item.selected,item.correctAnswer,item.isCorrect ? 1 : 0));
    statements.push(env.DB.prepare("INSERT INTO audit_events (actor_student_id,event_type,detail_json) VALUES (?,?,?)").bind(student.id,"quiz.submitted",JSON.stringify({attemptId,set,questionCount:questions.length,correct,percentage})));
    await env.DB.batch(statements);
    return json({ok:true,attempt:{id:attemptId,set,total:questions.length,attempted,correct,wrong,unanswered,percentage,durationSeconds:duration,score,negative},review},201);
  }
  if (path === "/api/my-attempts" && request.method === "GET") {
    const student = await getStudent(request,env);
    if (!student) return json({error:"Please sign in to view your results."},401);
    const result = await env.DB.prepare("SELECT id,question_set AS questionSet,question_count AS total,attempted_count AS attempted,correct_count AS correct,wrong_count AS wrong,unanswered_count AS unanswered,percentage,submitted_at AS submittedAt,duration_seconds AS durationSeconds FROM quiz_attempts WHERE student_id=? ORDER BY submitted_at DESC LIMIT 50").bind(student.id).all();
    return json({attempts:result.results || []});
  }
  // Answer keys stay private until the student has submitted that set.
  if (path === "/api/quiz/solutions" && request.method === "GET") {
    const student = await getStudent(request, env);
    if (!student) return json({ error: "Please sign in to view solutions." }, 401);
    const set = url.searchParams.get("set") || "";
    if (!/^[1-4]$/.test(set)) return json({ error: "Invalid question set." }, 400);
    const attempt = await env.DB.prepare("SELECT id FROM quiz_attempts WHERE student_id=? AND question_set IN (?,'all') ORDER BY submitted_at DESC LIMIT 1").bind(student.id, set).first();
    if (!attempt) return json({ error: "Submit Set " + set + " once to unlock its solutions." }, 403);
    const rows = await env.DB.prepare("SELECT q.question_no AS number,q.question_text AS text,q.option_a AS a,q.option_b AS b,q.option_c AS c,q.option_d AS d,q.correct_answer AS answer,e.explanation,s.selected_answer AS selected FROM quiz_questions q LEFT JOIN question_explanations e ON e.set_no=q.set_no AND e.question_no=q.question_no LEFT JOIN quiz_attempt_answers s ON s.attempt_id=? AND s.question_set=q.set_no AND s.question_number=q.question_no WHERE q.set_no=? ORDER BY q.question_no").bind(attempt.id, Number(set)).all();
    return json({ solutions: (rows.results || []).map(({ a, b, c, d, ...q }) => ({ ...q, options: [a, b, c, d] })) });
  }
  return null;
}
