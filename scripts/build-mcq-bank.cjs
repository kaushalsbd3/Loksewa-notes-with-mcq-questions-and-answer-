const fs = require("node:fs");
const path = require("node:path");
const mammoth = require("mammoth");

const source = path.join(__dirname, "..", "pdfs", "notes", "Civil_Engineering_MCQs_Sets_1_to_4.docx");
const outDir = path.join(__dirname, "..", "data");
fs.mkdirSync(outDir, { recursive: true });

function parseQuestionBank(rawText) {
  const normalized = rawText.replace(/\u00a0/g, " ").replace(/\r/g, "");
  const headers = [...normalized.matchAll(/Set\s+([1-4])\s*[—–-]\s*Questions\s+\d+\s+to\s+\d+/gi)];
  const parsed = [];
  const incomplete = [];
  const rawBlocks = [];

  for (let h = 0; h < headers.length; h++) {
    const setNo = Number(headers[h][1]);
    const sectionStart = headers[h].index + headers[h][0].length;
    const sectionEnd = h + 1 < headers.length ? headers[h + 1].index : normalized.length;
    const section = normalized.slice(sectionStart, sectionEnd);

    const questionBlocks = [...section.matchAll(/(?:^|\n\n)(\d{1,3})\.\s+([\s\S]*?)(?=\n\n\d{1,3}\.\s+|$)/g)];
    for (let blockIndex = 0; blockIndex < questionBlocks.length; blockIndex++) {
      const block = questionBlocks[blockIndex];
      const number = Number(block[1]);
      let body = block[2].trim();
      // Set 3 Q51 contains a four-row matching table. Mammoth exposes the
      // numbered descriptions as separate paragraphs (1–4); reattach them
      // to Q51 rather than treating them as four new questions.
      if (setNo === 3 && number === 51 && /Match List\s*-\s*I/i.test(body)) {
        for (let row = 1; row <= 4; row++) {
          const next = questionBlocks[blockIndex + 1];
          if (!next || Number(next[1]) !== row) {
            throw new Error("Set 3 Q51 matching table is incomplete at row " + row);
          }
          body += "\n" + next[2].trim();
          blockIndex++;
        }
      }
      rawBlocks.push({ set: setNo, number, body });
      const answerMatch = body.match(/Ans(?:wer)?\.?\s*\(?([a-d])\)?/i);
      const answer = answerMatch ? answerMatch[1].toLowerCase() : "";
      const beforeAnswer = answerMatch ? body.slice(0, answerMatch.index) : body;
      const markers = [...beforeAnswer.matchAll(/\(([a-d])\)\s*/gi)];

      if (markers.length < 4 || !answer) {
        incomplete.push({ set: setNo, number, sample: body.slice(0, 220) });
        continue;
      }

      const letters = markers.slice(0, 4).map(m => m[1].toLowerCase());
      if (letters.join("") !== "abcd") {
        incomplete.push({ set: setNo, number, sample: body.slice(0, 220) });
        continue;
      }

      const stem = beforeAnswer.slice(0, markers[0].index).trim();
      const options = markers.slice(0, 4).map((marker, i) => {
        const from = marker.index + marker[0].length;
        const to = i < 3 ? markers[i + 1].index : beforeAnswer.length;
        return beforeAnswer.slice(from, to).trim();
      });

      if (!stem || options.some(option => !option)) {
        incomplete.push({ set: setNo, number, sample: body.slice(0, 220) });
        continue;
      }

      parsed.push({ set: setNo, number, text: stem, options, answer });
    }
  }

  return { questions: parsed, incomplete, rawBlocks };
}

(async () => {
  if (!fs.existsSync(source)) throw new Error("Source DOCX not found: " + source);
  const result = await mammoth.extractRawText({ path: source });
  const parsedResult = parseQuestionBank(result.value);
  const questions = parsedResult.questions;
  const sourceCounts = [1, 2, 3, 4].map(set => questions.filter(q => q.set === set).length);
  const set1Questions = questions.filter(q => q.set === 1).sort((a, b) => a.number - b.number);
  const set2Questions = questions.filter(q => q.set === 2).sort((a, b) => a.number - b.number);
  const set3Questions = questions.filter(q => q.set === 3).sort((a, b) => a.number - b.number);
  const publishedQuestions = [...set1Questions, ...set2Questions, ...set3Questions];
  const counts = [set1Questions.length, set2Questions.length, set3Questions.length, 0];
  const expectedSet1Numbers = Array.from({ length: 73 }, (_, i) => i + 1);
  const expectedSet2Numbers = Array.from({ length: 100 }, (_, i) => i + 1).filter(n => n !== 59);
  const expectedSet3Numbers = Array.from({ length: 100 }, (_, i) => i + 1).filter(n => n !== 35);
  if (set1Questions.length !== 73 || set1Questions.some((q, i) => q.number !== expectedSet1Numbers[i])) {
    throw new Error("Set 1 must contain the complete sequence Q1–Q73 before publishing.");
  }
  if (set2Questions.length !== 99 || set2Questions.some((q, i) => q.number !== expectedSet2Numbers[i])) {
    throw new Error("Set 2 must contain all 99 complete source questions, preserving original numbering and the unclear Q59 gap.");
  }
  if (set3Questions.length !== 99 || set3Questions.some((q, i) => q.number !== expectedSet3Numbers[i])) {
    throw new Error("Set 3 must contain all 99 complete source questions, preserving original numbering and the unclear Q35 gap.");
  }
  const report = {
    source: "pdfs/notes/Civil_Engineering_MCQs_Sets_1_to_4.docx",
    extractedQuestionCount: questions.length,
    setCounts: counts,
    sourceSetCounts: sourceCounts,
    publishedCount: publishedQuestions.length,
    set2Note: "Set 2 Q59 is withheld because the uploaded DOCX only contains option (c) and does not provide the other three options.",
    set3Note: "Set 3 Q35 is withheld because the uploaded DOCX does not provide readable answer options. Q51's matching table is preserved as one question.",
    generatedAt: new Date().toISOString(),
    incompleteCount: parsedResult.incomplete.length,
    incompleteSamples: parsedResult.incomplete.slice(0, 20),
    set4SourceNumbers: parsedResult.rawBlocks.filter(q => q.set === 4).map(q => q.number),
    set4Incomplete: parsedResult.incomplete.filter(q => q.set === 4),
    set4Debug: parsedResult.rawBlocks.filter(q => q.set === 4 && [4,45].includes(q.number)).map(q => ({number:q.number,body:q.body,answerMatch:q.body.match(/Ans(?:wer)?\\.?\\s*\\(?([a-d])\\)?/i)?.[0] || null,optionMarkers:[...q.body.matchAll(/\\(([a-d])\\)\\s*/gi)].map(m=>m[1])})),
    warnings: result.messages.map(m => ({ type: m.type, message: m.message }))
  };

  if (counts[0] > 0) {
    fs.writeFileSync(path.join(outDir, "mcq-bank.json"), JSON.stringify({
      source: report.source,
      generatedAt: report.generatedAt,
      setCounts: counts,
      questions: publishedQuestions
    }, null, 2) + "\n");
  }
  fs.writeFileSync(path.join(outDir, "mcq-build-report.json"), JSON.stringify(report, null, 2) + "\n");

  fs.rmSync(path.join(outDir, "mcq-extract-debug.txt"), { force: true });
  console.log(JSON.stringify(report, null, 2));

  console.log("Published Sets 1, 2 and 3: " + publishedQuestions.length + " questions. Source parse counts: " + sourceCounts.join(" / "));
  console.log("Incomplete records outside the initial Set 1 release: " + parsedResult.incomplete.length);
})();
