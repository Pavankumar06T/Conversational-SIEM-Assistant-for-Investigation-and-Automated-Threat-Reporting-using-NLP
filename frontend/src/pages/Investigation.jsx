import { useState, useEffect } from 'react';
import axios from 'axios';
import { Target, Search, BrainCircuit, AlertTriangle, CheckCircle, FileText } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';

const Investigation = () => {
    const [alerts, setAlerts] = useState([]);
    const [selectedAlertId, setSelectedAlertId] = useState('');
    const [loadingAlerts, setLoadingAlerts] = useState(true);

    const [investigating, setInvestigating] = useState(false);
    const [report, setReport] = useState(null);
    const [mode, setMode] = useState(null);

    useEffect(() => {
        const fetchAlerts = async () => {
            try {
                const statsRes = await axios.get('http://localhost:5000/api/dashboard/live-stats');
                setMode(statsRes.data.mode);

                const alertsRes = await axios.get('http://localhost:5000/api/alerts');
                // Filter to only show high/critical alerts (level 8+) for investigation
                const highSeverityAlerts = (alertsRes.data.alerts || []).filter(a => a.rule && a.rule.level >= 8);
                setAlerts(highSeverityAlerts);
                if (highSeverityAlerts.length > 0) {
                    setSelectedAlertId(highSeverityAlerts[0].id);
                }
            } catch (error) {
                console.error("Failed to load alerts for investigation", error);
            } finally {
                setLoadingAlerts(false);
            }
        };
        fetchAlerts();
    }, []);

    const runInvestigation = async () => {
        if (!selectedAlertId) return;
        setInvestigating(true);
        setReport(null);

        try {
            // Calling the existing report endpoint which uses Gemini to analyze the alert ID
            const res = await axios.post('http://localhost:5000/api/report', { targetId: selectedAlertId });
            setReport(res.data.report || "The AI model returned an empty analysis block.");
        } catch (error) {
            setReport("Error: Could not generate AI context report for this artifact. Ensure Gemini API key is active.");
        } finally {
            setInvestigating(false);
        }
    };

    // Parse the markdown string from Gemini into a slightly more structured UI block
    const renderMarkdownReport = (text) => {
        if (!text) return null;

        return text.split('\n').map((line, i) => {
            if (line.startsWith('## ')) {
                return <h3 key={i} className="text-lg font-bold text-primary mt-6 mb-2" style={{ borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>{line.replace('## ', '')}</h3>;
            } else if (line.startsWith('# ')) {
                return <h2 key={i} className="text-xl font-bold text-primary mt-4 mb-4">{line.replace('# ', '')}</h2>;
            } else if (line.startsWith('* **') || line.startsWith('- **')) {
                // Formatting bullet points with bold headers
                const parts = line.replace(/^\* \*\*|^\- \*\*/, '').split('**');
                return (
                    <div key={i} className="flex gap-2 mt-2 mb-2 ml-4">
                        <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--accent-blue)', marginTop: '8px', minWidth: '6px' }}></div>
                        <p className="text-sm text-secondary m-0">
                            <span className="font-semibold text-primary">{parts[0]}</span>{parts.slice(1).join('**')}
                        </p>
                    </div>
                );
            } else if (line.startsWith('* ') || line.startsWith('- ')) {
                return (
                    <div key={i} className="flex gap-2 mt-1 mb-1 ml-4 items-center">
                        <div style={{ width: '4px', height: '4px', borderRadius: '50%', backgroundColor: 'var(--text-muted)', minWidth: '4px' }}></div>
                        <p className="text-sm text-secondary m-0">{line.replace(/^\* |^\- /, '')}</p>
                    </div>
                );
            } else if (line.trim() === '') {
                return <div key={i} style={{ height: '0.5rem' }}></div>;
            } else {
                return <p key={i} className="text-sm text-secondary mb-2" style={{ lineHeight: '1.6' }}>{line.replace(/\*\*/g, '')}</p>;
            }
        });
    };

    return (
        <div style={{ display: 'flex', height: '100vh', width: '100vw', backgroundColor: 'var(--bg-base)', overflow: 'hidden' }}>
            <Sidebar />

            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                <Topbar mode={mode} systemStatus={mode ? 'Online' : 'Offline'} />

                <main style={{ flex: 1, padding: '2rem', overflowY: 'auto' }}>
                    <div style={{ marginBottom: '2rem' }}>
                        <h2 className="text-2xl font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                            <Target size={24} color="var(--accent-orange)" /> Automated Investigation
                        </h2>
                        <p className="text-sm text-secondary mt-1">Select a high-priority threat vector to run full Gemini-powered contextual analysis.</p>
                    </div>

                    {/* Controls Card */}
                    <div className="card mb-6" style={{ padding: '1.5rem 2rem' }}>
                        <div className="flex items-end gap-4">
                            <div className="flex-1">
                                <label className="text-sm font-medium text-secondary mb-2 block">Target Alert (Level 8+)</label>
                                <select
                                    value={selectedAlertId}
                                    onChange={(e) => setSelectedAlertId(e.target.value)}
                                    disabled={loadingAlerts || investigating || alerts.length === 0}
                                    style={{
                                        width: '100%',
                                        padding: '0.875rem 1rem',
                                        borderRadius: '0.5rem',
                                        border: '1px solid var(--border)',
                                        backgroundColor: 'var(--bg-base)',
                                        color: 'var(--text-primary)',
                                        outline: 'none',
                                        appearance: 'none',
                                        cursor: alerts.length === 0 ? 'not-allowed' : 'pointer'
                                    }}
                                >
                                    {loadingAlerts ? (
                                        <option>Loading alerts...</option>
                                    ) : alerts.length === 0 ? (
                                        <option>No high-severity alerts detected</option>
                                    ) : (
                                        alerts.map(a => (
                                            <option key={a.id} value={a.id}>
                                                #{a.id} - {a.rule?.description || 'Unknown'} (L{a.rule?.level}) - {a.agent?.name}
                                            </option>
                                        ))
                                    )}
                                </select>
                            </div>
                            <button
                                className="btn btn-primary flex items-center gap-2"
                                style={{ padding: '0.875rem 2rem', fontSize: '1rem' }}
                                onClick={runInvestigation}
                                disabled={investigating || alerts.length === 0}
                            >
                                {investigating ? (
                                    <><div className="pulsing-dot connecting"></div> Analyzing Context...</>
                                ) : (
                                    <><BrainCircuit size={18} /> Deep Investigate</>
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Report Output Area */}
                    {investigating ? (
                        <div className="card flex items-center justify-center flex-col gap-4" style={{ minHeight: '400px', backgroundColor: 'var(--bg-card)', borderStyle: 'dashed' }}>
                            <div style={{ position: 'relative' }}>
                                <Search size={48} color="var(--border-light)" />
                                <div style={{ position: 'absolute', top: '-5px', right: '-5px', width: '20px', height: '20px', borderTop: '2px solid var(--accent-blue)', borderRight: '2px solid var(--accent-blue)', borderRadius: '50%', animation: 'spin 1s linear infinite' }}></div>
                            </div>
                            <div className="text-center">
                                <h3 className="text-lg font-bold text-primary">Cross-Referencing Telemetry</h3>
                                <p className="text-sm text-secondary mt-1 max-w-sm">The AI Copilot is currently parsing logs, querying MITRE ATT&CK mapping, and generating a SOC incident report...</p>
                            </div>
                            <style>{`@keyframes spin { 100% { transform: rotate(360deg); } }`}</style>
                        </div>
                    ) : report ? (
                        <div className="card animate-fade-in" style={{ padding: '2rem' }}>
                            <div className="flex items-center justify-between mb-6 pb-4" style={{ borderBottom: '1px solid var(--border)' }}>
                                <div className="flex items-center gap-3">
                                    <div style={{ width: '40px', height: '40px', borderRadius: '10px', backgroundColor: 'rgba(56, 189, 248, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <FileText size={20} color="var(--accent-blue)" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-primary">AI Incident Report</h3>
                                        <p className="text-xs text-secondary mt-0.5">Target Artifact: #{selectedAlertId}</p>
                                    </div>
                                </div>
                                <div className="badge badge-mock">
                                    <CheckCircle size={14} /> Analysis Complete
                                </div>
                            </div>

                            <div className="article-content pr-4" style={{ color: 'var(--text-secondary)' }}>
                                {renderMarkdownReport(report)}
                            </div>
                        </div>
                    ) : (
                        <div className="card flex items-center justify-center flex-col gap-4" style={{ minHeight: '400px', backgroundColor: 'transparent', border: '1px dashed var(--border)' }}>
                            <div style={{ width: '64px', height: '64px', borderRadius: '16px', backgroundColor: 'var(--bg-card)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <BrainCircuit size={32} color="var(--border-light)" />
                            </div>
                            <p className="text-secondary text-sm">Select an artifact and run investigation to generate an AI summary.</p>
                        </div>
                    )}

                </main>
            </div>
        </div>
    );
};

export default Investigation;
