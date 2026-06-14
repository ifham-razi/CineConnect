// Database Configuration

const mysql = require('mysql2/promise');

// Database configuration - UPDATE THESE VALUES FOR YOUR SETUP
const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',  // ADD YOUR MYSQL PASSWORD HERE IF YOU HAVE ONE
    database: process.env.DB_NAME || 'movie_community',
    port: process.env.DB_PORT || 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

console.log('Database Config:', {
    host: dbConfig.host,
    user: dbConfig.user,
    database: dbConfig.database,
    port: dbConfig.port,
    passwordSet: dbConfig.password ? 'Yes' : 'No (empty)'
});

const pool = mysql.createPool(dbConfig);

// Test database connection
const testConnection = async () => {
    try {
        const connection = await pool.getConnection();
        console.log('✅ Database connected successfully to:', dbConfig.database);
        connection.release();
        return true;
    } catch (error) {
        console.error('❌ Database connection failed!');
        console.error('Error code:', error.code);
        console.error('Error message:', error.message);
        
        if (error.code === 'ER_ACCESS_DENIED_ERROR') {
            console.error('👉 Check your MySQL username and password in config/db.js');
        } else if (error.code === 'ER_BAD_DB_ERROR') {
            console.error('👉 Database "movie_community" does not exist. Run schema.sql first!');
        } else if (error.code === 'ECONNREFUSED') {
            console.error('👉 MySQL server is not running. Start MySQL first!');
        }
        
        return false;
    }
};

// Execute query with error logging
const query = async (sql, params) => {
    try {
        const [results] = await pool.execute(sql, params);
        return results;
    } catch (error) {
        console.error('❌ Query Error:', error.message);
        console.error('SQL:', sql);
        console.error('Params:', params);
        throw error;
    }
};

// Call stored procedure
const callProcedure = async (procedureName, params = []) => {
    try {
        const placeholders = params.map(() => '?').join(', ');
        const sql = `CALL ${procedureName}(${placeholders})`;
        const [results] = await pool.execute(sql, params);
        return results[0] || results;
    } catch (error) {
        console.error('❌ Procedure Error:', procedureName, error.message);
        throw error;
    }
};

module.exports = { pool, query, callProcedure, testConnection };
