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

  for (let h = 0; h < headers.length; h++) {
    const setNo = Number(headers[h][1]);
    const sectionStart = headers[h].index + headers[h][0].length;
    const sectionEnd = h + 1 < headers.length ? headers[h + 1].index : normalized.length;
    const section = normalized.slice(sectionStart, sectionEnd);

    const questionBlocks = [...section.matchAll(/(?:^|\n\n)(\d{1,3})\.\s+([\s\S]*?)(?=\n\n\d{1,3}\.\s+|$)/g)];
    for (const block of questionBlocks) {
      const number = Number(block[1]);
      const body = block[2].trim();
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

  return { questions: parsed, incomplete };
}

(async () => {
  if (!fs.existsSync(source)) throw new Error("Source DOCX not found: " + source);
  const result = await mammoth.extractRawText({ path: source });
  fs.writeFileSync(path.join(outDir, "mcq-extract-debug.txt"), result.value);
  const parsedResult = parseQuestionBank(result.value);
  const questions = parsedResult.questions;
  const counts = [1, 2, 3, 4].map(set => questions.filter(q => q.set === set).length);
  const report = {
    source: "pdfs/notes/Civil_Engineering_MCQs_Sets_1_to_4.docx",
    extractedQuestionCount: questions.length,
    setCounts: counts,
    generatedAt: new Date().toISOString(),
    incompleteCount: parsedResult.incomplete.length,
    incompleteSamples: parsedResult.incomplete.slice(0, 20),
    warnings: result.messages.map(m => ({ type: m.type, message: m.message }))
  };

  if (counts[0] > 0) {
    fs.writeFileSync(path.join(outDir, "mcq-bank.json"), JSON.stringify({
      source: report.source,
      generatedAt: report.generatedAt,
      setCounts: counts,
      questions
    }, null, 2) + "\n");
  }
  fs.writeFileSync(path.join(outDir, "mcq-build-report.json"), JSON.stringify(report, null, 2) + "\n");

  console.log(JSON.stringify(report, null, 2));
  console.log("Incomplete question records: " + parsedResult.incomplete.length);
})();
