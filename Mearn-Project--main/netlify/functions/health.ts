export const handler = async () => {
  return {
    statusCode: 200,
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      ok: true,
      model: (process.env.GEMINI_MODEL || "gemini-2.5-flash").replace(
        /^models\//,
        ""
      )
    })
  };
};
