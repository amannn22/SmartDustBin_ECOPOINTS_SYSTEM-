
const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

async function runTests() {
    console.log('Connecting to DB to create test user...');
    await mongoose.connect(process.env.MONGODB_URI);
    
    const testEmail = 'testuser_' + Date.now() + '@example.com';
    const user = new User({
        username: 'TestUser_' + Date.now(),
        email: testEmail,
        password: 'hashedpassword',
        isVerified: true,
        ecoPoints: 100,
        scans: 0,
        history: [{ type: 'bonus', title: 'Welcome bonus for registering', points: 100, date: new Date() }]
    });
    await user.save();
    console.log('User created:', user.email);

    console.log('\n--- 1. Testing GET /api/user/data ---');
    let res = await fetch(`http://localhost:5000/api/user/data?email=${testEmail}`);
    let data = await res.json();
    console.log('User Data:', data);
    
    console.log('\n--- 2. Testing POST /api/user/scan ---');
    res = await fetch('http://localhost:5000/api/user/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: testEmail, points: 15, title: 'AI Scanned: Plastic Bottle', type: 'ai-scan' })
    });
    data = await res.json();
    console.log('Scan Result:', data);
    
    console.log('\n--- 3. Testing POST /api/user/redeem (Success) ---');
    res = await fetch('http://localhost:5000/api/user/redeem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: testEmail, cost: 50, title: 'Free Coffee Coupon' })
    });
    data = await res.json();
    console.log('Redeem Success Result:', data);
    
    console.log('\n--- 4. Testing POST /api/user/redeem (Insufficient Points) ---');
    res = await fetch('http://localhost:5000/api/user/redeem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: testEmail, cost: 500, title: 'Huge Reward' })
    });
    data = await res.json();
    console.log('Redeem Fail Result (Status ' + res.status + '):', data);
    
    console.log('\n--- 5. Final Data Check ---');
    res = await fetch(`http://localhost:5000/api/user/data?email=${testEmail}`);
    data = await res.json();
    console.log('Final History Length:', data.history.length);
    console.log('Final Points:', data.ecoPoints);
    console.log('Final Scans:', data.scans);
    
    process.exit(0);
}

runTests().catch(console.error);
