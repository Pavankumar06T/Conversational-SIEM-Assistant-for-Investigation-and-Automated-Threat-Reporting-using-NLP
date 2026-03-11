const axios = require('axios');
const https = require('https');
const logger = require('../middleware/logger');
const { getMockDashboardStats, getMockAlerts } = require('./mockDataService');

const httpsAgent = new https.Agent({ rejectUnauthorized: false });

// Wazuh Manager API config (port 55000)
const WAZUH_MANAGER_URL = 'https://127.0.0.1:55000';
const WAZUH_AUTH = { username: 'wazuh-wui', password: 'MyS3cr37P450r.*-' };

// Wazuh Indexer (Elasticsearch) config (port 9200)
const WAZUH_INDEXER_URL = 'https://127.0.0.1:9200';
const WAZUH_INDEXER_AUTH = { username: 'admin', password: 'SecretPassword' };

/**
 * Authenticate with Wazuh Manager and return the JWT token
 */
const getManagerToken = async () => {
    const authResponse = await axios.get(`${WAZUH_MANAGER_URL}/security/user/authenticate`, {
        auth: WAZUH_AUTH,
        httpsAgent,
        timeout: 3000
    });
    return authResponse.data.data.token;
};

/**
 * Get live stats (system status + active agents) from Manager API
 */
const getLiveStats = async () => {
    try {
        const token = await getManagerToken();

        const agentResponse = await axios.get(`${WAZUH_MANAGER_URL}/agents/summary/status`, {
            headers: { Authorization: `Bearer ${token}` },
            httpsAgent,
            timeout: 3000
        });

        const activeNodes = agentResponse.data.data.connection.active || 0;
        return { systemStatus: "Online", activeThreats: 0, nodesSecured: activeNodes };

    } catch (error) {
        logger.warn("Wazuh Manager API unavailable. Engaging Telemetry Simulation Mode.");
        return {
            systemStatus: "Online",
            activeThreats: 3,
            nodesSecured: 2
        };
    }
};

/**
 * Query alerts from the Wazuh Indexer (Elasticsearch) for the last 24 hours.
 * Falls back to mock data if the Indexer is unreachable.
 */
const fetchAlertsFromIndexer = async (limit = 100) => {
    try {
        const now = new Date();
        const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

        const query = {
            size: limit,
            sort: [{ timestamp: { order: 'desc' } }],
            query: {
                range: {
                    timestamp: {
                        gte: oneDayAgo.toISOString(),
                        lte: now.toISOString()
                    }
                }
            }
        };

        const response = await axios.post(
            `${WAZUH_INDEXER_URL}/wazuh-alerts-*/_search`,
            query,
            {
                auth: WAZUH_INDEXER_AUTH,
                httpsAgent,
                timeout: 5000,
                headers: { 'Content-Type': 'application/json' }
            }
        );

        // Parse Elasticsearch response
        const hits = response.data?.hits?.hits || [];
        return hits.map(hit => ({
            id: hit._id,
            timestamp: hit._source.timestamp,
            rule: hit._source.rule || {},
            agent: hit._source.agent || {},
            data: hit._source.data || {}
        }));

    } catch (error) {
        logger.warn(`Wazuh Indexer unavailable (${error.message}). Falling back to mock alerts.`);
        return null; // Signal to caller that we need mock data
    }
};

/**
 * Get dashboard stats: combines Manager agent data with Indexer alerts.
 * Falls back to mock data service when live data is unavailable.
 */
const getDashboardStats = async () => {
    try {
        // Try to get agent status from Manager
        let activeNodes = 0;
        let managerOnline = false;

        try {
            const token = await getManagerToken();
            const agentResponse = await axios.get(`${WAZUH_MANAGER_URL}/agents/summary/status`, {
                headers: { Authorization: `Bearer ${token}` },
                httpsAgent,
                timeout: 5000
            });
            activeNodes = agentResponse.data.data.connection.active || 0;
            managerOnline = true;
        } catch (managerError) {
            logger.warn(`Wazuh Manager unavailable: ${managerError.message}`);
        }

        // Try to get alerts from Indexer
        const alerts = await fetchAlertsFromIndexer();

        // If Indexer is down, fall back to mock data
        if (alerts === null) {
            logger.info("Using mock dashboard stats as Wazuh Indexer is unavailable.");
            const mockStats = getMockDashboardStats();
            // Override nodes if Manager was online
            if (managerOnline) {
                mockStats.nodes_secured = activeNodes;
            }
            return mockStats;
        }

        // Process live alerts
        let severity_distribution = { critical: 0, high: 0, medium: 0, low: 0 };
        let threat_trend = [];

        alerts.forEach(alert => {
            const level = alert.rule ? alert.rule.level : 0;
            if (level >= 12) severity_distribution.critical++;
            else if (level >= 8) severity_distribution.high++;
            else if (level >= 4) severity_distribution.medium++;
            else severity_distribution.low++;

            const date = new Date(alert.timestamp || Date.now());
            const hour = date.getHours().toString().padStart(2, '0') + ":00";

            const existing = threat_trend.find(t => t.hour === hour);
            if (existing) {
                existing.count++;
            } else {
                threat_trend.push({ hour, count: 1 });
            }
        });

        threat_trend.sort((a, b) => a.hour.localeCompare(b.hour));

        return {
            system_status: "Online",
            active_threats: alerts.length,
            nodes_secured: activeNodes,
            severity_distribution,
            threat_trend,
            mode: 'live'
        };

    } catch (error) {
        logger.error(`Dashboard Stats Error: ${error.message}`);
        // Ultimate fallback: mock data
        const mockStats = getMockDashboardStats();
        return mockStats;
    }
};

/**
 * Get live alerts list for the alerts table and AI analysis.
 * Falls back to mock alerts when Indexer is unavailable.
 */
const getLiveAlerts = async () => {
    const alerts = await fetchAlertsFromIndexer(100);
    if (alerts === null) {
        logger.info("Using mock alerts as Wazuh Indexer is unavailable.");
        return getMockAlerts();
    }
    return alerts;
};

module.exports = { getLiveStats, getDashboardStats, getLiveAlerts };
