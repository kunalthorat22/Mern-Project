import cors from "cors";
import dotenv from "dotenv";
import express from "express";

dotenv.config();

const app = express();
const port = Number(process.env.PORT || 8787);
const geminiApiKey = process.env.GEMINI_API_KEY;
const configuredGeminiModel = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const geminiModel = configuredGeminiModel.replace(/^models\//, "");

app.use(
  cors({
    origin: true
  })
);
app.use(express.json({ limit: "1mb" }));

app.get("/", (_request, response) => {
  response.json({
    message: "Resume Refiner API is running.",
    frontend: "http://localhost:5173",
    health: "/api/health"
  });
});

app.get("/api/health", (_request, response) => {
  response.json({
    ok: true,
    model: geminiModel
  });
});

app.post("/api/improve-resume", async (request, response) => {
  const resumeText = request.body?.resumeText;

  if (typeof resumeText !== "string" || !resumeText.trim()) {
    response.status(400).json({
      error: "Resume text is required."
    });
    return;
  }

  if (resumeText.length > 12000) {
    response.status(400).json({
      error: "Resume text is too long. Please keep it under 12,000 characters."
    });
    return;
  }

  if (!geminiApiKey) {
    response.status(500).json({
      error: "Missing GEMINI_API_KEY. Add it to server/.env before using this feature."
    });
    return;
  }

  try {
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

      throw new Error(
        errorPayload?.error?.message || "Gemini request failed."
      );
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
      throw new Error("The AI response was empty.");
    }

    const parsed = JSON.parse(content) as {
      improvedText?: unknown;
      highlights?: unknown;
    };

    if (
      typeof parsed.improvedText !== "string" ||
      !Array.isArray(parsed.highlights)
    ) {
      throw new Error("The AI response format was invalid.");
    }

    response.json({
      improvedText: parsed.improvedText.trim(),
      highlights: parsed.highlights
        .filter((item): item is string => typeof item === "string")
        .slice(0, 3)
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Unable to improve the resume right now.";

    response.status(500).json({
      error: message
    });
  }
});

app.listen(port, () => {
  console.log(`Resume Refiner API listening on http://localhost:${port}`);
});
