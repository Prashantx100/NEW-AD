const { notifyDataChange } = require('./backupService');

/**
 * Prisma Extension to listen for database changes on all tables
 */
const backupExtension = {
    name: 'BackupExtension',
    query: {
        $allModels: {
            async $allOperations({ model, operation, args, query }) {
                // Wait for the query to actually execute
                const result = await query(args);

                // Which operations denote a data change?
                const writeOperations = [
                    'create', 'update', 'delete',
                    'upsert', 'createMany', 'updateMany', 'deleteMany'
                ];

                if (writeOperations.includes(operation)) {
                    notifyDataChange(model, operation);
                }

                return result;
            }
        }
    }
};

module.exports = backupExtension;
