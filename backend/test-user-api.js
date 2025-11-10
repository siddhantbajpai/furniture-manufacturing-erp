const axios = require('axios')

const API = 'http://localhost:5000/api/users'

async function testUserAPIs() {
  try {
    console.log('🧪 Testing User APIs...\n')
    
    // TEST 1: Register User
    console.log('1️⃣ Registering user...')
    const registerRes = await axios.post(`${API}/register`, {
      name: 'Admin User',
      email: 'admin@furniture.com',
      password: 'admin123',
      phone: '9876543210',
      role: 'admin'
    })
    console.log('✅ User registered')
    console.log('   ID:', registerRes.data.data.user.id)
    console.log('   Token:', registerRes.data.data.token.substring(0, 20) + '...')
    
    const token = registerRes.data.data.token
    
    // TEST 2: Login
    console.log('\n2️⃣ Logging in...')
    const loginRes = await axios.post(`${API}/login`, {
      email: 'admin@furniture.com',
      password: 'admin123'
    })
    console.log('✅ Login successful')
    console.log('   Role:', loginRes.data.data.user.role)
    
    // TEST 3: Get Current User
    console.log('\n3️⃣ Getting current user...')
    const meRes = await axios.get(`${API}/me`, {
      headers: { Authorization: `Bearer ${token}` }
    })
    console.log('✅ Current user:', meRes.data.data.name)
    
    // TEST 4: Get All Users (Admin)
    console.log('\n4️⃣ Getting all users...')
    const allRes = await axios.get(API, {
      headers: { Authorization: `Bearer ${token}` }
    })
    console.log('✅ Total users:', allRes.data.total)
    
    console.log('\n🎉 All tests passed!')
    
  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message)
  }
}

testUserAPIs()