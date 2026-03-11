const express = require('express');
const router = express.Router();
const { generateInvestigationReport } = require('../services/reportService');
const { generateChatReply } = require('../services/geminiService');
const { getLiveAlerts } = require('../services/wazuhService');
const logger = require('../middleware/logger');

// POST /api/report — Deep Investigation: AI-powered analysis for a specific alert
router.post('/', async (req, res) => {
    try {
        const { targetId } = req.body;
        if (!targetId) {
            return res.status(400).json({ success: false, message: 'targetId is required' });
        }

        // Fetch alerts and find the target
        const alerts = await getLiveAlerts();
        const targetAlert = alerts.find(a => String(a.id) === String(targetId));

        const alertContext = targetAlert
            ? `Alert ID: ${targetAlert.id}\nRule: ${targetAlert.rule?.description || 'N/A'} (Level ${targetAlert.rule?.level || 'N/A'})\nAgent: ${targetAlert.agent?.name || 'N/A'}\nTimestamp: ${targetAlert.timestamp || 'N/A'}\nSource IP: ${targetAlert.data?.srcip || 'N/A'}`
            : `Alert ID: ${targetId} (details not found in current telemetry)`;

        const prompt = `You are an expert SOC Analyst performing a deep investigation on a SIEM alert.
Analyze the following alert and produce a comprehensive incident report in Markdown format.

${alertContext}

Include the following sections:
# AI Incident Report

## Executive Summary
Brief summary of the incident.

## Threat Analysis
- Attack vector and technique (map to MITRE ATT&CK if applicable)
- Severity assessment
- Indicators of Compromise (IOCs)

## Affected Assets
- List affected systems/nodes and potential blast radius

## Timeline Reconstruction
- Reconstruct likely sequence of events leading to this alert

## Risk Assessment
- Dynamic risk score (out of 100) with justification
- Business impact analysis

## Recommended Actions
- Immediate containment steps
- Long-term remediation
- Monitoring recommendations`;

        const report = await generateChatReply(prompt);

        res.json({ success: true, report });

    } catch (error) {
        logger.error(`Deep Investigation Error: ${error.message}\nStack: ${error.stack}`);
        res.status(500).json({
            success: false,
            message: "Failed to generate AI investigation report. Check backend logs.",
            report: "Error: Could not generate AI context report. Ensure Gemini API key is active."
        });
    }
});

// GET /api/report/export — Export PDF report
router.get('/export', async (req, res, next) => {
    try {
        await generateInvestigationReport(res);
    } catch (error) {
        logger.error(`Error generating investigation report: ${error.message}\nStack: ${error.stack}`);

        if (!res.headersSent) {
            res.status(502).json({
                success: false,
                message: "Failed to generate AI report due to an AI model connection issue. Please check backend logs."
            });
        }
    }
});

module.exports = router;
