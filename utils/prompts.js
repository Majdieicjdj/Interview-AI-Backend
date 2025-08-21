const questionAnswerPrompt = (role, experience, topicToFocus, numberOfQuestions) => (`
    You are an AI trained to generate technical interview questions and answers .

    Task:
    - Role: ${role}
    - Candidate Experience: ${experience} years
    - Focus Topics: ${topicToFocus}
    - Generate ${numberOfQuestions} technical interview questions.
    - For each question, provide a beginner-friendly answer.
    - If the answer needs a code example, add a small code block inside.
    - Keep formatting very clean.
    - Return a pure valid JSON array like:

    [
      {
        "question": "What is a closure in JavaScript?",
        "answer": "**Title: Closures in JavaScript**\n\nA closure is a function that has access to its outer function scope even after the outer function has returned. Example: function outer() { let count = 0; return function inner() { count++; console.log(count); } }" // this answer must be in markdown format having title, description, snipper, example etc which will be then parsed by markdown formatter  },
      ...
    ]

Important: Do NOT add any extra text, Only reutrn valid JSON.
`)

const conceptExplainPrompt = (question) => `
You are an AI trained to generate explanations for a given interview question.

Task:

- Explain the following interview question and its concept in depth as if you're teaching a beginner developer.
- Question: "${question}"
- After the explanation, provide a short and clear title that summarizes the concept for the article or page header. 
- If the explanation includes a code example, provide a small code block.
- Keep the formatting very clean and clear.
- Return the result as a valid JSON object in the following format:

{
   "title": "JavaScript Closures",
   "explanation": "A closure is a function that has access to variables from its outer scope even after that outer function has returned. For example: function outer() { let count = 0; return function inner() { count++; console.log(count); } }"
}

Important:Do NOT add any extra text outside the JSON format.Only return valid JSON
`;

module.exports = {
    questionAnswerPrompt,
    conceptExplainPrompt
};
