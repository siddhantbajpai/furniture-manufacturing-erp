const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient({
  log: ['query', 'error', 'warn'],
})

prisma.$connect()
  .then(() => {
    console.log('✅ Database connected successfully')
  })
  .catch((error) => {
    console.error('❌ Database connection failed:', error.message)
    process.exit(1)
  })

process.on('beforeExit', async () => {
  await prisma.$disconnect()
  console.log('🔌 Database disconnected')
})

module.exports = prisma