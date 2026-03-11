const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const logger = require('../middleware/logger');
const { classifyIntent, generateChatReply } = require('../services/geminiService');
const { checkIP } = require('../services/virusTotalService');
const { getLiveStats, getLiveAlerts } = require('../services/wazuhService');
const Conversation = require('../models/conversationModel');

router.post('/', async (req, res, next) => {
    try {
        const { message, sessionId = 'default-session' } = req.body;
        if (!message) {
            res.status(400);
            throw new Error('Message is required');
        }

        let conversation = null;
        let context = "";
        if (mongoose.connection.readyState === 1) {
            conversation = await Conversation.findOne({ sessionId });
            if (!conversation) {
                conversation = new Conversation({ sessionId, messages: [] });
            }

            const recentMessages = conversation.messages.slice(-5);
            context = recentMessages.map(m => `${m.role.toUpperCase()}: ${m.content}`).join("\n");

            conversation.messages.push({ role: 'user', content: message });
        }

        const classification = await classifyIntent(message);

        let reply = "";
        let actionData = null;

        switch (classification.intent) {
            case 'virustotal_scan':
                if (classification.entities.ip) {
                    const stats = await checkIP(classification.entities.ip);
                    reply = `I checked VirusTotal for ${classification.entities.ip}. Malicious: ${stats.malicious}, Harmless: ${stats.harmless}, Suspicious: ${stats.suspicious}.`;
                    actionData = stats;
                } else {
                    reply = "I understand you want to scan an IP, but I couldn't detect the IP address in your message. Could you provide it?";
                }
                break;

            case 'system_status':
                const stats = await getLiveStats();
                reply = `The system is ${stats.systemStatus}. We have ${stats.activeThreats} active threats and ${stats.nodesSecured} nodes secured.`;
                actionData = stats;
                break;

            case 'fetch_alerts':
                try {
                    const alerts = await getLiveAlerts();
                    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
                    let filteredAlerts = alerts.filter(alert => new Date(alert.timestamp || Date.now()) >= oneDayAgo);

                    if (message.toLowerCase().includes('critical') || (classification.entities && classification.entities.alert_type === 'critical')) {
                        filteredAlerts = filteredAlerts.filter(alert => alert.rule && alert.rule.level >= 12);
                    }

                    if (filteredAlerts.length === 0) {
                        reply = "I checked the recent telemetry, but no alerts matching your criteria were found in the last 24 hours.";
                        actionData = { action: 'alerts_fetched', count: 0 };
                    } else {
                        const alertData = filteredAlerts.slice(0, 15).map(a => `
                        - rule description: ${a.rule ? a.rule.description : 'N/A'}
                        - agent name: ${a.agent ? a.agent.name : 'N/A'}
                        - source IP: ${a.data && a.data.srcip ? a.data.srcip : 'N/A'}
                        - severity: ${a.rule ? a.rule.level : 'N/A'}
                        - timestamp: ${a.timestamp}
                        `).join('\n');

                        const alertPrompt = `Analyze the following SIEM alerts from the last 24 hours and summarize the security threats.\n\nAlerts:\n${alertData}\n\nProvide the response in the requested format with Risk Level and Recommended Actions.`;

                        reply = await generateChatReply(alertPrompt, context);
                        actionData = { action: 'alerts_fetched', count: filteredAlerts.length };
                    }
                } catch (err) {
                    logger.error(`Error fetching/analyzing alerts: ${err.message}`);
                    reply = "I encountered an error while fetching or analyzing the Wazuh alerts. Please check the backend logs.";
                }
                break;

            case 'summarize_threats':
                reply = await generateChatReply(`Please summarize the recent threat landscape. Entities specified: ${JSON.stringify(classification.entities)}`, context);
                break;

            case 'generate_report':
                reply = `I have generated a professional SOC investigation report. You can export it from the UI dashboard.`;
                actionData = { action: 'report_ready', reportUrl: '/api/report/export' };
                break;

            case 'threat_correlation':
                const { correlateThreats } = require('../services/correlationService');
                const { calculateRiskScore } = require('../services/riskService');
                // Mock alerts to demonstrate functionality
                const mockAlerts = [
                    { agent: { name: 'node-1' }, data: { srcip: '192.168.1.100' }, rule: { description: 'Authentication failed', level: 5 } },
                    { agent: { name: 'node-1' }, data: { srcip: '192.168.1.100' }, rule: { description: 'Authentication failed', level: 5 } },
                    { agent: { name: 'node-1' }, data: { srcip: '192.168.1.100' }, rule: { description: 'Login failed', level: 5 } }
                ];
                const correlation = correlateThreats(mockAlerts);
                const risk = calculateRiskScore(2, 5, 3); // Mocked VT detections, AVG severity, frequency

                actionData = { correlation, risk };
                reply = `I correlated recent alerts. I detected: **${correlation.attack_type}**. The dynamic risk score is **${risk.risk_score}** (${risk.severity_label}).`;
                break;

            case 'unknown':

            default:
                reply = await generateChatReply(message, context);
                break;
        }

        if (conversation) {
            conversation.messages.push({
                role: 'assistant',
                content: reply,
                intentData: classification,
                actionData
            });
            await conversation.save();
        }

        res.json({
            reply,
            intentData: classification,
            actionData
        });

    } catch (error) {
        console.error("EXACT ERROR STACK:");
        console.error(error.stack);
        logger.error(`Chat endpoint error: ${error.message}`);
        res.status(200).json({
            reply: `AI connection error: ${error.message}`,
            intentData: { intent: 'error', entities: {} },
            actionData: null
        });
    }
});

router.get(['/history', '/history/:sessionId'], async (req, res, next) => {
    try {
        const sessionId = req.params.sessionId || 'default-session';
        if (mongoose.connection.readyState !== 1) {
            return res.json({ messages: [] });
        }
        const conversation = await Conversation.findOne({ sessionId });
        res.json({ messages: conversation ? conversation.messages : [] });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
