const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: 'localhost', 
  user: 'root',      
  password: 'Aryan@9850',    
  database: 'alignbox_chat', 
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

console.log('MySQL Connection Pool Created.');

module.exports = pool;