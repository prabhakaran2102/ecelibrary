import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { BookOpen, Users, Clock, AlertTriangle, CheckCircle } from 'lucide-react';

const AdminDashboard = () => {
    const [stats, setStats] = useState({ totalBooks: 0, availableBooks: 0, lentBooks: 0, pendingRequests: 0, overdueBooks: 0, totalStudents: 0 });
    const [loading, setLoading] = useState(true);

    // We can fetch data concurrently to construct these stats
    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const [booksRes, requestsRes, borrowingsRes] = await Promise.all([
                    api.get('/books'),
                    api.get('/requests/books'), // Has pending requests count
                    api.get('/borrowings?status=ALL')
                ]);

                const books = booksRes.data;
                const borrowings = borrowingsRes.data;

                let pending = 0;
                requestsRes.data.forEach(b => { pending += b._count.requests; });

                setStats({
                    totalBooks: books.reduce((acc, curr) => acc + curr.quantity, 0),
                    availableBooks: books.reduce((acc, curr) => acc + curr.available_quantity, 0),
                    lentBooks: borrowings.filter(b => b.status === 'LENT').length,
                    pendingRequests: pending,
                    overdueBooks: borrowings.filter(b => b.status === 'OVERDUE').length,
                    totalStudents: 0 // Fetch from a user route if needed, omitted here for simplicity
                });
            } catch (error) {
                console.error("Dashboard fetch error:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchDashboard();
    }, []);

    if (loading) return <div>Loading...</div>;

    return (
        <div>
            <h1 style={{ color: 'var(--primary-color)', marginBottom: '30px' }}>Admin Dashboard</h1>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '40px' }}>

                {/* Total Books */}
                <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <div style={{ padding: '12px', borderRadius: '50%', backgroundColor: 'rgba(0,123,255,0.1)', color: 'var(--primary-color)' }}>
                        <BookOpen size={24} />
                    </div>
                    <div>
                        <h3 style={{ color: 'var(--text-light)', fontSize: '0.9rem' }}>Total Books</h3>
                        <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{stats.totalBooks}</div>
                    </div>
                </div>

                {/* Available Books */}
                <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <div style={{ padding: '12px', borderRadius: '50%', backgroundColor: 'rgba(40,167,69,0.1)', color: 'var(--success)' }}>
                        <CheckCircle size={24} />
                    </div>
                    <div>
                        <h3 style={{ color: 'var(--text-light)', fontSize: '0.9rem' }}>Available Titles</h3>
                        <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{stats.availableBooks}</div>
                    </div>
                </div>

                {/* Lent Books */}
                <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <div style={{ padding: '12px', borderRadius: '50%', backgroundColor: 'rgba(255,193,7,0.1)', color: 'var(--warning)' }}>
                        <BookOpen size={24} />
                    </div>
                    <div>
                        <h3 style={{ color: 'var(--text-light)', fontSize: '0.9rem' }}>Lent Books</h3>
                        <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{stats.lentBooks}</div>
                    </div>
                </div>

                {/* Pending Requests */}
                <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <div style={{ padding: '12px', borderRadius: '50%', backgroundColor: 'rgba(23,162,184,0.1)', color: '#17a2b8' }}>
                        <Clock size={24} />
                    </div>
                    <div>
                        <h3 style={{ color: 'var(--text-light)', fontSize: '0.9rem' }}>Pending Requests</h3>
                        <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{stats.pendingRequests}</div>
                    </div>
                </div>

                {/* Overdue */}
                <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '15px', border: '1px solid var(--danger)' }}>
                    <div style={{ padding: '12px', borderRadius: '50%', backgroundColor: 'rgba(220,53,69,0.1)', color: 'var(--danger)' }}>
                        <AlertTriangle size={24} />
                    </div>
                    <div>
                        <h3 style={{ color: 'var(--text-light)', fontSize: '0.9rem' }}>Overdue Books</h3>
                        <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--danger)' }}>{stats.overdueBooks}</div>
                    </div>
                </div>

            </div>

            <div className="glass-panel" style={{ padding: '25px', minHeight: '300px' }}>
                <h2 style={{ color: 'var(--primary-color)', marginBottom: '20px' }}>Quick Actions & Status</h2>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>

                    <div style={{ padding: '20px', backgroundColor: 'var(--background-color)', borderRadius: '12px' }}>
                        <h3 style={{ marginBottom: '15px' }}>System Shortcuts</h3>
                        <ul style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                            <li>
                                <a href="/admin/books" className="btn btn-outline" style={{ width: '100%', justifyContent: 'flex-start' }}>
                                    <BookOpen size={18} /> Add New Books to Catalog
                                </a>
                            </li>
                            <li>
                                <a href="/admin/requests" className="btn btn-outline" style={{ width: '100%', justifyContent: 'flex-start' }}>
                                    <Clock size={18} /> Manage Pending Requests
                                </a>
                            </li>
                            <li>
                                <a href="/admin/borrowed" className="btn btn-outline" style={{ width: '100%', justifyContent: 'flex-start' }}>
                                    <CheckCircle size={18} /> Log Physical Book Returns
                                </a>
                            </li>
                        </ul>
                    </div>

                    <div style={{ padding: '20px', backgroundColor: 'var(--background-color)', borderRadius: '12px' }}>
                        <h3 style={{ marginBottom: '15px' }}>Attention Required</h3>
                        {stats.pendingRequests > 0 || stats.overdueBooks > 0 ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                {stats.pendingRequests > 0 && (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#17a2b8', padding: '10px', backgroundColor: 'rgba(23,162,184,0.1)', borderRadius: '8px' }}>
                                        <Clock size={20} />
                                        <span>You have <strong>{stats.pendingRequests}</strong> pending requests in the queue.</span>
                                    </div>
                                )}
                                {stats.overdueBooks > 0 && (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--danger)', padding: '10px', backgroundColor: 'rgba(220,53,69,0.1)', borderRadius: '8px' }}>
                                        <AlertTriangle size={20} />
                                        <span>There are <strong>{stats.overdueBooks}</strong> overdue books waiting to be returned.</span>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div style={{ textAlign: 'center', color: 'var(--text-light)', padding: '30px' }}>
                                <CheckCircle size={40} style={{ opacity: 0.5, marginBottom: '10px' }} />
                                <p>All caught up! No pending requests or overdue books.</p>
                            </div>
                        )}
                    </div>

                </div>
            </div>

        </div>
    );
};

export default AdminDashboard;
