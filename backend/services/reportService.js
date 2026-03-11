const PDFDocument = require('pdfkit');
const { generateChatReply } = require('./geminiService');
const logger = require('../middleware/logger');

const generateInvestigationReport = async (res) => {
    // Generate Executive Summary with Gemini
    const summaryPrompt = "Generate a brief 3-sentence executive summary for a SOC investigation report where a possible brute force attack was detected but mitigated.";
    const executiveSummary = await generateChatReply(summaryPrompt);

    const doc = new PDFDocument({ margin: 50 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=SOC_Investigation_Report.pdf');

    doc.pipe(res);

    // Report Header
    doc.fillColor('#444444')
        .fontSize(20)
        .text('SOC Investigation Report', { align: 'center' })
        .fontSize(10)
        .text(`Generated on: ${new Date().toUTCString()}`, { align: 'center' })
        .moveDown();

    doc.fillColor('#333333').fontSize(14).text('Executive Summary', { underline: true }).moveDown(0.5);
    doc.fillColor('#000000').fontSize(11).text(executiveSummary).moveDown(2);

    doc.fillColor('#333333').fontSize(14).text('Threat Overview', { underline: true }).moveDown(0.5);
    doc.text('Attack Type: Possible Brute Force\nAffected Nodes: node-1\nIndicators: Repeated failed logins from 192.168.1.100').moveDown(2);

    doc.fillColor('#333333').fontSize(14).text('Risk Assessment', { underline: true }).moveDown(0.5);
    doc.text('Dynamic Risk Score: 68/100 (High)\nConfidence: 80%').moveDown(2);

    doc.fillColor('#333333').fontSize(14).text('Recommended Actions', { underline: true }).moveDown(0.5);
    doc.text('1. Block IP 192.168.1.100 at the firewall router.\n2. Reset user credentials for affected accounts.\n3. Audit authentication logs for further attempts.').moveDown(2);

    doc.end();

    logger.info("Generated PDF SOC Report");
};

module.exports = { generateInvestigationReport };
