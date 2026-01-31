// Quick test of login API
const testLogin = async () => {
  console.log('\n🧪 Testing Login API...\n');
  
  try {
    const response = await fetch('http://localhost:3001/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        gmail: 'test@agriai.com',
        password: 'test123',
      }),
    });

    const data = await response.json();
    
    console.log('Response Status:', response.status);
    console.log('Response Data:', JSON.stringify(data, null, 2));
    
    if (response.ok) {
      console.log('\n✅ Login API is working!');
      console.log('User:', data.user.name);
      console.log('Email:', data.user.gmail);
    } else {
      console.log('\n❌ Login failed:', data.error);
    }
  } catch (error) {
    console.log('\n❌ Error:', error.message);
    console.log('\n💡 Make sure the dev server is running: npm run dev');
  }
};

testLogin();
