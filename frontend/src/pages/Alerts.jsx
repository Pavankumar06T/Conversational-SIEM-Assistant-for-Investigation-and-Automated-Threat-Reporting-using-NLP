import { useState, useEffect } from 'react';
import axios from 'axios';
import { ShieldAlert, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';

const Alerts = () => {
    const [alerts, setAlerts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const itemsPerPage = 8;
    const [mode, setMode] = useState(null);

    const fetchAlerts = async () => {
        setLoading(true);
        try {
            // Reusing the live-stats endpoint to grab global state/mode status for the Topbar
            const statsRes = await axios.get('http://localhost:5000/api/dashboard/live-stats');
            setMode(statsRes.data.mode);

            // Fetch the actual alerts array
            const alertsRes = await axios.get('http://localhost:5000/api/alerts');
            setAlerts(alertsRes.data.alerts || []);
        } catch (error) {
            console.error("Failed to load alerts", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAlerts();
    }, []);

    const getLevelColor = (level) => {
        if (level >= 12) return 'var(--accent-red)';
        if (level >= 8) return 'var(--accent-orange)';
        if (level >= 4) return 'var(--accent-yellow)';
        return 'var(--accent-green)';
    };

    const getLevelLabel = (level) => {
        if (level >= 12) return 'Critical';
        if (level >= 8) return 'High';
        if (level >= 4) return 'Medium';
        return 'Low';
    };

    const totalPages = Math.max(1, Math.ceil(alerts.length / itemsPerPage));
    const paginatedAlerts = alerts.slice((page - 1) * itemsPerPage, page * itemsPerPage);

    return (
        <div style={{ display: 'flex', height: '100vh', width: '100vw', backgroundColor: 'var(--bg-base)', overflow: 'hidden' }}>
            <Sidebar />

            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                <Topbar mode={mode} systemStatus={mode ? 'Online' : 'Offline'} />

                <main style={{ flex: 1, padding: '2rem', overflowY: 'auto' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
                        <div>
                            <h2 className="text-2xl font-bold flex items-center gap-2" style={{ color: 'var(--text-primary)' }}>
                                <ShieldAlert size={24} color="var(--accent-red)" /> Security Alerts
                            </h2>
                            <p className="text-sm text-secondary mt-1">Real-time threat detection logs and events.</p>
                        </div>
                        <button className="btn btn-secondary flex items-center gap-2" onClick={fetchAlerts} disabled={loading}>
                            <RefreshCw size={16} className={loading ? "animate-spin" : ""} /> Refresh Data
                        </button>
                    </div>

                    <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.875rem' }}>
                                <thead>
                                    <tr style={{ borderBottom: '1px solid var(--border)', backgroundColor: 'var(--bg-card-hover)', color: 'var(--text-secondary)' }}>
                                        <th style={{ padding: '1rem', fontWeight: '600' }}>Timestamp</th>
                                        <th style={{ padding: '1rem', fontWeight: '600' }}>Rule ID</th>
                                        <th style={{ padding: '1rem', fontWeight: '600' }}>Severity</th>
                                        <th style={{ padding: '1rem', fontWeight: '600' }}>Agent</th>
                                        <th style={{ padding: '1rem', fontWeight: '600' }}>Description</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loading ? (
                                        Array.from({ length: 5 }).map((_, i) => (
                                            <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}>
                                                <td colSpan="5" style={{ padding: '1rem' }}>
                                                    <div style={{ height: '20px', backgroundColor: 'var(--bg-card-hover)', borderRadius: '4px', animation: 'pulse 1.5s infinite' }}></div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : paginatedAlerts.length > 0 ? (
                                        paginatedAlerts.map((alert, i) => (
                                            <tr key={alert.id || i} style={{ borderBottom: '1px solid var(--border)', transition: 'background-color 0.2s' }} onMouseOver={e => e.currentTarget.style.backgroundColor = 'var(--bg-card-hover)'} onMouseOut={e => e.currentTarget.style.backgroundColor = 'transparent'}>
                                                <td style={{ padding: '1rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                                                    {new Date(alert.timestamp).toLocaleString()}
                                                </td>
                                                <td style={{ padding: '1rem', color: 'var(--accent-blue)', fontWeight: '500' }}>
                                                    #{alert.rule?.id || alert.id}
                                                </td>
                                                <td style={{ padding: '1rem' }}>
                                                    <span style={{
                                                        padding: '0.25rem 0.625rem',
                                                        borderRadius: '9999px',
                                                        backgroundColor: `color-mix(in srgb, ${getLevelColor(alert.rule?.level || 0)} 15%, transparent)`,
                                                        color: getLevelColor(alert.rule?.level || 0),
                                                        fontWeight: '600',
                                                        fontSize: '0.75rem',
                                                        display: 'inline-flex',
                                                        alignItems: 'center',
                                                        gap: '0.375rem'
                                                    }}>
                                                        <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: getLevelColor(alert.rule?.level || 0) }}></span>
                                                        {getLevelLabel(alert.rule?.level || 0)} (L{alert.rule?.level || 0})
                                                    </span>
                                                </td>
                                                <td style={{ padding: '1rem', color: 'var(--text-primary)', fontWeight: '500' }}>
                                                    {alert.agent?.name || 'Unknown Node'}
                                                </td>
                                                <td style={{ padding: '1rem', color: 'var(--text-secondary)', maxWidth: '400px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={alert.rule?.description}>
                                                    {alert.rule?.description || 'No description available'}
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="5" style={{ padding: '4rem 1rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                                                <ShieldAlert size={48} style={{ opacity: 0.2, margin: '0 auto 1rem auto' }} />
                                                <p>No active alerts detected in the current timeframe.</p>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination Controls */}
                        {!loading && alerts.length > 0 && (
                            <div style={{ padding: '1rem', borderTop: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: 'var(--bg-base)' }}>
                                <div className="text-sm text-secondary">
                                    Showing {(page - 1) * itemsPerPage + 1} to {Math.min(page * itemsPerPage, alerts.length)} of {alerts.length} alerts
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        className="icon-btn"
                                        onClick={() => setPage(p => Math.max(1, p - 1))}
                                        disabled={page === 1}
                                        style={{ opacity: page === 1 ? 0.5 : 1, cursor: page === 1 ? 'not-allowed' : 'pointer' }}
                                    >
                                        <ChevronLeft size={18} />
                                    </button>
                                    <div style={{ display: 'flex', alignItems: 'center', padding: '0 0.5rem', fontSize: '0.875rem', fontWeight: '500' }}>
                                        Page {page} of {totalPages}
                                    </div>
                                    <button
                                        className="icon-btn"
                                        onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                        disabled={page === totalPages}
                                        style={{ opacity: page === totalPages ? 0.5 : 1, cursor: page === totalPages ? 'not-allowed' : 'pointer' }}
                                    >
                                        <ChevronRight size={18} />
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </main>
            </div>
        </div>
    );
};

export default Alerts;
