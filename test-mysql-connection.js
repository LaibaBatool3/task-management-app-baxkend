const mysql = require('mysql2');
require('dotenv').config();

console.log('Testing MySQL Connection...\n');
const testConfigs = [
  { name: 'No password (empty)', password: '' },
  { name: 'From .env file', password: process.env.DB_PASSWORD || '' },
  { name: 'Common default: root', password: 'root' },
  { name: 'Common default: password', password: 'password' },
];

async function testConnection(config) {
  return new Promise((resolve) => {
    const connection = mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: config.password,
      database: process.env.DB_NAME || 'task_management',
      connectTimeout: 3000
    });

    connection.connect((err) => {
      if (err) {
        resolve({ success: false, error: err.message });
      } else {
        connection.end();
        resolve({ success: true });
      }
    });
  });
}

async function runTests() {
  console.log('Trying different password combinations...\n');
  
  for (const config of testConfigs) {
    process.stdout.write(`Testing: ${config.name}... `);
    const result = await testConnection(config);
    
    if (result.success) {
      console.log('SUCCESS!');
      console.log(`\nFound working configuration!`);
      console.log(`Password: ${config.password === '' ? '(empty - no password)' : config.password}`);
      console.log(`\nUpdate your backend/.env file:`);
      console.log(`DB_PASSWORD=${config.password}`);
      return;
    } else {
      console.log(`Failed: ${result.error}`);
    }
  }
  
  console.log('\nCould not connect with any common password.');
  console.log('\nNext steps:');
  console.log('1. Try opening MySQL Workbench and see if you can connect');
  console.log('2. If you can connect in Workbench, note the password you used');
  console.log('3. If you cannot connect, you may need to reset the password');
  console.log('4. See MYSQL_PASSWORD_RESET.md for password reset instructions');
}

runTests();

