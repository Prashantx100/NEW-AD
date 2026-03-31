const app = require('./src/app');
const fs = require('fs');
const { executeBackup } = require('./src/services/backup/backupService');
const { PrismaClient } = require('@prisma/client');
const moment = require('moment');

const prismaLogger = new PrismaClient();
try {
    const joiPath = require.resolve('joi');
    const joiPkg = require('joi/package.json');
    fs.writeFileSync('joi_debug.txt', `Path: ${joiPath}\nVersion: ${joiPkg.version}\n`);
} catch (e) {
    fs.writeFileSync('joi_debug.txt', `Error: ${e.message}\n`);
}
const config = require('./src/config/config');

const PORT = config.port || 5000;

app.listen(PORT, async () => {


    // Server startup backup logic
    try {
        const lastBackup = await prismaLogger.backupLog.findFirst({
            orderBy: { backup_time: 'desc' },
            where: { status: 'success' }
        });

        let runBackup = false;
        if (!lastBackup) {
            runBackup = true;
        } else {
            const hoursSinceLastBackup = moment().diff(moment(lastBackup.backup_time), 'hours');
            if (hoursSinceLastBackup >= 24) {
                runBackup = true;
            }
        }

        /*
        if (runBackup) {
            executeBackup('startup').catch(err => console.error('[Startup Backup Error]', err));
        }
        */
    } catch (err) {
        console.error('[Startup Error]', err);
    }
});
