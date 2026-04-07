import { FormEvent, useMemo, useState } from "react";

type ImproveResponse = {
  improvedText: string;
  highlights: string[];
};

const features = [
  {
    title: "Sharper Positioning",
    description:
      "Turn raw experience into concise, credible bullet points that sound recruiter-ready."
  },
  {
    title: "Fast Feedback Loop",
    description:
      "Paste a draft, improve it in seconds, and iterate without losing your original wording."
  },
  {
    title: "Built For Applications",
    description:
      "Get clearer impact statements, stronger action verbs, and cleaner professional tone."
  }
];

function App() {
  const [resumeText, setResumeText] = useState("");
  const [result, setResult] = useState("");
  const [highlights, setHighlights] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const stats = useMemo(() => {
    const words = resumeText.trim() ? resumeText.trim().split(/\s+/).length : 0;
    const chars = resumeText.length;
    return { words, chars };
  }, [resumeText]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!resumeText.trim()) {
      setError("Paste your resume text before requesting an improvement.");
      return;
    }

    setIsLoading(true);
    setError("");
    setCopied(false);

    try {
      const response = await fetch("/api/improve-resume", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ resumeText })
      });

      const contentType = response.headers.get("content-type") || "";

      if (!contentType.includes("application/json")) {
        const fallbackText = await response.text();
        throw new Error(
          fallbackText.startsWith("<!DOCTYPE")
            ? "The app could not reach the backend API."
            : "The server returned an unexpected response."
        );
      }

      const data = (await response.json()) as ImproveResponse & { error?: string };

      if (!response.ok) {
        throw new Error(data.error ?? "Unable to improve the resume right now.");
      }

      setResult(data.improvedText);
      setHighlights(data.highlights);
    } catch (requestError) {
      const message =
        requestError instanceof Error
          ? requestError.message
          : "Something unexpected happened.";
      setError(message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!result) {
      return;
    }

    await navigator.clipboard.writeText(result);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="min-h-screen overflow-hidden bg-base text-mist">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(139,92,246,0.35),_transparent_35%),radial-gradient(circle_at_top_right,_rgba(251,146,60,0.28),_transparent_30%),linear-gradient(135deg,_#120f26_0%,_#181234_45%,_#281548_100%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-[radial-gradient(circle,_rgba(255,255,255,0.16)_0%,_transparent_60%)] blur-3xl" />

      <main className="relative mx-auto flex min-h-screen max-w-7xl flex-col px-4 py-8 sm:px-6 lg:px-8">
        <section className="grid flex-1 gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="animate-rise rounded-[32px] border border-white/10 bg-white/5 p-6 shadow-bloom backdrop-blur-xl sm:p-8">
            <div className="mb-8 flex flex-wrap items-center gap-3">
              <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-white/70">
                AI Resume Studio
              </span>
              <span className="rounded-full bg-gradient-to-r from-glow/80 to-ember/80 px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-white">
                Gemini
              </span>
            </div>

            <div className="max-w-xl">
              <p className="text-sm uppercase tracking-[0.32em] text-white/50">
                Modern Resume Upgrades
              </p>
              <h1 className="mt-4 font-display text-4xl font-bold leading-tight text-white sm:text-5xl">
                Rewrite your resume into a stronger, cleaner professional story.
              </h1>
              <p className="mt-5 max-w-lg text-base leading-7 text-white/70 sm:text-lg">
                Paste your resume text, refine it with AI, and copy the improved version in one polished workspace.
              </p>
            </div>

            <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
              <label className="block">
                <span className="mb-3 block text-sm font-semibold text-white/75">
                  Resume Text
                </span>
                <textarea
                  value={resumeText}
                  onChange={(event) => setResumeText(event.target.value)}
                  placeholder="Paste your current resume summary, experience bullets, or full resume text here..."
                  className="min-h-[260px] w-full rounded-[24px] border border-white/10 bg-slate-950/35 px-5 py-4 font-body text-sm leading-7 text-white outline-none transition duration-200 placeholder:text-white/30 focus:border-ember/60 focus:ring-2 focus:ring-ember/30"
                />
              </label>

              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="flex gap-3 text-sm text-white/60">
                  <span className="rounded-full bg-white/10 px-3 py-2">
                    {stats.words} words
                  </span>
                  <span className="rounded-full bg-white/10 px-3 py-2">
                    {stats.chars} characters
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-glow to-ember px-6 py-3 font-semibold text-white shadow-lg shadow-orange-900/30 transition hover:scale-[1.01] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-70"
                >
                  {isLoading ? "Improving your resume..." : "Improve Resume"}
                </button>
              </div>
            </form>

            {error ? (
              <div className="mt-5 rounded-2xl border border-red-300/20 bg-red-500/10 px-4 py-3 text-sm text-red-100">
                {error}
              </div>
            ) : null}
          </div>

          <div className="animate-rise rounded-[32px] border border-white/10 bg-panel/80 p-6 shadow-bloom backdrop-blur-xl [animation-delay:120ms] sm:p-8">
            <div className="flex flex-col gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.28em] text-white/45">
                  Results
                </p>
                <h2 className="mt-2 font-display text-3xl font-bold text-white">
                  Enhanced Resume Output
                </h2>
              </div>

              <button
                type="button"
                onClick={handleCopy}
                disabled={!result}
                className="rounded-full border border-white/15 bg-white/10 px-5 py-2 text-sm font-semibold text-white transition hover:border-ember/60 hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {copied ? "Copied" : "Copy result"}
              </button>
            </div>

            <div className="mt-6 min-h-[340px] rounded-[28px] border border-dashed border-white/10 bg-slate-950/20 p-5">
              {isLoading ? (
                <div className="flex h-full min-h-[300px] flex-col items-center justify-center text-center">
                  <div className="relative h-20 w-20">
                    <span className="absolute inset-0 rounded-full border-4 border-white/10" />
                    <span className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-ember border-r-glow" />
                    <span className="absolute inset-[18px] animate-pulseSoft rounded-full bg-gradient-to-br from-glow to-ember opacity-80 blur-md" />
                  </div>
                  <p className="mt-6 text-lg font-semibold text-white">
                    Polishing your resume...
                  </p>
                  <p className="mt-2 max-w-sm text-sm leading-6 text-white/55">
                    The AI is tightening wording, emphasizing impact, and improving clarity.
                  </p>
                </div>
              ) : result ? (
                <div className="space-y-6">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.26em] text-ember/80">
                      Improved Version
                    </p>
                    <pre className="mt-4 whitespace-pre-wrap font-body text-sm leading-7 text-white/80">
                      {result}
                    </pre>
                  </div>

                  {highlights.length > 0 ? (
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.26em] text-glow/80">
                        Improvement Highlights
                      </p>
                      <div className="mt-4 flex flex-wrap gap-3">
                        {highlights.map((highlight) => (
                          <span
                            key={highlight}
                            className="rounded-full border border-white/10 bg-white/10 px-3 py-2 text-xs font-medium text-white/75"
                          >
                            {highlight}
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : (
                <div className="flex h-full min-h-[300px] flex-col justify-between">
                  <div>
                    <div className="inline-flex rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.26em] text-white/60">
                      Split-screen preview
                    </div>
                    <p className="mt-5 max-w-md font-display text-3xl font-bold leading-tight text-white">
                      Your improved copy will appear here with copy-ready formatting.
                    </p>
                    <p className="mt-4 max-w-md text-sm leading-7 text-white/60">
                      Use the left panel to paste a resume summary or bullet points, then generate a more confident and polished version.
                    </p>
                  </div>

                  <div className="grid gap-3 pt-8 sm:grid-cols-3">
                    {["Clarity", "Impact", "Tone"].map((label, index) => (
                      <div
                        key={label}
                        className="rounded-2xl border border-white/10 bg-white/5 p-4"
                        style={{ animationDelay: `${index * 110}ms` }}
                      >
                        <div className="h-2 w-14 rounded-full bg-gradient-to-r from-glow to-ember" />
                        <p className="mt-4 text-sm font-semibold text-white">{label}</p>
                        <p className="mt-2 text-xs leading-6 text-white/55">
                          Better recruiter readability and more compelling phrasing.
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="relative mt-8 grid gap-4 md:grid-cols-3">
          {features.map((feature, index) => (
            <article
              key={feature.title}
              className="animate-rise rounded-[28px] border border-white/10 bg-white/5 p-6 backdrop-blur-lg"
              style={{ animationDelay: `${index * 140 + 180}ms` }}
            >
              <div className="h-12 w-12 rounded-2xl bg-gradient-to-br from-glow/90 to-ember/90" />
              <h3 className="mt-5 font-display text-2xl font-bold text-white">
                {feature.title}
              </h3>
              <p className="mt-3 text-sm leading-7 text-white/65">
                {feature.description}
              </p>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}

export default App;
