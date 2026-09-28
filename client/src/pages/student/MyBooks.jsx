import React, { useState, useEffect, useContext } from 'react';
import api from '../../services/api';
import { AuthContext } from '../../context/AuthContext';
import { Bookmark, AlertCircle } from 'lucide-react';

const MyBooks = () => {
    const [borrowings, setBorrowings] = useState([]);
    const [loading, setLoading] = useState(true);
    const { user } = useContext(AuthContext);

    useEffect(() => {
        const fetchBooks = async () => {
            try {
                const res = await api.get('/borrowings/my');
                setBorrowings(res.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchBooks();
    }, []);

    const getStatusBadge = (status) => {
        switch (status) {
            case 'LENT': return 'badge-primary';
            case 'OVERDUE': return 'badge-danger';
            case 'RETURNED': return 'badge-success';
            default: return 'badge-secondary';
        }
    };

    return (
        <div>
            <h1 style={{ color: 'var(--primary-color)', marginBottom: '30px' }}>My Books History</h1>

            {loading ? (
                <div>Loading...</div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '20px' }}>
                    {borrowings.map(b => (
                        <div key={b.id} className="glass-panel" style={{ overflow: 'hidden', borderTop: b.status === 'OVERDUE' ? '4px solid var(--danger)' : '4px solid var(--primary-color)' }}>
                            <div style={{ padding: '20px', borderBottom: '1px solid var(--border-color)', backgroundColor: 'var(--card-bg)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                    <h3 style={{ color: 'var(--primary-color)', flex: 1, marginRight: '10px' }}>{b.book?.title}</h3>
                                    <span className={`badge ${getStatusBadge(b.status)}`}>{b.status}</span>
                                </div>
                                <p style={{ color: 'var(--text-light)', fontSize: '0.9rem', marginTop: '5px' }}>{b.book?.author}</p>
                            </div>

                            <div style={{ padding: '20px' }}>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                                    <div>
                                        <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-light)' }}>Given Date</span>
                                        <strong>{new Date(b.borrowed_date).toLocaleDateString()}</strong>
                                    </div>
                                    <div>
                                        <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-light)' }}>Due Date</span>
                                        <strong>{new Date(b.due_date).toLocaleDateString()}</strong>
                                    </div>
                                </div>

                                {b.status === 'RETURNED' && (
                                    <div style={{ marginTop: '15px', paddingTop: '15px', borderTop: '1px dashed var(--border-color)' }}>
                                        <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-light)' }}>Returned Date</span>
                                        <strong>{new Date(b.returned_date).toLocaleDateString()}</strong>
                                    </div>
                                )}

                                {b.status === 'OVERDUE' && (
                                    <div style={{ marginTop: '15px', backgroundColor: 'rgba(220,53,69,0.1)', padding: '15px', borderRadius: '8px', display: 'flex', gap: '15px', alignItems: 'center' }}>
                                        <AlertCircle color="var(--danger)" />
                                        <div>
                                            <p style={{ margin: 0, fontWeight: 'bold', color: 'var(--danger)' }}>Book is Overdue!</p>
                                            <p style={{ margin: 0, fontSize: '0.9rem' }}>Current Fine: Rs. {b.fine}</p>
                                        </div>
                                    </div>
                                )}

                                {b.fine > 0 && b.status === 'RETURNED' && (
                                    <div style={{ marginTop: '15px', backgroundColor: 'var(--background-color)', padding: '10px', borderRadius: '8px', fontSize: '0.9rem' }}>
                                        <strong>Fine Paid:</strong> Rs. {b.fine}
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                    {borrowings.length === 0 && (
                        <p style={{ color: 'var(--text-light)', gridColumn: '1 / -1' }}>No borrowing history found.</p>
                    )}
                </div>
            )}
        </div>
    );
};

export default MyBooks;
