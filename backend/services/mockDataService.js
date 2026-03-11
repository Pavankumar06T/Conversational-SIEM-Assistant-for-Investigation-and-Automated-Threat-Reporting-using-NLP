const getMockDashboardStats = () => {
    // Generate some realistic randomized variations
    const active_threats = Math.floor(Math.random() * 15) + 5; // 5 to 19 threats
    const nodes_secured = Math.floor(Math.random() * 3) + 12; // 12 to 14 nodes

    // Distribute active threats among severities, roughly weighted
    let remaining = active_threats;
    const critical = Math.max(0, Math.floor(Math.random() * Math.min(3, remaining)));
    remaining -= critical;
    const high = Math.max(0, Math.floor(Math.random() * Math.min(5, remaining)));
    remaining -= high;
    const medium = Math.floor(remaining * 0.6);
    const low = remaining - medium;

    // Generate recent trend (last 6 hours)
    const threat_trend = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getTime() - i * 60 * 60 * 1000);
        const hour = d.getHours().toString().padStart(2, '0') + ":00";
        // Trend should hover around a realistic number
        const count = Math.floor(Math.random() * 20) + 2;
        threat_trend.push({ hour, count });
    }

    return {
        mode: "mock",
        system_status: "Simulation Mode",
        active_threats,
        nodes_secured,
        severity_distribution: {
            critical,
            high,
            medium,
            low
        },
        threat_trend
    };
};
const getMockAlerts = () => {
    // Return a stable array of rich mock alerts for the table
    return [
        { id: '100092', rule: { description: 'Suspicious login failed', level: 9, id: '5716' }, agent: { name: 'WinServer-DC01' }, timestamp: new Date(Date.now() - 2 * 60000).toISOString() },
        { id: '100091', rule: { description: 'Multiple authentication failures', level: 10, id: '5720' }, agent: { name: 'Ubuntu-Web01' }, timestamp: new Date(Date.now() - 15 * 60000).toISOString() },
        { id: '100090', rule: { description: 'Privilege escalation attempt', level: 12, id: '31102' }, agent: { name: 'Win10-Endpoint2' }, timestamp: new Date(Date.now() - 60 * 60000).toISOString() },
        { id: '100089', rule: { description: 'File integrity checksum changed', level: 7, id: '550' }, agent: { name: 'CentOS-DB02' }, timestamp: new Date(Date.now() - 180 * 60000).toISOString() },
        { id: '100088', rule: { description: 'Unusual network port open', level: 8, id: '4301' }, agent: { name: 'Ubuntu-Web01' }, timestamp: new Date(Date.now() - 240 * 60000).toISOString() },
        { id: '100087', rule: { description: 'Successful sudo to ROOT executed', level: 3, id: '5402' }, agent: { name: 'CentOS-DB02' }, timestamp: new Date(Date.now() - 300 * 60000).toISOString() },
        { id: '100086', rule: { description: 'Windows Audit Log Cleared', level: 13, id: '60100' }, agent: { name: 'WinServer-DC01' }, timestamp: new Date(Date.now() - 400 * 60000).toISOString() },
    ];
};

module.exports = { getMockDashboardStats, getMockAlerts };
