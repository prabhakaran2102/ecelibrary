import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Clock } from 'lucide-react';

const MyRequests = () => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchRequests = async () => {
            try {
                const res = await api.get('/requests');
                setRequests(res.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchRequests();
    }, []);

    const getStatusBadge = (status) => {
        switch (status) {
            case 'PENDING': return 'badge-warning';
            case 'APPROVED': return 'badge-success';
            case 'REJECTED': return 'badge-danger';
            default: return 'badge-secondary';
        }
    };

    return (
        <div>
            <h1 style={{ color: 'var(--primary-color)', marginBottom: '30px' }}>My Requests</h1>

            {loading ? (
                <div>Loading...</div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    {requests.map(req => (
                        <div key={req.id} className="glass-panel" style={{ padding: '25px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                                <h3 style={{ fontSize: '1.2rem', marginBottom: '10px', color: 'var(--primary-color)' }}>{req.book?.title}</h3>
                                <div style={{ display: 'flex', gap: '20px', color: 'var(--text-light)', fontSize: '0.9rem' }}>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <Clock size={16} /> Requested: {new Date(req.request_date).toLocaleDateString()} {new Date(req.request_date).toLocaleTimeString()}
                                    </span>
                                </div>
                                {req.rejection_reason && (
                                    <div style={{ marginTop: '10px', color: 'var(--danger)', fontSize: '0.9rem', backgroundColor: 'rgba(220,53,69,0.1)', padding: '10px', borderRadius: '8px' }}>
                                        <strong>Reason:</strong> {req.rejection_reason}
                                    </div>
                                )}
                            </div>
                            <div>
                                <span className={`badge ${getStatusBadge(req.status)}`} style={{ padding: '8px 15px', fontSize: '1rem' }}>
                                    {req.status}
                                </span>
                            </div>
                        </div>
                    ))}
                    {requests.length === 0 && (
                        <p style={{ color: 'var(--text-light)', padding: '20px', backgroundColor: 'var(--card-bg)', borderRadius: '12px' }}>
                            You have no book requests.
                        </p>
                    )}
                </div>
            )}
        </div>
    );
};

export default MyRequests;
