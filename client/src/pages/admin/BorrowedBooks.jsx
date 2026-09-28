import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { RefreshCw, Filter, CheckCircle } from 'lucide-react';

const BorrowedBooks = () => {
    const [borrowings, setBorrowings] = useState([]);
    const [filter, setFilter] = useState('ALL');
    const [loading, setLoading] = useState(true);

    const fetchBorrowings = async () => {
        setLoading(true);
        try {
            const res = await api.get(`/borrowings?status=${filter}`);
            setBorrowings(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBorrowings();
    }, [filter]);

    const handleReturn = async (borrowingId) => {
        if (window.confirm("Has the student physically returned this book in good condition? This action is irreversible.")) {
            try {
                await api.put(`/borrowings/${borrowingId}/return`);
                alert('Book returned successfully.');
                fetchBorrowings();
            } catch (err) {
                alert(err.response?.data?.error || 'Failed to return book');
            }
        }
    };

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
            <h1 style={{ color: 'var(--primary-color)', marginBottom: '30px' }}>Borrowed Books</h1>

            <div className="glass-panel" style={{ padding: '20px', marginBottom: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <Filter size={20} color="var(--primary-color)" />
                    <h3 style={{ margin: 0, color: 'var(--primary-color)' }}>Filter Status:</h3>
                    <select
                        className="input-field"
                        style={{ width: '200px', margin: 0 }}
                        value={filter}
                        onChange={e => setFilter(e.target.value)}
                    >
                        <option value="ALL">All Borrowings</option>
                        <option value="LENT">Currently Lent</option>
                        <option value="OVERDUE">Overdue Only</option>
                        <option value="RETURNED">Returned</option>
                    </select>
                </div>
                <button className="btn btn-outline" onClick={fetchBorrowings}>
                    <RefreshCw size={16} /> Refresh
                </button>
            </div>

            {loading ? (
                <div>Loading...</div>
            ) : (
                <div className="table-container">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Book Details</th>
                                <th>Student Details</th>
                                <th>Dates</th>
                                <th>Status & Fine</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {borrowings.map(b => (
                                <tr key={b.id} style={{ borderLeft: b.status === 'OVERDUE' ? '4px solid var(--danger)' : 'none' }}>
                                    <td>
                                        <div style={{ fontWeight: '600', color: 'var(--primary-color)' }}>{b.book?.title}</div>
                                        <div style={{ fontSize: '0.85rem', color: 'var(--text-light)' }}>ISBN: {b.book?.isbn}</div>
                                    </td>
                                    <td>
                                        <div style={{ fontWeight: '500' }}>{b.user?.name}</div>
                                        <div style={{ fontSize: '0.85rem', color: 'var(--text-light)' }}>{b.user?.register_number}</div>
                                    </td>
                                    <td>
                                        <div style={{ fontSize: '0.9rem' }}><strong>Given:</strong> {new Date(b.borrowed_date).toLocaleDateString()}</div>
                                        <div style={{ fontSize: '0.9rem' }}>
                                            <strong>Due:</strong> <span style={{ color: b.status === 'OVERDUE' ? 'var(--danger)' : 'inherit' }}>{new Date(b.due_date).toLocaleDateString()}</span>
                                        </div>
                                        {b.returned_date && (
                                            <div style={{ fontSize: '0.85rem', color: 'var(--success)' }}><strong>Returned:</strong> {new Date(b.returned_date).toLocaleDateString()}</div>
                                        )}
                                    </td>
                                    <td>
                                        <span className={`badge ${getStatusBadge(b.status)}`} style={{ marginBottom: '8px' }}>
                                            {b.status}
                                        </span>
                                        {b.fine > 0 && <div style={{ fontSize: '0.9rem', color: 'var(--danger)', fontWeight: 'bold' }}>Fine: ₹{b.fine}</div>}
                                    </td>
                                    <td>
                                        {['LENT', 'OVERDUE'].includes(b.status) ? (
                                            <button className="btn btn-primary" onClick={() => handleReturn(b.id)}>
                                                <CheckCircle size={16} /> Confirm Return
                                            </button>
                                        ) : (
                                            <span style={{ color: 'var(--success)', fontWeight: 'bold' }}><CheckCircle size={16} /> Returned</span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                            {borrowings.length === 0 && (
                                <tr>
                                    <td colSpan="5" style={{ textAlign: 'center', padding: '30px', color: 'var(--text-light)' }}>No borrowing records found for this filter.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default BorrowedBooks;
