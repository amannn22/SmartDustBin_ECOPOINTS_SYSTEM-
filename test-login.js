const http = require('http');

function makeRequest(path, data) {
  return new Promise((resolve, reject) => {
    const req = http.request(`http://localhost:5000${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    }, res => {
      let body = '';
      res.on('data', d => body += d);
      res.on('end', () => resolve({ status: res.statusCode, body }));
    });
    req.on('error', reject);
    req.write(JSON.stringify(data));
    req.end();
  });
}

async function test() {
  console.log("Testing Login...");
  const res = await makeRequest('/api/auth/login', { username: 'testuser', password: 'password123' });
  console.log("Login Response:", res);
}

test().catch(console.error);
