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
        model: "gemini-2.5-flash",
        contents: userPrompt,
        config: {
            systemInstruction,
            temperature: 0.15,
            responseMimeType: "application/json"
        }
    });
    console.log("Response text:", response.text ? response.text.substring(0, 100) : "NO TEXT");
    
    // Simulate cleanJsonText
    const text = response.text || "{}";
    let start = text.indexOf('{');
    let startArr = text.indexOf('[');
    if (startArr !== -1 && (start === -1 || startArr < start)) start = startArr;
    let end = text.lastIndexOf('}');
    let endArr = text.lastIndexOf(']');
    if (endArr !== -1 && (end === -1 || endArr > end)) end = endArr;
    
    if (start !== -1 && end !== -1) {
        const cleaned = text.substring(start, end + 1);
        const parsed = JSON.parse(cleaned);
        console.log("Success parsing!", parsed.povs[0].iceberg.benefits);
    } else {
        console.log("Failed to find JSON boundaries in:", text);
    }
  } catch (err) {
    console.error("FAIL", err);
  }
}
main();
