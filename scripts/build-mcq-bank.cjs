const fs = require("node:fs");
const path = require("node:path");
const mammoth = require("mammoth");

const source = path.join(__dirname, "..", "pdfs", "notes", "Civil_Engineering_MCQs_Sets_1_to_4.docx");
const outDir = path.join(__dirname, "..", "data");
fs.mkdirSync(outDir, { recursive: true });

function parseQuestionBank(rawText) {
  const lines = rawText
    .replace(/\u00a0/g, " ")
    .replace(/\r/g, "")
    .split("\n")
    .flatMap(line => line.split("\t"))
    .map(line => line.trim())
    .filter(Boolean);

  const parsed = [];
  let setNo = 1;
  let current = null;

  const finish = () => {
    if (current && current.text && current.options.every(Boolean) && current.answer) {
      parsed.push({
        set: current.set,
        number: current.number,
        text: current.text,
        options: current.options,
        answer: current.answer
      });
    }
    current = null;
  };

  for (const line of lines) {
    const setMatch = line.match(/^set(?:\s*no\.?)?\s*[-:#]?\s*([1-4])(?:\b|$)/i);
    if (setMatch) {
      finish();
      setNo = Number(setMatch[1]);
      continue;
    }

    const answerMatch = line.match(/^(?:ans(?:wer)?)(?:\s*[:.\-])?\s*\(?([a-d])\)?(?:\b|$)/i);
    if (answerMatch && current) {
      current.answer = answerMatch[1].toLowerCase();
      finish();
      continue;
    }

    const optionMatch = line.match(/^\(?([a-d])\)?[.)]\s*(.*)$/i);
    if (optionMatch && current) {
      const optionIndex = optionMatch[1].toLowerCase().charCodeAt(0) - 97;
      current.options[optionIndex] = optionMatch[2].trim();
      current.lastField = optionMatch[1].toLowerCase();
      continue;
    }

    const questionMatch = line.match(/^(?:(?:question|q)\s*\.?)?(\d{1,3})\s*[.):\-]\s*(.+)$/i);
    if (questionMatch) {
      finish();
      current = {
        set: setNo,
        number: Number(questionMatch[1]),
        text: questionMatch[2].trim(),
        options: ["", "", "", ""],
        answer: "",
        lastField: "q"
      };
      continue;
    }

    if (current) {
      if (current.lastField === "q") current.text += " " + line;
      else if (current.lastField >= "a" && current.lastField <= "d") {
        const optionIndex = current.lastField.charCodeAt(0) - 97;
        current.options[optionIndex] += " " + line;
      }
    }
  }
  finish();
  return parsed;
}

(async () => {
  if (!fs.existsSync(source)) throw new Error("Source DOCX not found: " + source);
  const result = await mammoth.extractRawText({ path: source });
  fs.writeFileSync(path.join(outDir, "mcq-extract-debug.txt"), result.value);
  const questions = parseQuestionBank(result.value);
  const counts = [1, 2, 3, 4].map(set => questions.filter(q => q.set === set).length);
  const report = {
    source: "pdfs/notes/Civil_Engineering_MCQs_Sets_1_to_4.docx",
    extractedQuestionCount: questions.length,
    setCounts: counts,
    generatedAt: new Date().toISOString(),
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
  if (counts[0] === 0) console.log("Set 1 parser matched zero questions; saved extracted text for format inspection.");
})();
