const express = require('express');
const cors = require('cors');
require('dotenv').config();
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');
const logger = require('./middleware/logger');
const rateLimit = require('express-rate-limit');
const { protect } = require('./middleware/authMiddleware');

// Connect Database
connectDB();

const app = express();

app.use(cors());
app.use(express.json());

// Security middleware: Rate limiting applied per route natively instead of globally matching /api/
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per `window`
    message: 'Too many requests from this IP, please try again later',
    standardHeaders: true,
    legacyHeaders: false,
});

// Request logging middleware
app.use((req, res, next) => {
    if (req.originalUrl !== '/api/stats') { // exclude frequent stats polling from spamming logs
        logger.info(`${req.method} ${req.originalUrl}`);
    }
    next();
});

// Mount Routes
app.use('/api/auth', require('./routes/authRoutes'));

// Secure all SIEM analytics pipelines behind JWT
app.use('/api', protect, require('./routes/wazuhRoutes'));
app.use('/api', protect, require('./routes/ipRoutes'));
app.use('/api/chat', protect, require('./routes/chatRoutes'));
app.use('/api/report', protect, require('./routes/reportRoutes'));

// Centralized error handling
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => logger.info(`SIEM Backend running on http://localhost:${PORT}`));