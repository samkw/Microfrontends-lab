const fs = require("node:fs");
const path = require("node:path");

for (const app of ["shell", "analytics", "campaigns", "journeys"]) {
  const dist = path.resolve(__dirname, `../apps/${app}/dist`);
  fs.rmSync(dist, { recursive: true, force: true });
  console.log(`Removed ${dist}`);
}
