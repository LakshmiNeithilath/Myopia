import { GoogleGenAI } from "@google/genai";
import fs from "fs";

async function main() {
  const idea = "Working remotely forever";
  const requestAi = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  
  const serverCode = fs.readFileSync("server.ts", "utf-8");
  const sysInstMatch = serverCode.match(/const systemInstruction = \`([\s\S]*?)\`;/);
  const systemInstruction = sysInstMatch ? sysInstMatch[1] : "";
  
  const userPrompt = `User's Idea/Proposal: "${idea}"\nProvided OpenAlex Scientific Papers:\n[PAPER 1]\nTitle: Job Switching and Job Satisfaction\nAuthors: T.R. Mitchell\nYear: 2001\nAbstract: A new construct.\nDOI: https://doi.org/10.1111/1464-0597.00045`;

  try {
    console.log("Querying...");
    const response = await requestAi.models.generateContent({
        model: "gemini-3.1-flash-lite",
        contents: userPrompt,
        config: {
            systemInstruction,
            temperature: 0.15,
            responseMimeType: "application/json"
        }
    });
    console.log("Response text:", response.text ? response.text.substring(0, 100) : "NO TEXT");
  } catch (err) {
    console.error("FAIL", err);
  }
}
main();
