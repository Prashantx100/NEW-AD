const { PrismaClient } = require('@prisma/client');
const config = require('../config/config');
const backupExtension = require('../services/backup/dbChangeListener');

const prisma = new PrismaClient({
    datasources: {
        db: {
            url: config.db.url,
        },
    },
    ...(config.env === 'development' && { log: ['query', 'error', 'warn'] }),
}).$extends(backupExtension);

module.exports = prisma;
