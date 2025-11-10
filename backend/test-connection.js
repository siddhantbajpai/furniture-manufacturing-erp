const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient({
  log: ['query', 'info', 'warn', 'error'],
})

async function testConnection() {
  try {
    console.log('🔄 Testing database connection...')
    
    await prisma.$connect()
    console.log('✅ Database connected successfully!')
    
    // Test query
    const result = await prisma.$queryRaw`SELECT version()`
    console.log('📊 PostgreSQL Version:', result)
    
  } catch (error) {
    console.error('❌ Connection failed:', error.message)
    console.error('Full error:', error)
  } finally {
    await prisma.$disconnect()
  }
}

testConnection()