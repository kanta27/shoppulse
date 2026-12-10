// Copies the committed seed (db.json) to .data/db.json before json-server starts.
// json-server rewrites the file it watches on every PATCH, so working on a copy keeps
// the seed clean in git and gives every `npm run api` a fresh start.
import { copyFileSync, mkdirSync } from "node:fs"

mkdirSync(".data", { recursive: true })
copyFileSync("db.json", ".data/db.json")
console.log("Mock API data reset from db.json -> .data/db.json")