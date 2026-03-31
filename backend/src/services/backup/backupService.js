const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');
const { promises: fsPromises } = fs;
const util = require('util');
const execPromise = util.promisify(exec);
const moment = require('moment');

const { uploadToCloud, cleanupCloudBackups } = require('./cloudUploadService');
// Use a raw pg pool if we want to avoid circular Prisma dependencies, or just require Prisma
const { PrismaClient } = require('@prisma/client');

// Initialize a separate Prisma client for logging so it doesn't infinite loop with the extension
const prismaLogger = new PrismaClient();

const debounceTimers = {};
const DEBOUNCE_DELAY_MS = 2 * 60 * 1000; // 2 minutes

// Config variables
const isProd = process.env.NODE_ENV === 'production';
const MAX_BACKUPS = parseInt(process.env.BACKUP_RETENTION_COUNT || '5', 10);
const BACKUPS_DIR = path.join(__dirname, '../../../../backups');

// Ensure local backups directory exists
async function ensureBackupDir() {
    try {
        await fsPromises.access(BACKUPS_DIR);
    } catch (error) {
        await fsPromises.mkdir(BACKUPS_DIR, { recursive: true });
    }
}

/**
 * Debounced trigger for database changes
 */
function notifyDataChange(modelName, operation) {
    // Ignore BackupLog specifically so we don't trigger infinite backup loops!
    if (modelName === 'BackupLog') return;



    if (debounceTimers['global']) {
        clearTimeout(debounceTimers['global']);
    }

    // Set new debounce timer
    debounceTimers['global'] = setTimeout(() => {

        executeBackup('auto').catch(err => console.error('[Backup System] Error in auto backup:', err));
    }, DEBOUNCE_DELAY_MS);
}

/**
 * Main Backup Execution Logic
 */
async function executeBackup(triggerSource = 'auto', retryCount = 0) {
    const timestamp = moment().format('YYYY-MM-DD_HH-mm-ss');
    const fileName = `backup_${timestamp}.sql`;
    const localFilePath = path.join(BACKUPS_DIR, fileName);

    const dbUrl = process.env.DATABASE_URL;
    if (!dbUrl) {
        throw new Error('DATABASE_URL is not set in environment variables');
    }

    let pgDumpPath = process.env.PG_DUMP_PATH || 'pg_dump';

    try {
        await ensureBackupDir();

        // 1. Generate Backup using pg_dump
        // Formatting as plain-text SQL (-F p)
        const command = `"${pgDumpPath}" "${dbUrl}" -F p -f "${localFilePath}"`;
        await execPromise(command);


        // 2. Upload to Cloud if in Production
        let cloudUploadSuccess = false;
        if (isProd) {
            cloudUploadSuccess = await uploadToCloud(localFilePath, fileName);

            // Delete local file immediately in production as per requirement
            try {
                await fsPromises.unlink(localFilePath);

            } catch (err) {

            }
        }

        const finalLocation = isProd ? `Cloud: ${fileName}` : localFilePath;

        // 3. Log Success
        await logBackupStatus(triggerSource, 'success', finalLocation, null);

        // 4. Auto Cleanup
        await cleanupOldBackups();

        return { success: true, fileName, location: finalLocation };

    } catch (error) {
        if (retryCount < 2) {
            return await executeBackup(triggerSource, retryCount + 1);
        } else {
            // Log failure after max retries
            await logBackupStatus(triggerSource, 'failed', localFilePath, error.message);
            throw new Error(`Backup failed after 3 attempts: ${error.message}`);
        }
    }
}

/**
 * Log backup status to database
 */
async function logBackupStatus(triggerSource, status, location, errorMessage) {
    try {
        await prismaLogger.backupLog.create({
            data: {
                status,
                file_location: location,
                error_message: errorMessage,
                trigger_source: triggerSource
            }
        });
    } catch (err) {

    }
}

/**
 * Cleans up old backups based on FIFO
 */
async function cleanupOldBackups() {
    if (isProd) {
        await cleanupCloudBackups(MAX_BACKUPS);
    } else {
        try {
            const files = await fsPromises.readdir(BACKUPS_DIR);
            const backupFiles = files.filter(f => f.startsWith('backup_') && f.endsWith('.sql'));

            // Sort by modified time (oldest first)
            const fileStats = await Promise.all(backupFiles.map(async file => {
                const filePath = path.join(BACKUPS_DIR, file);
                const stat = await fsPromises.stat(filePath);
                return { file, filePath, mtime: stat.mtimeMs };
            }));

            fileStats.sort((a, b) => b.mtime - a.mtime); // newest first

            if (fileStats.length > MAX_BACKUPS) {
                const filesToDelete = fileStats.slice(MAX_BACKUPS);
                for (const fileObj of filesToDelete) {
                    await fsPromises.unlink(fileObj.filePath);

                }
            }
        } catch (err) {

        }
    }
}

module.exports = {
    notifyDataChange,
    executeBackup
};
