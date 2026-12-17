import re
with open("server.ts", "r") as f:
    content = f.read()

# Remove all lines with require("fs")
lines = content.split("\n")
new_lines = [l for l in lines if 'require("fs")' not in l]

with open("server.ts", "w") as f:
    f.write("\n".join(new_lines))
