import { parse } from "@babel/parser";
import fs from "fs";
import path from "path";
const files = process.argv.slice(2);
for (const f of files) {
  try { parse(fs.readFileSync(f, "utf8"), { sourceType: "module", plugins: ["jsx"] }); console.log("OK  ", f); }
  catch (e) { console.log("FAIL", f, e.message); }
}
