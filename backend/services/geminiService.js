const { GoogleGenerativeAI } = require('@google/generative-ai');
const logger = require('../middleware/logger');

const getModel = () => {
    if (!process.env.GEMINI_API_KEY) {
        logger.error("GEMINI_API_KEY is missing from environment variables.");
        throw new Error("GEMINI_API_KEY is not defined. Please add it to your .env file.");
    }
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    return genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" });
};

/**
 * Helper: call Gemini with automatic retry on 429 / 503 errors.
 * Retries up to 3 times with exponential backoff (2s, 4s, 8s).
 */
const callWithRetry = async (model, prompt, maxRetries = 3) => {
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
        try {
            const result = await model.generateContent(prompt);
            return result.response.text();
        } catch (error) {
            const status = error.status || error.httpStatusCode || 0;
            const isRetryable = status === 429 || status === 503;

            if (isRetryable && attempt < maxRetries) {
                const delay = Math.pow(2, attempt + 1) * 1000; // 2s, 4s, 8s
                logger.warn(`Gemini API rate limited (${status}). Retrying in ${delay / 1000}s... (attempt ${attempt + 1}/${maxRetries})`);
                await new Promise(resolve => setTimeout(resolve, delay));
            } else {
                throw error; // Not retryable or exhausted retries
            }
        }
    }
};

const classifyIntent = async (message) => {
    try {
        const model = getModel();

        const prompt = `
        You are an AI SOC assistant intent classifier. 
        Analyze the following user query and classify it into one of the following intents:
        - virustotal_scan (user wants to check if an IP, domain, or file hash is malicious)
        - fetch_alerts (user wants to see recent alerts or critical events)
        - generate_report (user wants to generate an investigation or SOC report)
        - summarize_threats (user wants a summary of today's or recent threats)
        - threat_correlation (user wants to correlate events or finding lateral movement/brute force)
        - system_status (user wants to check Wazuh or system health/status)
        - unknown (general questions or off-topic)

        Extract entities if present:
        - ip: IP address mentioned
        - time_range: Time range mentioned (e.g., 'last 24 hours', 'today')
        - node: Node or agent mentioned (e.g., 'node-1')
        - alert_type: Type of alert mentioned (e.g., 'critical', 'failed logins')

        Respond ONLY with a valid JSON object matching this structure:
        {
          "intent": "intent_name",
          "entities": {
            "ip": "extracted_ip_or_null",
            "time_range": "extracted_time_or_null",
            "node": "extracted_node_or_null",
            "alert_type": "extracted_alert_type_or_null"
          },
          "confidence": 0.95
        }

        User Query: "${message}"
        `;

        let text = await callWithRetry(model, prompt);

        // Clean markdown backticks if any
        text = text.replace(/\`\`\`json/g, '').replace(/\`\`\`/g, '').trim();

        return JSON.parse(text);

    } catch (error) {
        logger.error(`Gemini Intent Classification Error: ${error.message}`);
        return { intent: 'unknown', entities: {}, confidence: 0 };
    }
};

const generateChatReply = async (message, context = "") => {
    try {
        const model = getModel();
        const prompt = `You are an expert Cybersecurity SOC Analyst. Answer professionally. 
        Context: ${context}
        User Query: ${message}`;
        const text = await callWithRetry(model, prompt);
        return text;
    } catch (error) {
        logger.error(`Gemini API Error: ${error.message}`);
        throw error;
    }
};

module.exports = { classifyIntent, generateChatReply };
