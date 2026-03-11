const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            // Get token from header
            token = req.headers.authorization.split(' ')[1];

            // Verify token
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            const mongoose = require('mongoose');
            if (mongoose.connection.readyState === 0) {
                // MongoDB is offline. Handle demo mode.
                if (decoded.id === "5f9d88b9d4b4d4c6a0b0f0a1") {
                    req.user = {
                        _id: decoded.id,
                        name: "Mock Admin User",
                        email: "demo@soc.com",
                        role: "admin"
                    };
                    return next();
                } else {
                    return res.status(401).json({ success: false, message: 'MongoDB not available — running in DEMO mode. Invalid token.' });
                }
            }

            // Get user from the token (Live DB)
            req.user = await User.findById(decoded.id).select('-password');

            if (!req.user) {
                return res.status(401).json({ success: false, message: 'Not authorized, user not found' });
            }

            next();
        } catch (error) {
            console.error('JWT Verification Error:', error.message || error);
            return res.status(401).json({ success: false, message: 'Not authorized, token failed' });
        }
    }

    if (!token) {
        return res.status(401).json({ success: false, message: 'Not authorized, no token' });
    }
};

module.exports = { protect };
