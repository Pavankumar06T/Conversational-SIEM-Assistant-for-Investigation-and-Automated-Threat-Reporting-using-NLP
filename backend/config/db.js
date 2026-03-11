const mongoose = require('mongoose');
const logger = require('../middleware/logger');

const connectDB = async () => {
    try {
        const uri = process.env.MONGODB_URI;
        if (!uri) {
            logger.warn("MONGODB_URI is not defined in .env. Conversation memory will be disabled or mocked.");
            return;
        }
        await mongoose.connect(uri);
        logger.info("MongoDB Connected");
    } catch (error) {
        logger.error("MongoDB Connection Error: " + error.message);
        // Do not exit process to allow fallback running for now
    }
};

module.exports = connectDB;
