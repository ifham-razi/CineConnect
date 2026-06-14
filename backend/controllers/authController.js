// Auth Controller

const { query } = require('../config/db');
const bcrypt = require('bcryptjs');

// Register new user
exports.register = async (req, res, next) => {
    try {
        const { email, password, name } = req.body;
        
        console.log('📝 Registration attempt:', { email, name, passwordLength: password?.length });
        
        if (!email || !password || !name) {
            console.log('❌ Missing fields');
            return res.status(400).json({
                success: false,
                message: 'Please provide email, password, and name'
            });
        }
        
        // Check if email exists
        const existingUser = await query('SELECT user_id FROM user WHERE email = ?', [email]);
        if (existingUser.length > 0) {
            console.log('❌ Email already exists:', email);
            return res.status(409).json({
                success: false,
                message: 'Email already registered'
            });
        }
        
        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);
        console.log('🔐 Password hashed successfully');
        
        // Insert user
        const result = await query(
            'INSERT INTO user (email, password, name) VALUES (?, ?, ?)',
            [email, hashedPassword, name]
        );
        
        console.log('✅ User inserted with ID:', result.insertId);
        
        // Get newly created user
        const newUser = await query(
            'SELECT user_id, email, name, registration_date FROM user WHERE user_id = ?',
            [result.insertId]
        );
        
        // IMPORTANT: Regenerate session to clear any old data
        req.session.regenerate((err) => {
            if (err) {
                console.error('Session regenerate error:', err);
            }
            
            // Set new user session
            req.session.user = newUser[0];
            
            // Save session before responding
            req.session.save((saveErr) => {
                if (saveErr) {
                    console.error('Session save error:', saveErr);
                }
                
                console.log('✅ Registration successful for:', email, 'User ID:', newUser[0].user_id);
                
                res.status(201).json({
                    success: true,
                    message: 'Registration successful',
                    user: newUser[0]
                });
            });
        });
    } catch (error) {
        console.error('❌ Registration error:', error.message);
        console.error('Error details:', error);
        next(error);
    }
};

// User login
exports.login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        
        console.log('🔑 Login attempt:', email);
        
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide email and password'
            });
        }
        
        const users = await query('SELECT * FROM user WHERE email = ?', [email]);
        if (users.length === 0) {
            console.log('❌ User not found:', email);
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }
        
        const user = users[0];
        
        // Check password - support bcrypt hash and plain text for sample data
        let isMatch = false;
        if (user.password.startsWith('$2')) {
            isMatch = await bcrypt.compare(password, user.password);
        } else {
            isMatch = (password === user.password);
        }
        
        if (!isMatch) {
            console.log('❌ Password mismatch for:', email);
            return res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
        }
        
        // IMPORTANT: Regenerate session to clear any old data
        req.session.regenerate((err) => {
            if (err) {
                console.error('Session regenerate error:', err);
            }
            
            req.session.user = {
                user_id: user.user_id,
                email: user.email,
                name: user.name,
                registration_date: user.registration_date
            };
            
            // Save session before responding
            req.session.save((saveErr) => {
                if (saveErr) {
                    console.error('Session save error:', saveErr);
                }
                
                console.log('✅ Login successful:', email, 'User ID:', user.user_id);
                
                res.json({
                    success: true,
                    message: 'Login successful',
                    user: req.session.user
                });
            });
        });
    } catch (error) {
        console.error('❌ Login error:', error.message);
        next(error);
    }
};

// User logout
exports.logout = (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Logout failed'
            });
        }
        res.json({
            success: true,
            message: 'Logged out successfully'
        });
    });
};

// Admin login
exports.adminLogin = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide email and password'
            });
        }
        
        const admins = await query('SELECT * FROM admin WHERE email = ?', [email]);
        if (admins.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Invalid admin credentials'
            });
        }
        
        const admin = admins[0];
        
        if (password !== admin.password) {
            return res.status(401).json({
                success: false,
                message: 'Invalid admin credentials'
            });
        }
        
        req.session.admin = {
            admin_id: admin.admin_id,
            email: admin.email,
            name: admin.name
        };
        
        res.json({
            success: true,
            message: 'Admin login successful',
            admin: req.session.admin
        });
    } catch (error) {
        next(error);
    }
};

// Admin logout
exports.adminLogout = (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: 'Logout failed'
            });
        }
        res.json({
            success: true,
            message: 'Admin logged out successfully'
        });
    });
};

// Check user session
exports.checkSession = (req, res) => {
    if (req.session && req.session.user) {
        res.json({
            success: true,
            isLoggedIn: true,
            user: req.session.user
        });
    } else {
        res.json({
            success: true,
            isLoggedIn: false
        });
    }
};

// Check admin session
exports.checkAdminSession = (req, res) => {
    if (req.session && req.session.admin) {
        res.json({
            success: true,
            isLoggedIn: true,
            admin: req.session.admin
        });
    } else {
        res.json({
            success: true,
            isLoggedIn: false
        });
    }
};
