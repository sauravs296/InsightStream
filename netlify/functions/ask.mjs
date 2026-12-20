
export default async (req) => {
  const headers = {
    "Content-Type": "application/json"
  };

  const send = (data, status = 200) =>
    new Response(JSON.stringify(data), { status, headers });

  if (req.method !== "POST") {
    return send({ error: "Method not allowed" }, 405);
  }

  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return send({ error: "Gemini API key is not configured." }, 500);
    }

    const { question, columns, sampleRows } = await req.json();

    if (
      typeof question !== "string" ||
      !question.trim() ||
      question.length > 1000 ||
      !Array.isArray(columns) ||
      columns.length === 0 ||
      !Array.isArray(sampleRows)
    ) {
      return send({ error: "Invalid question or dataset information." }, 400);
    }

    const prompt = `
You are an expert business data analyst.

The user's CSV data is available in an AlaSQL table named dataset.

Column names:
${JSON.stringify(columns)}

Sample rows:
${JSON.stringify(sampleRows.slice(0, 8))}

User question:
${question}

Generate one valid AlaSQL SELECT query to answer the user's question.

Rules:
1. Use only the table named dataset.
2. Use only the provided column names.
3. Return only a SELECT query.
4. Never generate INSERT, UPDATE, DELETE, DROP, CREATE, ALTER or other modifying queries.
5. Do not use multiple SQL statements.
6. Use clear aliases for calculated columns.
7. Give a short explanation of the analysis.

Return JSON in this exact format:
{
  "sql": "SELECT ... FROM dataset",
  "explanation": "Short explanation"
}
`;

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: prompt }]
            }
          ],
          generationConfig: {
            responseMimeType: "application/json"
          }
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Gemini API error:", data);
      return send({ error: "Gemini API request failed." }, 502);
    }

    const output = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!output) {
      return send({ error: "Gemini returned an empty response." }, 502);
    }

    const result = JSON.parse(output);
    const sql = result.sql?.trim();

    if (
      typeof sql !== "string" ||
      !/^SELECT\b/i.test(sql) ||
      /;|--|\/\*|\b(INSERT|UPDATE|DELETE|DROP|ALTER|CREATE|TRUNCATE|EXEC|EXECUTE|INTO)\b/i.test(sql) ||
      !/\bFROM\s+dataset\b/i.test(sql)
    ) {
      return send({ error: "AI generated an invalid SQL query. Try rephrasing." }, 400);
    }

    return send({
      sql,
      explanation: result.explanation || "Analysis completed."
    });

  } catch (error) {
    console.error("Function error:", error);
    return send({ error: "Unable to process your question. Please try again." }, 500);
  }
};
