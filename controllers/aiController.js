const { GoogleGenerativeAI } = require("@google/generative-ai");
const { conceptExplainPrompt, questionAnswerPrompt } = require("../utils/prompts");
const { jsonrepair } = require("jsonrepair");

// ✅ Centralize configuration
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const MODEL_NAME = "gemini-1.5-flash"; // ✅ Use a valid model name and store it in a constant

// ✅ Fail-fast if the API key is missing
if (!GEMINI_API_KEY) {
  throw new Error("GEMINI_API_KEY environment variable is not set.");
}

const ai = new GoogleGenerativeAI(GEMINI_API_KEY);

/**
 * 🚀 A reusable function to handle Gemini API calls that expect a JSON response.
 * This eliminates code duplication.
 * @param {string} prompt - The prompt to send to the model.
 * @returns {Promise<object>} - A promise that resolves to the parsed JSON object.
 */
const generateJsonResponse = async (prompt) => {
  const model = ai.getGenerativeModel({ model: MODEL_NAME });
  const result = await model.generateContent(prompt);
  const rawText = result.response.text();

  // Clean unwanted markdown formatting
  const cleanedText = rawText
    .replace(/^```json\s*/, "")
    .replace(/\s*```$/, "")
    .trim();

  // Safely repair and parse the JSON string
  const repaired = jsonrepair(cleanedText);
  return JSON.parse(repaired);
};

// @desc    Generate interview questions and answers
// @route   POST /api/ai/generate-questions
// @access  Private
const generateInterviewQuestions = async (req, res) => {
  try {
    const { role, experience, topicToFocus, numberOfQuestions } = req.body;

    if (!role || !experience || !topicToFocus || !numberOfQuestions) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const prompt = questionAnswerPrompt(role, experience, topicToFocus, numberOfQuestions);

    // ✅ Use the reusable function
    const data = await generateJsonResponse(prompt);

    res.status(200).json(data);
  } catch (error) {
    console.error("Gemini Error in generateInterviewQuestions:", error);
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
      return res.status(400).json({ message: "Missing question field" });
    }

    const prompt = conceptExplainPrompt(question);

    // ✅ Use the reusable function
    const data = await generateJsonResponse(prompt);

    res.status(200).json(data);
  } catch (error) {
    console.error("Gemini Error in generateConceptExplanation:", error);
    res.status(500).json({ message: "Failed to generate explanation", error: error.message });
  }
};

module.exports = {
  generateInterviewQuestions,
  generateConceptExplanation,
};