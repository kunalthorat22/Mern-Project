const jsonHeaders = {
  "Content-Type": "application/json"
};

const getGeminiModel = () =>
  (process.env.GEMINI_MODEL || "gemini-2.5-flash").replace(/^models\//, "");

export const handler = async (event: {
  body?: string | null;
  httpMethod?: string;
}) => {
  if (event.httpMethod !== "POST") {
    return {
      statusCode: 405,
      headers: jsonHeaders,
      body: JSON.stringify({
        error: "Method not allowed."
      })
    };
  }

  const geminiApiKey = process.env.GEMINI_API_KEY;

  if (!geminiApiKey) {
    return {
      statusCode: 500,
      headers: jsonHeaders,
      body: JSON.stringify({
        error: "Missing GEMINI_API_KEY in Netlify environment variables."
      })
    };
  }

  const payload = event.body ? JSON.parse(event.body) : {};
  const resumeText = payload?.resumeText;

  if (typeof resumeText !== "string" || !resumeText.trim()) {
    return {
      statusCode: 400,
      headers: jsonHeaders,
      body: JSON.stringify({
        error: "Resume text is required."
      })
    };
  }

  if (resumeText.length > 12000) {
    return {
      statusCode: 400,
      headers: jsonHeaders,
      body: JSON.stringify({
        error: "Resume text is too long. Please keep it under 12,000 characters."
      })
    };
  }

  try {
    const geminiModel = getGeminiModel();
    const geminiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${geminiModel}:generateContent?key=${geminiApiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          generationConfig: {
            temperature: 0.7,
            responseMimeType: "application/json"
          },
          contents: [
            {
              role: "user",
              parts: [
                {
                  text:
                    "You are an expert resume writer. Improve resume text with concise, achievement-focused wording and a professional tone. Return valid JSON with keys improvedText and highlights. improvedText should be a refined version of the original text while preserving truthful claims. highlights must be an array of 3 short phrases describing what was improved.\n\n" +
                    `Improve this resume text:\n\n${resumeText}`
                }
              ]
            }
          ]
        })
      }
    );

    if (!geminiResponse.ok) {
      const errorPayload = (await geminiResponse.json().catch(() => null)) as
        | { error?: { message?: string } }
        | null;

      return {
        statusCode: geminiResponse.status,
        headers: jsonHeaders,
        body: JSON.stringify({
          error: errorPayload?.error?.message || "Gemini request failed."
        })
      };
    }

    const completion = (await geminiResponse.json()) as {
      candidates?: Array<{
        content?: {
          parts?: Array<{
            text?: string;
          }>;
        };
      }>;
    };

    const content = completion.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!content) {
      return {
        statusCode: 500,
        headers: jsonHeaders,
        body: JSON.stringify({
          error: "The AI response was empty."
        })
      };
    }

    const parsed = JSON.parse(content) as {
      improvedText?: unknown;
      highlights?: unknown;
    };

    if (
      typeof parsed.improvedText !== "string" ||
      !Array.isArray(parsed.highlights)
    ) {
      return {
        statusCode: 500,
        headers: jsonHeaders,
        body: JSON.stringify({
          error: "The AI response format was invalid."
        })
      };
    }

    return {
      statusCode: 200,
      headers: jsonHeaders,
      body: JSON.stringify({
        improvedText: parsed.improvedText.trim(),
        highlights: parsed.highlights
          .filter((item): item is string => typeof item === "string")
          .slice(0, 3)
      })
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers: jsonHeaders,
      body: JSON.stringify({
        error:
          error instanceof Error
            ? error.message
            : "Unable to improve the resume right now."
      })
    };
  }
};
