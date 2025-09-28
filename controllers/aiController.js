const {
  GoogleGenerativeAI,
  HarmCategory,
  HarmBlockThreshold,
} = require("@google/generative-ai");
const {
  conceptExplainPrompt,
  questionAnswerPrompt,
} = require("../utils/prompts");
const { jsonrepair } = require("jsonrepair");

// Centralize configuration
const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const MODEL_NAME = "gemini-1.5-flash";

// Fail-fast if the API key is missing
if (!GEMINI_API_KEY) {
  throw new Error("GEMINI_API_KEY environment variable is not set.");
}

const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

/**
 * 🚀 A more robust, reusable function to handle Gemini API calls.
 * This version properly checks the API response structure.
 */
const generateJsonResponse = async (prompt) => {
  // --- UPDATED LOGIC ---
  try {
    const model = genAI.getGenerativeModel({
      model: MODEL_NAME,
      // Looser safety settings can sometimes prevent false-positive blocks.
      // Adjust as needed for your use case.
      safetySettings: [
        {
          category: HarmCategory.HARM_CATEGORY_HARASSMENT,
          threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH,
        },
        {
          category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
          threshold: HarmBlockThreshold.BLOCK_ONLY_HIGH,
        },
      ],
    });

    const result = await model.generateContent(prompt);
    const response = result.response;

    // Log the raw response for debugging
    console.log("Raw Gemini Response:", JSON.stringify(response, null, 2));

    // Check if the response was blocked or has no content
    if (
      !response ||
      !response.candidates ||
      response.candidates.length === 0 ||
      !response.candidates[0].content ||
      !response.candidates[0].content.parts ||
      response.candidates[0].content.parts.length === 0
    ) {
      // Check for block reason
      const blockReason = response?.promptFeedback?.blockReason;
      throw new Error(
        `Invalid or empty response from Gemini API. Block Reason: ${
          blockReason || "Unknown"
        }`
      );
    }

    const rawText = response.candidates[0].content.parts[0].text;

    // Clean unwanted markdown formatting
    const cleanedText = rawText
      .replace(/^```json\s*/, "")
      .replace(/\s*```$/, "")
      .trim();

    // Safely repair and parse the JSON string
    const repaired = jsonrepair(cleanedText);
    return JSON.parse(repaired);
  } catch (error) {
    console.error("Error inside generateJsonResponse:", error);
    // Re-throw the error so the controller's catch block can handle it
    throw error;
  }
  // --- END UPDATED LOGIC ---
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

    const prompt = questionAnswerPrompt(
      role,
      experience,
      topicToFocus,
      numberOfQuestions
    );

    const data = await generateJsonResponse(prompt);

    res.status(200).json(data);
  } catch (error) {
    console.error("Gemini Error in generateInterviewQuestions:", error);
    res
      .status(500)
      .json({ message: "Failed to generate questions", error: error.message });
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

    const data = await generateJsonResponse(prompt);

    res.status(200).json(data);
  } catch (error) {
    console.error("Gemini Error in generateConceptExplanation:", error);
    res
      .status(500)
      .json({ message: "Failed to generate explanation", error: error.message });
  }
};

module.exports = {
  generateInterviewQuestions,
  generateConceptExplanation,
};