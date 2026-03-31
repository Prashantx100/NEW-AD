const fs = require('fs');
const { promises: fsPromises } = fs;

// Attempt to load supabase client optionally
let createClient;
try {
    const supabase = require('@supabase/supabase-js');
    createClient = supabase.createClient;
} catch (e) {
    createClient = null;
}

/**
 * Uploads a backup file to Supabase Storage
 */
async function uploadToCloud(filePath, fileName) {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_KEY;
    const bucketName = process.env.SUPABASE_BUCKET || 'backups';

    if (!supabaseUrl || !supabaseKey) {
        return false;
    }

    if (!createClient) {

        return false;
    }

    try {
        const supabase = createClient(supabaseUrl, supabaseKey);
        const fileBuffer = await fsPromises.readFile(filePath);


        const { data, error } = await supabase.storage
            .from(bucketName)
            .upload(fileName, fileBuffer, {
                contentType: 'application/sql',
                upsert: true
            });

        if (error) {
            throw error;
        }


        return true;
    } catch (err) {

        throw err;
    }
}

/**
 * Ensures only the latest N backups are kept in Supabase
 */
async function cleanupCloudBackups(maxBackups) {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_KEY;
    const bucketName = process.env.SUPABASE_BUCKET || 'backups';

    if (!supabaseUrl || !supabaseKey || !createClient) {
        return;
    }

    try {
        const supabase = createClient(supabaseUrl, supabaseKey);

        // List all files in the bucket
        const { data: files, error: listError } = await supabase.storage
            .from(bucketName)
            .list('', {
                limit: 100,
                sortBy: { column: 'created_at', order: 'desc' }
            });

        if (listError) throw listError;

        // Filter for .sql files
        const backupFiles = files.filter(f => f.name.endsWith('.sql'));

        if (backupFiles.length > maxBackups) {
            const filesToDelete = backupFiles.slice(maxBackups).map(f => f.name);


            const { error: deleteError } = await supabase.storage
                .from(bucketName)
                .remove(filesToDelete);

            if (deleteError) throw deleteError;
        }
    } catch (err) {

    }
}

module.exports = {
    uploadToCloud,
    cleanupCloudBackups
};
