import React, { useState, useEffect } from 'react';
import { Activity, Server, AlertCircle, CheckCircle2 } from 'lucide-react';

function App() {
    const [devices, setDevices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [lastUpdated, setLastUpdated] = useState(null);

    const fetchStatus = async () => {
        try {
            const response = await fetch('/api/status');
            const data = await response.json();
            setDevices(data);
            setLastUpdated(new Date());
            setLoading(false);
        } catch (error) {
            console.error('Error fetching status:', error);
        }
    };

    useEffect(() => {
        fetchStatus();
        const interval = setInterval(fetchStatus, 5000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="dashboard-container">
            <div className="max-width-wrapper">
                <header className="dashboard-header">
                    <div className="header-branding">
                        <div className="icon-wrapper">
                            <Activity className="header-icon" />
                        </div>
                        <div>
                            <h1 className="header-title">
                                System Status
                            </h1>
                            <p className="header-subtitle">
                                Green Network Infrastructure
                            </p>
                        </div>
                    </div>
                    {lastUpdated && (
                        <div className="header-status">
                            <div className="status-label">Last Updated</div>
                            <div className="status-time">
                                {lastUpdated.toLocaleTimeString()}
                            </div>
                        </div>
                    )}
                </header>

                <div className="devices-grid">
                    {devices.map((device) => {
                        const displayName = device.name.replace('SW-GRN-', '');

                        const oobUrl = device.ip_oob ? `http://${device.ip_oob}:${device.port}/` : device.url;
                        const trunkUrl = device.ip_trunk ? `http://${device.ip_trunk}:${device.port}/` : null;

                        // Calculate Status
                        let status = 'OFFLINE';
                        if (device.ip_trunk) {
                            if (device.online_oob && device.online_trunk) status = 'ONLINE';
                            else if (device.online_oob || device.online_trunk) status = 'PARTIAL';
                        } else {
                            if (device.online) status = 'ONLINE';
                        }

                        const statusClass = status.toLowerCase();

                        return (
                            <div
                                key={device.name}
                                className={`device-card ${statusClass}`}
                            >
                                {/* Removed card-bg-icon based on feedback */}

                                <div className="card-content">
                                    <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                                        <h3 className="device-name" title={device.name} style={{ margin: 0, fontSize: '1.1rem' }}>
                                            {displayName}
                                        </h3>
                                        <span className={`status-badge ${statusClass}`} style={{ padding: '0.2rem 0.6rem', fontSize: '0.7rem' }}>
                                            {status}
                                        </span>
                                    </div>
                                    <div className="device-info">
                                        <div className="connections-wrapper">
                                            {/* OOB Connection */}
                                            <div className="connection-row">
                                                <div
                                                    className="connection-status-dot"
                                                    style={{
                                                        backgroundColor: device.online_oob ? '#10b981' : '#ef4444',
                                                        boxShadow: device.online_oob ? '0 0 8px rgba(16, 185, 129, 0.4)' : 'none'
                                                    }}
                                                />
                                                <div className="connection-info">
                                                    <span className="connection-label">Management (OOB)</span>
                                                    <a href={oobUrl} target="_blank" rel="noopener noreferrer" className="connection-link">
                                                        {device.ip_oob || 'N/A'}
                                                    </a>
                                                </div>
                                            </div>

                                            {/* Trunk Connection */}
                                            {device.ip_trunk && (
                                                <div className="connection-row">
                                                    <div
                                                        className="connection-status-dot"
                                                        style={{
                                                            backgroundColor: device.online_trunk ? '#10b981' : '#ef4444',
                                                            boxShadow: device.online_trunk ? '0 0 8px rgba(16, 185, 129, 0.4)' : 'none'
                                                        }}
                                                    />
                                                    <div className="connection-info">
                                                        <span className="connection-label">Trunk (In-Band)</span>
                                                        <a href={trunkUrl} target="_blank" rel="noopener noreferrer" className="connection-link">
                                                            {device.ip_trunk}
                                                        </a>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

export default App;
