import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Locate the backend directory
const currentDir = path.dirname(fileURLToPath(import.meta.url));
const backendDir = path.resolve(currentDir, "..");

// Load backend environment variables
dotenv.config({
  path: path.join(backendDir, ".env"),
});

// Import backup service after loading environment variables
const { createDatabaseBackup } = await import("../services/backupService.js");

// Execute automatic backup
try {
  console.log("Starting daily VAF database backup...");

  const backup = await createDatabaseBackup();

  console.log("Daily backup completed successfully.");
  console.log("File:", backup.fileName);
  console.log("Location:", backup.filePath);
} catch (error) {
  console.error("Daily backup failed:", error);
  process.exitCode = 1;
}
