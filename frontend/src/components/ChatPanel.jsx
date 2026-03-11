import { useState, useRef, useEffect, useContext } from 'react';
import axios from 'axios';
import { Terminal, ChevronRight, ChevronLeft } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';

const ChatPanel = () => {
    const [input, setInput] = useState('');
    const [collapsed, setCollapsed] = useState(false);
    const [chatLog, setChatLog] = useState([]);
    const [loading, setLoading] = useState(false);
    const chatEndRef = useRef(null);
    const { user } = useContext(AuthContext);

    // Use a unique session ID per browser load for memory
    const [sessionId] = useState(`session_${Date.now()}`);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [chatLog]);

    const sendMessage = async () => {
        if (!input.trim()) return;
        const newChat = [...chatLog, { user: "Analyst", text: input }];
        setChatLog(newChat);
        setLoading(true);
        setInput('');

        try {
            const token = localStorage.getItem('siem-token');
            const response = await axios.post('http://localhost:5000/api/chat',
                { message: input, sessionId },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setChatLog([...newChat, {
                user: "SIEM AI",
                text: response.data.reply,
                intent: response.data.intentData?.intent,
                action: response.data.actionData
            }]);
        } catch (error) {
            setChatLog([...newChat, { user: "System", text: "Error connecting to backend API." }]);
        }
        setLoading(false);
    };

    return (
        <aside style={{
            width: collapsed ? '72px' : '420px',
            backgroundColor: 'var(--bg-card)',
            borderLeft: '1px solid var(--border)',
            display: 'flex',
            flexDirection: 'column',
            zIndex: 10,
            transition: 'width 0.3s ease'
        }}>
            {collapsed ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '24px 0', height: '100%', cursor: 'pointer' }} onClick={() => setCollapsed(false)}>
                    <Terminal size={28} color="var(--accent-blue)" />
                    <div style={{ marginTop: 'auto', marginBottom: '20px' }} title="Expand Copilot">
                        <ChevronLeft size={24} color="var(--text-secondary)" />
                    </div>
                </div>
            ) : (
                <>
                    <div style={{ padding: '24px 20px', borderBottom: '1px solid var(--border)', background: 'rgba(15, 23, 42, 0.3)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div>
                            <h3 className="flex items-center gap-2 text-lg font-bold m-0 text-primary">
                                <Terminal size={22} color="var(--accent-blue)" /> AI Security Copilot
                            </h3>
                            <p className="text-secondary text-xs m-0 mt-1">Powered by Gemini LLM & Threat Correlation Engine.</p>
                        </div>
                        <button onClick={() => setCollapsed(true)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '4px', borderRadius: '4px' }} title="Collapse Copilot">
                            <ChevronRight size={20} color="var(--text-secondary)" />
                        </button>
                    </div>

                    <div style={{ flex: 1, padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        {chatLog.length === 0 && (
                            <div style={{ textAlign: 'center', color: 'var(--text-secondary)', marginTop: '40px', fontSize: '14px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                <svg width="40" height="40" viewBox="0 0 24 24" fill="var(--accent-blue)" xmlns="http://www.w3.org/2000/svg" style={{ marginBottom: '15px', opacity: 0.8 }}>
                                    <path d="M12 2.5C12 7.5 7.5 12 2.5 12C7.5 12 12 16.5 12 21.5C12 16.5 16.5 12 21.5 12C16.5 12 12 7.5 12 2.5Z" />
                                    <path d="M19 4C19 5.5 17.5 7 16 7C17.5 7 19 8.5 19 10C19 8.5 20.5 7 22 7C20.5 7 19 5.5 19 4Z" />
                                    <circle cx="6.5" cy="17.5" r="1.5" />
                                </svg>
                                <p>How can I assist with your investigation today?</p>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '20px' }}>
                                    <span style={{ fontSize: '12px', padding: '10px', background: 'var(--bg-base)', border: '1px solid var(--border)', borderRadius: '6px', cursor: 'pointer', transition: 'all 0.2s' }}
                                        onClick={() => { setInput("Show critical alerts from last 24 hours"); sendMessage(); }}
                                        onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--accent-blue)'}
                                        onMouseOut={(e) => e.currentTarget.style.borderColor = 'var(--border)'}>
                                        "Show critical alerts..."
                                    </span>
                                    <span style={{ fontSize: '12px', padding: '10px', background: 'var(--bg-base)', border: '1px solid var(--border)', borderRadius: '6px', cursor: 'pointer', transition: 'all 0.2s' }}
                                        onClick={() => { setInput("Correlate recent events for lateral movement"); sendMessage(); }}
                                        onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--accent-blue)'}
                                        onMouseOut={(e) => e.currentTarget.style.borderColor = 'var(--border)'}>
                                        "Correlate recent events..."
                                    </span>
                                    <span style={{ fontSize: '12px', padding: '10px', background: 'var(--bg-base)', border: '1px solid var(--border)', borderRadius: '6px', cursor: 'pointer', transition: 'all 0.2s' }}
                                        onClick={() => { setInput("Is 192.168.1.100 malicious?"); sendMessage(); }}
                                        onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--accent-blue)'}
                                        onMouseOut={(e) => e.currentTarget.style.borderColor = 'var(--border)'}>
                                        "Is 192.168.1.100 malicious?"
                                    </span>
                                </div>
                            </div>
                        )}

                        {chatLog.map((msg, index) => (
                            <div key={index} style={{
                                alignSelf: msg.user === "Analyst" ? 'flex-end' : 'flex-start',
                                maxWidth: '85%',
                                backgroundColor: msg.user === "Analyst" ? 'var(--accent-blue)' : 'var(--bg-card)',
                                color: msg.user === "Analyst" ? 'var(--bg-base)' : 'var(--text-primary)',
                                padding: '14px',
                                borderRadius: '12px',
                                borderTopRightRadius: msg.user === "Analyst" ? '2px' : '12px',
                                borderTopLeftRadius: msg.user !== "Analyst" ? '2px' : '12px',
                                borderBottomRightRadius: '12px',
                                borderBottomLeftRadius: '12px',
                                border: msg.user !== "Analyst" ? '1px solid var(--border)' : 'none',
                                boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                            }}>
                                <strong style={{
                                    fontSize: '11px',
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.5px',
                                    color: msg.user === "Analyst" ? 'var(--bg-base)' : 'var(--text-primary)',
                                    display: 'block',
                                    marginBottom: '8px'
                                }}>
                                    {msg.user} {msg.intent && <span style={{ marginLeft: '6px', padding: '2px 6px', background: 'rgba(56, 189, 248, 0.1)', border: '1px solid rgba(56, 189, 248, 0.2)', color: 'var(--accent-blue)', borderRadius: '4px', fontSize: '9px' }}>{msg.intent}</span>}
                                </strong>

                                <div className="text-sm" style={{ lineHeight: '1.6', whiteSpace: 'pre-wrap', color: msg.user === "Analyst" ? 'rgba(255,255,255,0.9)' : 'var(--text-secondary)' }}>
                                    {msg.text.split('**').map((part, i) => i % 2 === 1 ? <strong key={i} style={{ color: msg.user === "Analyst" ? 'white' : 'var(--text-primary)' }}>{part}</strong> : part)}
                                </div>

                                {msg.action && msg.action.risk && (
                                    <div style={{ marginTop: '12px', padding: '10px', background: 'var(--bg-base)', borderRadius: '8px', borderLeft: `3px solid ${msg.action.risk.severity_label === 'High' ? 'var(--accent-red)' : 'var(--accent-yellow)'}` }}>
                                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Calculated Risk Score</div>
                                        <div style={{ fontSize: '18px', fontWeight: 'bold' }}>{msg.action.risk.risk_score}/100</div>
                                    </div>
                                )}
                            </div>
                        ))}
                        {loading && (
                            <div style={{ alignSelf: 'flex-start', backgroundColor: 'var(--bg-base)', padding: '14px', borderRadius: '12px', display: 'flex', gap: '6px', alignItems: 'center', border: '1px solid var(--border)' }}>
                                <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--accent-blue)', animation: 'pulse 1s infinite' }}></div>
                                <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--accent-blue)', animation: 'pulse 1s infinite 0.2s' }}></div>
                                <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--accent-blue)', animation: 'pulse 1s infinite 0.4s' }}></div>
                            </div>
                        )}
                        <div ref={chatEndRef} />
                    </div>

                    <div style={{ padding: '20px', backgroundColor: 'var(--bg-base)', borderTop: '1px solid var(--border)', display: 'flex', gap: '12px', alignItems: 'center' }}>
                        <input
                            style={{
                                flex: 1,
                                padding: '12px 16px',
                                backgroundColor: 'var(--bg-card)',
                                border: '1px solid var(--border)',
                                borderRadius: '8px',
                                color: 'var(--text-primary)',
                                fontSize: '14px',
                                outline: 'none',
                                transition: 'border-color 0.2s'
                            }}
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Ask AI to analyze threats..."
                            onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                            onFocus={(e) => e.target.style.borderColor = 'var(--accent-blue)'}
                            onBlur={(e) => e.target.style.borderColor = 'var(--border)'}
                        />
                        <button className="btn btn-primary" onClick={sendMessage} disabled={loading} style={{ height: '44px' }}>Send</button>
                    </div>
                </>
            )}
        </aside>
    );
};

export default ChatPanel;
