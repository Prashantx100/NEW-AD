# Hoarding Side Migration (front/back/left/right → north/south/west/east)

After updating the Prisma schema, run:

1. **Regenerate Prisma client:**
   ```bash
   cd backend && npx prisma generate
   ```

2. **Run the data migration** (updates existing hoarding records):
   ```bash
   npx prisma db execute --file prisma/migrations/migrate_hoarding_side.sql
   ```
   Or via psql: `psql -d ams -f prisma/migrations/migrate_hoarding_side.sql`

**Note:** If you use `prisma migrate` and have an existing database, you may need to create a migration that matches your setup. The SQL file handles the enum value mapping for PostgreSQL.
