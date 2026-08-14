import express from "express";
import cors from "cors";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import statusRoute from "./routes/status.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();

app.use(cors());
app.use(express.json());

// ---------------------------------------------------------------------------
// API routes
// ---------------------------------------------------------------------------
app.use("/api/status", statusRoute);

// Unknown API routes get a JSON 404 instead of falling through to the SPA.
app.use("/api", (_req, res) => {
  res.status(404).json({ success: false, error: "Not found" });
});

// ---------------------------------------------------------------------------
// Static frontend
//
// The frontend ships as a prebuilt static build in dist/ (SPA, csv_logic/,
// csv_client/ game data, logos). The CSV explorer fetches the tables straight
// from the server, so these files are served as-is.
// ---------------------------------------------------------------------------
const distPath = path.join(__dirname, "dist");

if (!fs.existsSync(path.join(distPath, "index.html"))) {
  console.error("");
  console.error("ERROR: dist/index.html not found.");
  console.error("The frontend is committed as a static build in dist/.");
  console.error("Make sure the dist/ directory is present (it is part of the repository).");
  console.error("");
  process.exit(1);
}

app.use(express.static(distPath));

// SPA fallback — all non-API routes return index.html.
app.get("/{*path}", (_req, res) => {
  res.sendFile(path.join(distPath, "index.html"));
});

// ---------------------------------------------------------------------------
// Start
//
// The server binds to 0.0.0.0 and uses the port provided by the hosting
// platform via PORT, falling back to 3000 for local development.
// ---------------------------------------------------------------------------
const PORT = process.env.PORT || 3000;

app.listen(PORT, "0.0.0.0", () => {
  console.log("");
  console.log("====================================");
  console.log(" Null's Brawl Modification Portal");
  console.log(` Listening on http://0.0.0.0:${PORT}`);
  console.log("====================================");
  console.log("");
});
