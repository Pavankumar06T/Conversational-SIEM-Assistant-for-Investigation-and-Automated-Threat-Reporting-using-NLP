const AlertTable = () => {
    // Generate a few realistic mock alerts for visual representation
    const recentAlerts = [
        { id: '100092', rule: 'Suspicious login failed', level: 9, agent: 'WinServer-DC01', time: '2 mins ago' },
        { id: '100091', rule: 'Multiple authentication failures', level: 10, agent: 'Ubuntu-Web01', time: '15 mins ago' },
        { id: '100090', rule: 'Privilege escalation attempt', level: 12, agent: 'Win10-Endpoint2', time: '1 hour ago' },
        { id: '100089', rule: 'File integrity checksum changed', level: 7, agent: 'CentOS-DB02', time: '3 hours ago' },
        { id: '100088', rule: 'Unusual network port open', level: 8, agent: 'Ubuntu-Web01', time: '4 hours ago' }
    ];

    const getLevelColor = (level) => {
        if (level >= 12) return 'var(--accent-red)';
        if (level >= 8) return 'var(--accent-orange)';
        if (level >= 4) return 'var(--accent-yellow)';
        return 'var(--accent-green)';
    };

    return (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="flex justify-between items-center w-full">
                <h3 className="text-base font-semibold text-primary m-0">Recent Alerts</h3>
                <button className="text-xs text-secondary hover:text-primary transition-colors" style={{ background: 'none', border: 'none', cursor: 'pointer' }}>View All</button>
            </div>

            <div className="table-container">
                <table className="modern-table">
                    <thead>
                        <tr>
                            <th>Alert ID</th>
                            <th>Rule Description</th>
                            <th>Level</th>
                            <th>Agent</th>
                            <th>Time</th>
                        </tr>
                    </thead>
                    <tbody>
                        {recentAlerts.map(alert => (
                            <tr key={alert.id}>
                                <td style={{ color: 'var(--accent-blue)', fontWeight: '600' }}>#{alert.id}</td>
                                <td style={{ color: 'var(--text-primary)', fontWeight: '500' }}>{alert.rule}</td>
                                <td>
                                    <span className="badge" style={{
                                        backgroundColor: `color-mix(in srgb, ${getLevelColor(alert.level)} 10%, transparent)`,
                                        color: getLevelColor(alert.level),
                                        border: `1px solid color-mix(in srgb, ${getLevelColor(alert.level)} 20%, transparent)`
                                    }}>
                                        Lvl {alert.level}
                                    </span>
                                </td>
                                <td style={{ color: 'var(--text-secondary)' }}>{alert.agent}</td>
                                <td style={{ color: 'var(--text-muted)' }}>{alert.time}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AlertTable;
