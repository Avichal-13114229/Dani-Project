// dani-backend/routes/pool.js

const mysql = require('mysql2');

const daniPool = mysql.createPool({
    host: 'localhost',
    port: 3306,
    user: 'root',
    password: 'Love@13114229',
    database: 'dani-backend',
    waitForConnections: true,
    connectionLimit: 100,
    queueLimit: 0
});

module.exports = {
    daniPool
};
