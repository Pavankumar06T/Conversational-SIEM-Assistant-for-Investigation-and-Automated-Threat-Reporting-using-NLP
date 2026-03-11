const logger = require('../middleware/logger');

const correlateThreats = (alerts) => {
    // Basic correlation logic based on an array of alerts
    let attack_type = "Unknown";
    let affected_nodes = new Set();
    let indicators = [];
    let frequency = alerts.length;
    let risk_score = 0;
    let confidence = 0;

    const ipCounts = {};
    const alertTypes = {};

    alerts.forEach(alert => {
        if (alert.agent && alert.agent.name) {
            affected_nodes.add(alert.agent.name);
        }

        const srcip = alert.data && alert.data.srcip ? alert.data.srcip : null;
        if (srcip) {
            ipCounts[srcip] = (ipCounts[srcip] || 0) + 1;
        }

        const description = alert.rule && alert.rule.description ? alert.rule.description.toLowerCase() : "";
        alertTypes[description] = (alertTypes[description] || 0) + 1;

        if (alert.rule && alert.rule.level) {
            risk_score += alert.rule.level;
        }
    });

    let isLateralMovement = affected_nodes.size > 1;
    let isBruteForce = Object.keys(alertTypes).some(desc => desc.includes('authentication failed') || desc.includes('login failed'));
    let suspiciousIps = Object.keys(ipCounts).filter(ip => ipCounts[ip] >= 3);

    if (isBruteForce) {
        attack_type = "Possible Brute Force";
        confidence = 0.8;
        indicators.push("Repeated failed logins detected.");
    } else if (isLateralMovement && suspiciousIps.length > 0) {
        attack_type = "Lateral Movement";
        confidence = 0.85;
        indicators.push(`Multiple nodes affected by same suspicious IPs: ${suspiciousIps.join(', ')}`);
    } else if (suspiciousIps.length > 0) {
        attack_type = "Suspicious Activity";
        confidence = 0.7;
        indicators.push(`IP addresses appearing in multiple alerts: ${suspiciousIps.join(', ')}`);
    } else {
        attack_type = "Isolated Events";
        confidence = 0.4;
    }

    risk_score = Math.min(risk_score, 100);

    const result = {
        attack_type,
        affected_nodes: Array.from(affected_nodes),
        indicators,
        frequency,
        risk_score,
        confidence
    };

    logger.info(`Correlation completed. Identified: ${attack_type}`);
    return result;
};

module.exports = { correlateThreats };
