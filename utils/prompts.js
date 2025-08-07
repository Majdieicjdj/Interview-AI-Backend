const questionAnswerPrompt = (role, experience, topicToFocus, numberOfQuestions) => `
You are an AI trained to generate technical interview questions and answers in strict JSON format.

Task:
- Role: ${role}
- Candidate Experience: ${experience} years
- Focus Topics: ${topicToFocus}
- Generate ${numberOfQuestions} technical interview questions.
- For each question, provide a beginner-friendly answer.
- If helpful, include a small code snippet **inside** the answer string (not as markdown).
- Do NOT use triple backticks ( \`\`\` ) or markdown.
- Escape all necessary characters (e.g., quotes, backslashes) properly.
- Return ONLY a valid JSON array like:

[
  {
    "question": "What is a closure in JavaScript?",
    "answer": "**Title: Closures in JavaScript**\n\nA closure is a function that has access to its outer function scope even after the outer function has returned. Example: function outer() { let count = 0; return function inner() { count++; console.log(count); } }" // this answer must be in markdown format having title, description, snipper, example etc which will be then parsed by markdown formatter  },
  ...
]

Important:
- No explanation or extra text before or after the JSON.
- Only return the valid JSON array.
- The answer should be in markdown format.
`;

const conceptExplainPrompt = (question) => `
You are an AI trained to explain technical interview concepts in simple terms.

Task:
- Explain the following interview question in beginner-friendly language.
- Question: "${question}"
- Provide a short, descriptive title for the explanation.
- If helpful, include example code directly **inside** the explanation string (no markdown or backticks).
- Escape quotes and backslashes properly.
- Return a valid JSON object like:

{
  "title": "JavaScript Closures",
  "explanation": "A closure is a function that has access to variables from its outer scope even after that outer function has returned. For example: function outer() { let count = 0; return function inner() { count++; console.log(count); } }"
}

Important:
- Do NOT return markdown, comments, or explanations.
- Only return valid JSON.
`;

module.exports = {
    questionAnswerPrompt,
    conceptExplainPrompt
};
