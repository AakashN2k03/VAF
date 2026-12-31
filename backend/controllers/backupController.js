import {
  createDatabaseBackup,
  getDatabaseBackups,
} from "../services/backupService.js";

// Create a database backup
export const createBackup = async (req, res) => {
  try {
    const backup = await createDatabaseBackup();

    return res.status(200).json({
      success: true,
      message: "Database backup created successfully.",
      data: {
        fileName: backup.fileName,
        filePath: backup.filePath,
      },
    });
  } catch (error) {
    console.error("Backup creation error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create database backup.",
    });
  }
};

// Get all available database backups
export const getBackups = async (req, res) => {
  try {
    const backups = await getDatabaseBackups();

    return res.status(200).json({
      success: true,
      message: "Backup history retrieved successfully.",
      data: backups,
    });
  } catch (error) {
    console.error("Get backups error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve backup history.",
    });
  }
};
