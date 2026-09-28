import React, { useState, useEffect, useContext } from 'react';
import api from '../../services/api';
import { AuthContext } from '../../context/AuthContext';
import { Book, Clock, AlertTriangle } from 'lucide-react';

const StudentDashboard = () => {
    const { user } = useContext(AuthContext);
    const [stats, setStats] = useState({ borrowed: 0, pending: 0, overdue: 0, maxBooks: 3 });
    const [loading, setLoading] = useState(true);
    const [myBooks, setMyBooks] = useState([]);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [booksRes, requestsRes, settingsRes] = await Promise.all([
                    api.get('/borrowings/my'),
                    api.get('/requests'),
                    api.get('/settings')
                ]);

                const books = booksRes.data;
                const requests = requestsRes.data;

                const borrowedCount = books.filter(b => ['LENT', 'OVERDUE'].includes(b.status)).length;
                const pendingCount = requests.filter(r => r.status === 'PENDING').length;
                const overdueCount = books.filter(b => b.status === 'OVERDUE').length;

                setStats({
                    borrowed: borrowedCount,
                    pending: pendingCount,
                    overdue: overdueCount,
                    maxBooks: settingsRes.data.max_books_per_student
                });

                setMyBooks(books.filter(b => ['LENT', 'OVERDUE'].includes(b.status)));
            } catch (error) {
                console.error("Failed to load dashboard data", error);
            } finally {
                setLoading(false);
            }
        };
        fetchDashboardData();
    }, []);

    if (loading) return <div>Loading...</div>;

    return (
        <div>
            <div style={{ marginBottom: '30px' }}>
                <h1 style={{ color: 'var(--primary-color)' }}>Welcome, {user.name}</h1>
                <p style={{ color: 'var(--text-light)', fontSize: '1.1rem' }}>
                    {user.year} • {user.department} • {user.register_number}
                </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '40px' }}>
                <div className="glass-panel" style={{ padding: '25px', display: 'flex', alignItems: 'center', gap: '20px', borderLeft: '4px solid var(--primary-color)' }}>
                    <div style={{ padding: '15px', borderRadius: '50%', backgroundColor: 'var(--primary-color)', color: 'white' }}>
                        <Book size={28} />
                    </div>
                    <div>
                        <h3 style={{ color: 'var(--text-light)', fontSize: '1rem', fontWeight: '500' }}>Books Borrowed</h3>
                        <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>
                            {stats.borrowed} / {stats.maxBooks}
                        </div>
                    </div>
                </div>

                <div className="glass-panel" style={{ padding: '25px', display: 'flex', alignItems: 'center', gap: '20px', borderLeft: '4px solid var(--warning)' }}>
                    <div style={{ padding: '15px', borderRadius: '50%', backgroundColor: 'var(--warning)', color: 'white' }}>
                        <Clock size={28} />
                    </div>
                    <div>
                        <h3 style={{ color: 'var(--text-light)', fontSize: '1rem', fontWeight: '500' }}>Pending Requests</h3>
                        <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: 'var(--text-dark)' }}>
                            {stats.pending}
                        </div>
                    </div>
                </div>

                <div className="glass-panel" style={{ padding: '25px', display: 'flex', alignItems: 'center', gap: '20px', borderLeft: '4px solid var(--danger)' }}>
                    <div style={{ padding: '15px', borderRadius: '50%', backgroundColor: 'var(--danger)', color: 'white' }}>
                        <AlertTriangle size={28} />
                    </div>
                    <div>
                        <h3 style={{ color: 'var(--text-light)', fontSize: '1rem', fontWeight: '500' }}>Overdue Books</h3>
                        <div style={{ fontSize: '1.8rem', fontWeight: 'bold', color: 'var(--danger)' }}>
                            {stats.overdue}
                        </div>
                    </div>
                </div>
            </div>

            <div className="glass-panel" style={{ padding: '25px' }}>
                <h2 style={{ marginBottom: '20px', color: 'var(--primary-color)' }}>Current Books</h2>
                {myBooks.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '40px' }}>
                        <Book size={48} color="var(--text-light)" style={{ marginBottom: '15px', opacity: 0.5 }} />
                        <p style={{ color: 'var(--text-light)', fontSize: '1.1rem', marginBottom: '20px' }}>
                            You do not have any books currently borrowed.
                        </p>
                        <a href="/student/browse" className="btn btn-primary">
                            Browse Library Catalog
                        </a>
                    </div>
                ) : (
                    <div className="table-container">
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>Book Name</th>
                                    <th>Given Date</th>
                                    <th>Due Date</th>
                                    <th>Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {myBooks.map(b => (
                                    <tr key={b.id}>
                                        <td style={{ fontWeight: '500' }}>{b.book.title}</td>
                                        <td>{new Date(b.borrowed_date).toLocaleDateString()}</td>
                                        <td>{new Date(b.due_date).toLocaleDateString()}</td>
                                        <td>
                                            <span className={`badge ${b.status === 'OVERDUE' ? 'badge-danger' : 'badge-primary'}`}>
                                                {b.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default StudentDashboard;
