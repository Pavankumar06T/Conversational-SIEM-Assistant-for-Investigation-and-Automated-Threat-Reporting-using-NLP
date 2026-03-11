const mongoose = require('mongoose');

const testDb = async () => {
    try {
        await mongoose.connect('mongodb://127.0.0.1:27017/siem_assistant');
        console.log("Successfully connected to IPv4 127.0.0.1");
        process.exit(0);
    } catch (e1) {
        console.error("IPv4 failed:", e1.message);
        try {
            await mongoose.connect('mongodb://localhost:27017/siem_assistant');
            console.log("Successfully connected to localhost");
            process.exit(0);
        } catch (e2) {
            console.error("localhost failed:", e2.message);
            process.exit(1);
        }
    }
};

testDb();
