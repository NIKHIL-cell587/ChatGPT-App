import "dotenv/config";

const getGeminiAIAPIResponse = async (message) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("GEMINI_API_KEY is not configured.");
    return "Gemini API key is not configured. Please set GEMINI_API_KEY in your backend .env file.";
  }

  const options = {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": apiKey,
    },
    body: JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [{ text: message }],
        },
      ],
    }),
  };

  try {
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent",
      options
    );
    const data = await response.json();

    if (!data?.candidates?.length) {
      console.log("API ERROR:", data);
      return data?.error?.message || "Sorry, I could not generate a response.";
    }

    return data.candidates[0]?.content?.parts?.[0]?.text || "Sorry, I could not generate a response.";
  } catch (err) {
    console.log("Gemini API call failed:", err);
    return "Gemini API call failed. Please check the backend logs.";
  }
};

export default getGeminiAIAPIResponse;