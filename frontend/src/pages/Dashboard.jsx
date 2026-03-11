import { useState, useEffect } from 'react';
import axios from 'axios';
import { Activity, AlertTriangle, CheckCircle, ShieldAlert } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import StatCard from '../components/StatCard';
import TrendChart from '../components/TrendChart';
import SeverityChart from '../components/SeverityChart';
import AlertTable from '../components/AlertTable';
import ChatPanel from '../components/ChatPanel';

const Dashboard = () => {
    const [stats, setStats] = useState({
        mode: null,
        system_status: "Connecting...",
        active_threats: "-",
        nodes_secured: "-",
        threat_trend: [],
        severity_distribution: { critical: 0, high: 0, medium: 0, low: 0 }
    });

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const res = await axios.get('http://localhost:5000/api/dashboard/live-stats', { timeout: 15000 });
                setStats(res.data);
            } catch (error) {
                setStats({
                    mode: null,
                    system_status: "Offline",
                    active_threats: "ERR",
                    nodes_secured: "ERR",
                    threat_trend: [],
                    severity_distribution: { critical: 0, high: 0, medium: 0, low: 0 }
                });
            }
        };
        fetchStats();
        const interval = setInterval(fetchStats, 30000);
        return () => clearInterval(interval);
    }, []);

    const getStatusColor = () => {
        if (stats.system_status === "Online") return "var(--accent-green)";
        if (stats.system_status === "Connecting..." || stats.system_status === "Simulation Mode") return "var(--accent-yellow)";
        return "var(--accent-red)";
    };

    // Calculate dynamic risk score based on active metrics (for the 4th card)
    const activeThreatsNum = parseInt(stats.active_threats) || 0;
    const criticalNum = stats.severity_distribution?.critical || 0;
    const dynamicRiskScore = Math.min(100, (activeThreatsNum * 2) + (criticalNum * 10));
    const riskLevel = dynamicRiskScore > 70 ? 'High' : dynamicRiskScore > 30 ? 'Medium' : 'Low';
    const riskColor = riskLevel === 'High' ? 'var(--accent-red)' : riskLevel === 'Medium' ? 'var(--accent-orange)' : 'var(--accent-green)';

    return (
        <div style={{ display: 'flex', height: '100vh', width: '100vw', backgroundColor: 'var(--bg-base)', overflow: 'hidden' }}>
            <Sidebar />

            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                <Topbar mode={stats.mode} systemStatus={stats.system_status} />

                <main style={{ flex: 1, padding: '2rem', overflowY: 'auto' }}>
                    {/* Top Stats Row */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem', marginBottom: '1.5rem' }}>
                        <StatCard
                            title="Active Threats"
                            value={stats.active_threats}
                            icon={AlertTriangle}
                            colorClass="rgba(239, 68, 68, 0.1)"
                            highlightColor="var(--accent-red)"
                        />
                        <StatCard
                            title="Nodes Secured"
                            value={stats.nodes_secured}
                            icon={CheckCircle}
                            colorClass="rgba(34, 197, 94, 0.1)"
                            highlightColor="var(--accent-green)"
                        />
                        <StatCard
                            title="Calculated Risk"
                            value={`${dynamicRiskScore} / 100`}
                            icon={ShieldAlert}
                            colorClass={`color-mix(in srgb, ${riskColor} 10%, transparent)`}
                            highlightColor={riskColor}
                        />
                        <StatCard
                            title="System Status"
                            value={stats.system_status}
                            icon={Activity}
                            colorClass="rgba(148, 163, 184, 0.1)"
                            highlightColor={getStatusColor()}
                        />
                    </div>

                    {/* Middle Charts Row */}
                    <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1.5rem', marginBottom: '1.5rem' }}>
                        <TrendChart data={stats.threat_trend} />
                        <SeverityChart distribution={stats.severity_distribution} />
                    </div>

                    {/* Bottom Table Row */}
                    <AlertTable />
                </main>
            </div>

            <ChatPanel />
        </div>
    );
};

export default Dashboard;
