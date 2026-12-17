with open("server.ts", "r") as f:
    content = f.read()

bad = """if (!data) {
        console.warn("[Myopia Server] All attempts failed or timed out. Falling back to high-fidelity local generator...");
      }"""

good = """if (!data) {
        require("fs").appendFileSync("super_error.log", "FAIL! error=" + (lastError ? lastError.message : "none") + "\\n");
        console.warn("[Myopia Server] All attempts failed or timed out. Falling back to high-fidelity local generator...");
      }"""

content = content.replace(bad, good)

with open("server.ts", "w") as f:
    f.write(content)
