import { spawn } from "node:child_process";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { randomUUID } from "node:crypto";

// 1. Get database connection details from DATABASE_URL.
const getDatabaseConfig = () => {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error("DATABASE_URL is not configured");
  }

  const url = new URL(databaseUrl);

  return {
    host: url.hostname,
    port: url.port || "3306",
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: decodeURIComponent(url.pathname.slice(1)),
  };
};

// 2. Escape values for a MySQL option file.
const escapeOptionValue = (value) => {
  return String(value)
    .replace(/\\/g, "\\\\")
    .replace(/"/g, '\\"')
    .replace(/\n/g, "\\n")
    .replace(/\r/g, "\\r");
};

// 3. Generate a timestamp for the backup filename.
const getTimestamp = () => {
  const now = new Date();

  const date = now
    .toLocaleDateString("en-GB", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "short",
      year: "numeric",
    })
    .replace(/ /g, "-");

  const time = now
    .toLocaleTimeString("en-US", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    })
    .replace(/:/g, "-")
    .replace(/ /g, "-");

  return `${date}_${time}`;
};

// 4. Create a MySQL database backup.
export const createDatabaseBackup = async () => {
  const db = getDatabaseConfig();

  const backupDirectory = path.join(os.homedir(), "Documents", "VAF_Backups");

  const fileName = `vaf_backup_${getTimestamp()}.sql`;

  const finalPath = path.join(backupDirectory, fileName);
  const temporaryBackupPath = `${finalPath}.tmp`;

  const optionFilePath = path.join(
    os.tmpdir(),
    `vaf_mysql_${randomUUID()}.cnf`,
  );

  try {
    // Create backup directory if it doesn't exist.
    await fs.mkdir(backupDirectory, { recursive: true });

    // Create a temporary MySQL configuration file.
    const optionFile = [
      "[client]",
      `host="${escapeOptionValue(db.host)}"`,
      `port="${escapeOptionValue(db.port)}"`,
      `user="${escapeOptionValue(db.user)}"`,
      `password="${escapeOptionValue(db.password)}"`,
      "",
    ].join("\n");

    await fs.writeFile(optionFilePath, optionFile, {
      encoding: "utf8",
      mode: 0o600,
      flag: "wx",
    });

    // Execute mysqldump without exposing credentials in arguments.
    await new Promise((resolve, reject) => {
      const outputPath = path.resolve(temporaryBackupPath);

      const child = spawn(
        "C:\\Program Files\\MySQL\\MySQL Server 8.0\\bin\\mysqldump.exe",
        [
          `--defaults-extra-file=${optionFilePath}`,
          "--single-transaction",
          "--routines",
          "--triggers",
          "--events",
          "--hex-blob",
          "--databases",
          db.database,
          `--result-file=${outputPath}`,
        ],
        {
          windowsHide: true,
          stdio: ["ignore", "ignore", "pipe"],
        },
      );

      let errorOutput = "";

      child.stderr.setEncoding("utf8");

      child.stderr.on("data", (data) => {
        errorOutput += data;

        // Prevent unlimited error-output accumulation.
        if (errorOutput.length > 10000) {
          errorOutput = errorOutput.slice(-10000);
        }
      });

      child.once("error", (error) => {
        reject(new Error(`Unable to run mysqldump: ${error.message}`));
      });

      child.once("close", (code) => {
        if (code === 0) {
          resolve();
        } else {
          reject(new Error(`Database backup failed. ${errorOutput}`));
        }
      });
    });

    // Rename the completed temporary file to its final name.
    await fs.rename(temporaryBackupPath, finalPath);

    return {
      fileName,
      filePath: finalPath,
    };
  } catch (error) {
    // Remove incomplete backup files.
    await fs.rm(temporaryBackupPath, { force: true }).catch(() => {});

    throw error;
  } finally {
    // Always remove the temporary credentials file.
    await fs.rm(optionFilePath, { force: true }).catch(() => {});
  }
};

// 5. Get all available database backups.
export const getDatabaseBackups = async () => {
  const backupDirectory = path.join(os.homedir(), "Documents", "VAF_Backups");

  // Create the directory if it doesn't exist.
  await fs.mkdir(backupDirectory, { recursive: true });

  // Read all files in the backup directory.
  const files = await fs.readdir(backupDirectory, {
    withFileTypes: true,
  });

  // Get backup file details.
  const backups = await Promise.all(
    files
      .filter(
        (file) => file.isFile() && /^vaf_backup_.+\.sql$/i.test(file.name),
      )
      .map(async (file) => {
        const filePath = path.join(backupDirectory, file.name);
        const stats = await fs.stat(filePath);

        return {
          fileName: file.name,
          fileSize: stats.size,
          createdAt: stats.birthtime.toISOString(),
        };
      }),
  );

  // Show newest backups first.
  backups.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return backups;
};
