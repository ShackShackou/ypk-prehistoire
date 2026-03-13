import express, { type Express } from "express";
import fs from "fs";
import path from "path";

export function serveStatic(app: Express) {
  // Handle Electron app.asar paths vs normal dev paths
  const isPackaged = process.execPath.includes('Evolution Tree.exe') || process.execPath.includes('app.asar') || __dirname.includes('app.asar');
  
  let distPath = path.resolve(__dirname, "public");
  
  // When packaged, __dirname might point inside app.asar/dist
  // The public files are usually mapped directly or alongside.
  if (!fs.existsSync(distPath)) {
    // Try one directory up (if __dirname is in dist/)
    distPath = path.resolve(__dirname, "..", "public");
  }

  if (!fs.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`,
    );
  }

  app.use(express.static(distPath));

  // fall through to index.html if the file doesn't exist
  app.use("/{*path}", (_req, res) => {
    res.sendFile(path.resolve(distPath, "index.html"));
  });
}
