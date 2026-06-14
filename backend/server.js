// Server Entry Point

require('dotenv').config();

const app = require('./app');
const { testConnection } = require('./config/db');

const PORT = process.env.PORT || 3000;

const startServer = async () => {
    console.log('============================================');
    console.log('Starting CineConnect Server...');
    console.log('============================================');
    
    const dbConnected = await testConnection();
    
    if (!dbConnected) {
        console.log('');
        console.log('⚠️  DATABASE NOT CONNECTED - Server will start but registration/login will fail!');
        console.log('');
        console.log('To fix this:');
        console.log('1. Make sure MySQL is running');
        console.log('2. Run the schema.sql file in MySQL Workbench to create the database');
        console.log('3. If you have a MySQL password, update it in backend/config/db.js line 8');
        console.log('');
    }
    
    app.listen(PORT, () => {
        console.log('============================================');
        console.log('🎬 CINECONNECT - Movie Community System');
        console.log('============================================');
        console.log(`🚀 Server running on http://localhost:${PORT}`);
        console.log(`📡 API available at http://localhost:${PORT}/api`);
        console.log(`🌐 Frontend at http://localhost:${PORT}`);
        console.log('============================================');
        console.log('');
        console.log('📋 Test Users (if schema.sql was run):');
        console.log('   User: john@example.com / password123');
        console.log('   Admin: admin@cineconnect.com / admin123');
        console.log('============================================');
    });
};

startServer();
