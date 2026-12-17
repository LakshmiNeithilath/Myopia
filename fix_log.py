import re

with open("server.ts", "r") as f:
    content = f.read()

bad = """require("fs").appendFileSync("server_debug.log", "KEY PRESENT: " + !!process.env.GEMINI_API_KEY + " LLM ERROR: " + (lastError ? lastError.message : "none") + "\\n");"""

if bad in content:
    content = content.replace(bad, "")

# Instead let's write to file at the very end if it fails.
bad2 = """if (!data) {
        console.warn("[Myopia Server] All attempts failed or timed out. Falling back to high-fidelity local generator...");
      }"""

good2 = """if (!data) {
        require("fs").appendFileSync("server_debug.log", "FAILED! Key present: " + !!process.env.GEMINI_API_KEY + " LLM Error: " + (lastError ? lastError.message : "none") + "\\n");
        console.warn("[Myopia Server] All attempts failed or timed out. Falling back to high-fidelity local generator...");
      }"""
content = content.replace(bad2, good2)

with open("server.ts", "w") as f:
    f.write(content)
