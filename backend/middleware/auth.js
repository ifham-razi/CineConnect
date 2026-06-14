// Auth Middleware

// Check if user is logged in
const isAuthenticated = (req, res, next) => {
    if (req.session && req.session.user) {
        return next();
    }
    return res.status(401).json({ success: false, message: 'Please login to access this resource' });
};

// Check if user is admin
const isAdmin = (req, res, next) => {
    if (req.session && req.session.admin) {
        return next();
    }
    return res.status(403).json({ success: false, message: 'Admin access required' });
};

// Check if user owns the resource or is admin
const isOwnerOrAdmin = (req, res, next) => {
    const resourceUserId = parseInt(req.params.userId) || parseInt(req.body.user_id);
    const sessionUserId = req.session.user?.user_id;
    
    if (req.session.admin) return next();
    if (sessionUserId && sessionUserId === resourceUserId) return next();
    
    return res.status(403).json({ success: false, message: 'You do not have permission to access this resource' });
};

// Attach user info to request
const attachUser = (req, res, next) => {
    if (req.session && req.session.user) req.user = req.session.user;
    if (req.session && req.session.admin) req.admin = req.session.admin;
    next();
};

module.exports = { isAuthenticated, isAdmin, isOwnerOrAdmin, attachUser };
