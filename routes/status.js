import { Router } from "express";
import { readFileSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(
  readFileSync(path.join(__dirname, "..", "package.json"), "utf8")
);

const router = Router();

// Health check endpoint. Returns 200 while the process is up.
router.get("/", (_req, res) => {
  res.json({
    success: true,
    name: "Null's Brawl Modification Portal",
    version: pkg.version,
    online: true,
  });
});

export default router;
