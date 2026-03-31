const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function listUsers() {
  try {
    const users = await prisma.users.findMany({
      include: { role: true }
    });
    console.log('Users in database:');
    users.forEach(u => {
      console.log(`- ID: ${u.user_id}, Username: ${u.username}, Email: ${u.email}, Role: ${u.role.name}, PasswordHash: ${u.password.substring(0, 10)}...`);
    });
  } catch (err) {
    console.error('Failed to list users:', err.message);
  } finally {
    await prisma.$disconnect();
  }
}

listUsers();
