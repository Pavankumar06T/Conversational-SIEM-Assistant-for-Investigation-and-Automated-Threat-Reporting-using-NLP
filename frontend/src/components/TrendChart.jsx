import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';

const TrendChart = ({ data }) => {
    const hasData = data && data.length > 0;

    return (
        <div className="card flex-col" style={{ display: 'flex', height: '100%', minHeight: '300px' }}>
            <h3 className="text-base font-semibold text-secondary" style={{ margin: '0 0 1.25rem 0' }}>Threat Trends (24h)</h3>

            <div style={{ flex: 1, position: 'relative' }}>
                {hasData ? (
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                            <defs>
                                <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="var(--accent-blue)" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="var(--accent-blue)" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                            <XAxis
                                dataKey="hour"
                                stroke="var(--text-secondary)"
                                tick={{ fontSize: 12, fill: 'var(--text-secondary)' }}
                                axisLine={false}
                                tickLine={false}
                                dy={10}
                            />
                            <YAxis
                                stroke="var(--text-secondary)"
                                tick={{ fontSize: 12, fill: 'var(--text-secondary)' }}
                                axisLine={false}
                                tickLine={false}
                            />
                            <RechartsTooltip
                                contentStyle={{ backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px', color: 'var(--text-primary)', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                                itemStyle={{ color: 'var(--accent-blue)', fontWeight: 600 }}
                            />
                            <Area
                                type="monotone"
                                dataKey="count"
                                name="Active Threats"
                                stroke="var(--accent-blue)"
                                strokeWidth={3}
                                fillOpacity={1}
                                fill="url(#colorCount)"
                                activeDot={{ r: 6, stroke: 'var(--accent-blue)', strokeWidth: 2, fill: 'var(--bg-card)' }}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                ) : (
                    <div className="flex items-center justify-center h-full text-secondary text-sm">
                        No threat data available for the selected timeframe.
                    </div>
                )}
            </div>
        </div>
    );
};

export default TrendChart;
