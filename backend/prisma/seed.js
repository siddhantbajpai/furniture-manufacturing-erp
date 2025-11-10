// backend/prisma/seed.js
// Seed script to create first admin user

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  try {
    // Check if admin already exists
    const existingAdmin = await prisma.user.findFirst({
      where: { role: 'admin' }
    });

    if (existingAdmin) {
      console.log('✅ Admin user already exists. Skipping seed.');
      return;
    }

    // Hash password
    const hashedPassword = await bcrypt.hash('Admin@123', 10);

    // Create first admin user
    const admin = await prisma.user.create({
      data: {
        name: 'Admin User',
        email: 'admin@furniture.com',
        password: hashedPassword,
        phone: '9876543210',
        role: 'admin',
        isActive: true
      }
    });

    console.log('✅ Admin user created successfully!');
    console.log('📧 Email: admin@furniture.com');
    console.log('🔐 Password: Admin@123');
    console.log('👤 User ID:', admin.id);

  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
