const { GoogleGenerativeAI } = require("@google/generative-ai");
const { conceptExplainPrompt, questionAnswerPrompt } = require("../utils/prompts");
const { jsonrepair } = require("jsonrepair"); // ✅ Fix: use jsonrepair for safe parsing

const ai = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// @desc    Generate interview questions and answers using Gemini
// @route   POST /api/ai/generate-questions
// @access  Private
const generateInterviewQuestions = async (req, res) => {
  try {
    const { role, experience, topicToFocus, numberOfQuestions } = req.body;

    if (!role || !experience || !topicToFocus || !numberOfQuestions) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const prompt = questionAnswerPrompt(role, experience, topicToFocus, numberOfQuestions);

    const model = ai.getGenerativeModel({ model: "gemini-2.5-flash" });
    const result = await model.generateContent(prompt);

    let rawText = result.response.text();

    console.log("rawText", rawText);

    // ✅ Clean unwanted markdown formatting
    const cleanedText = rawText
      .replace(/^```json\s*/, "")
      .replace(/\s*```$/, "")
      .trim();

    // ✅ Safe JSON repair
    const repaired = jsonrepair(cleanedText);
    const data = JSON.parse(repaired);

    console.log("DATA", data);

    res.status(200).json(data);

  } catch (error) {
    console.error("Gemini Error:", error);
    res.status(500).json({ message: "Failed to generate questions", error: error.message });
  }
};

// @desc    Generate explanation for an interview question
// @route   POST /api/ai/generate-explanation
// @access  Private
const generateConceptExplanation = async (req, res) => {
  try {
    const { question } = req.body;

    if (!question) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const prompt = conceptExplainPrompt(question);

    const model = ai.getGenerativeModel({ model: "gemini-2.5-flash" });
    const result = await model.generateContent(prompt);

    let rawText = result.response.text();

    console.log("rawText", rawText);

    // ✅ Clean markdown wrappers
    const cleanedText = rawText
      .replace(/^```json\s*/, "")
      .replace(/\s*```$/, "")
      .trim();

    // ✅ Safe JSON repair
    const repaired = jsonrepair(cleanedText);
    const data = JSON.parse(repaired);

    res.status(200).json(data);

  } catch (error) {
    console.error("Gemini Error:", error);
    res.status(500).json({ message: "Failed to generate explanation", error: error.message });
  }
};

module.exports = {
  generateInterviewQuestions,
  generateConceptExplanation,
};
