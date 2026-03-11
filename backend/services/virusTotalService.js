const axios = require('axios');
const logger = require('../middleware/logger');

const checkIP = async (ip) => {
    try {
        const response = await axios.get(`https://www.virustotal.com/api/v3/ip_addresses/${ip}`, {
            headers: { 'x-apikey': process.env.VIRUSTOTAL_API_KEY }
        });
        return response.data.data.attributes.last_analysis_stats;
    } catch (error) {
        logger.error(`VirusTotal API Error for IP ${ip}: ${error.message}`);
        throw new Error("Failed to scan IP.");
    }
};

module.exports = { checkIP };
