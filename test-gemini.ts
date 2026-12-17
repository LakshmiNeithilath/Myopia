import { GoogleGenAI } from "@google/genai";

async function run() {
  const requestAi = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  try {
    const res = await requestAi.models.generateContent({
      model: "gemini-3.1-flash-lite",
      contents: "Hello",
      config: {
        systemInstruction: "You are a helpful assistant.",
        temperature: 0.15,
        responseMimeType: "application/json"
      }
    });
    console.log("Success:", res.text);
  } catch(e) {
    console.error("FAIL:", e);
  }
}
run();
