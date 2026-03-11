import { PieChart, Pie, Cell, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';

const SeverityChart = ({ distribution }) => {
    // Check if any severity has a count > 0
    const hasData = distribution && Object.values(distribution).some(v => v > 0);

    const severityData = hasData ? [
        { name: 'Critical', value: distribution.critical || 0, color: 'var(--accent-red)' },
        { name: 'High', value: distribution.high || 0, color: 'var(--accent-orange)' },
        { name: 'Medium', value: distribution.medium || 0, color: 'var(--accent-yellow)' },
        { name: 'Low', value: distribution.low || 0, color: 'var(--accent-green)' },
    ].filter(item => item.value > 0) : []; // Only show segments with data

    // Reconstruct the legend based on all possible colors to keep the legend consistent
    const legendData = [
        { name: 'Critical', color: 'var(--accent-red)' },
        { name: 'High', color: 'var(--accent-orange)' },
        { name: 'Medium', color: 'var(--accent-yellow)' },
        { name: 'Low', color: 'var(--accent-green)' },
    ];

    return (
        <div className="card flex-col" style={{ display: 'flex', height: '100%', minHeight: '300px' }}>
            <h3 className="text-base font-semibold text-secondary" style={{ margin: '0 0 1.25rem 0' }}>Severity Distribution</h3>

            <div className="flex-1 flex flex-col relative">
                {hasData ? (
                    <>
                        <div style={{ flex: 1, minHeight: '200px' }}>
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={severityData}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={60}
                                        outerRadius={80}
                                        paddingAngle={5}
                                        dataKey="value"
                                        stroke="none"
                                    >
                                        {severityData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <RechartsTooltip
                                        contentStyle={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text-primary)', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                                        itemStyle={{ color: 'var(--text-primary)', fontWeight: 600 }}
                                    />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>

                        {/* Custom Legend */}
                        <div className="flex justify-center flex-wrap gap-4 mt-4">
                            {legendData.map(item => (
                                <div key={item.name} className="flex items-center gap-2 text-xs text-secondary font-medium">
                                    <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: item.color }}></div>
                                    {item.name}
                                </div>
                            ))}
                        </div>
                    </>
                ) : (
                    <div className="flex items-center justify-center h-full text-secondary text-sm" style={{ minHeight: '200px' }}>
                        No active threat data available.
                    </div>
                )}
            </div>
        </div>
    );
};

export default SeverityChart;
