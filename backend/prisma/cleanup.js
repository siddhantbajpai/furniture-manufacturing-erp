// backend/prisma/cleanup.js
// Script to delete all non-admin users and reset the system

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('🧹 Starting database cleanup...');

  try {
    // Delete all non-admin users
    const deletedUsers = await prisma.user.deleteMany({
      where: {
        role: {
          not: 'admin'
        }
      }
    });

    console.log(`✅ Deleted ${deletedUsers.count} non-admin users`);

    // Verify admin still exists
    const adminCount = await prisma.user.count({
      where: { role: 'admin' }
    });

    console.log(`✅ Admin users remaining: ${adminCount}`);

    // Get total user count
    const totalUsers = await prisma.user.count();
    console.log(`📊 Total users in system: ${totalUsers}`);

    console.log('✅ Cleanup completed successfully!');

  } catch (error) {
    console.error('❌ Error during cleanup:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
