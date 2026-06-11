import { Router } from "express";
import multer from "multer";
import OpenAI from "openai";

const router = Router();
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

async function extractTextFromFile(buffer: Buffer, mimetype: string): Promise<string> {
  if (mimetype === "application/pdf" || mimetype === "application/octet-stream") {
    try {
      const pdfParse = (await import("pdf-parse")).default;
      const data = await pdfParse(buffer);
      return data.text;
    } catch {
      return buffer.toString("utf-8", 0, Math.min(buffer.length, 5000));
    }
  }
  if (
    mimetype === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    mimetype === "application/msword"
  ) {
    const mammoth = await import("mammoth");
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  }
  return buffer.toString("utf-8", 0, Math.min(buffer.length, 5000));
}

router.post("/parse-cv", upload.single("file"), async (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: "لم يتم رفع أي ملف" });
    return;
  }

  try {
    const text = await extractTextFromFile(req.file.buffer, req.file.mimetype);
    const trimmed = text.slice(0, 6000);

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      max_tokens: 800,
      messages: [
        {
          role: "system",
          content: `أنت نظام استخراج بيانات من السير الذاتية. استخرج المعلومات وأعدها بصيغة JSON صحيحة فقط بدون أي نص إضافي.
المخرجات يجب أن تكون JSON بالحقول التالية:
{
  "fullName": "الاسم الكامل أو null",
  "phone": "رقم الهاتف أو null",
  "email": "البريد الإلكتروني أو null",
  "city": "المدينة أو null",
  "yearsOfExperience": رقم أو 0,
  "expectedSalary": رقم أو null,
  "professionalSummary": "ملخص مهني مختصر (3-4 جمل) أو null",
  "suggestedJobTitle": "المسمى الوظيفي المناسب بالعربي أو null"
}`,
        },
        {
          role: "user",
          content: `استخرج المعلومات من هذه السيرة الذاتية:\n\n${trimmed}`,
        },
      ],
    });

    const raw = completion.choices[0]?.message?.content ?? "{}";
    const cleaned = raw.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
    const parsed = JSON.parse(cleaned);
    res.json(parsed);
  } catch (err) {
    res.status(500).json({ error: "فشل في تحليل السيرة الذاتية" });
  }
});

export default router;
