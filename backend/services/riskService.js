const logger = require('../middleware/logger');

const calculateRiskScore = (vtDetections, wazuhSeverity, frequency) => {
    let score = (vtDetections * 5) + (wazuhSeverity * 10) + (frequency * 3);

    let risk_score = Math.min(score, 100);

    let severity_label = "Low";
    if (risk_score >= 81) severity_label = "Critical";
    else if (risk_score >= 61) severity_label = "High";
    else if (risk_score >= 31) severity_label = "Medium";

    let confidence_percentage = vtDetections > 0 || wazuhSeverity >= 10 ? 95 : 75;

    const result = {
        risk_score,
        severity_label,
        confidence_percentage
    };

    logger.info(`Calculated Risk Score: ${risk_score} (${severity_label})`);
    return result;
};

module.exports = { calculateRiskScore };
