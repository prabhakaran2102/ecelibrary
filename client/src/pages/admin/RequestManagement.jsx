import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { BookOpen, Check, X, AlertCircle } from 'lucide-react';

const RequestManagement = () => {
    const [booksWithRequests, setBooksWithRequests] = useState([]);
    const [selectedBook, setSelectedBook] = useState(null);
    const [queue, setQueue] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchSummary = async () => {
        try {
            const res = await api.get('/requests/books');
            setBooksWithRequests(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchQueue = async (bookId) => {
        try {
            const res = await api.get(`/requests/book/${bookId}`);
            setQueue(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetchSummary();
    }, []);

    const handleSelectBook = (book) => {
        setSelectedBook(book);
        fetchQueue(book.id);
    };

    const handleApprove = async (reqId) => {
        try {
            await api.put(`/requests/${reqId}/approve`);
            fetchSummary();
            setSelectedBook(null);
            setQueue([]);
            alert('Request Approved Successfully. Other requests for this book have been rejected.');
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to approve request');
        }
    };

    const handleReject = async (reqId) => {
        const reason = window.prompt("Enter rejection reason (optional):", "Rejected by Admin");
        if (reason !== null) {
            try {
                await api.put(`/requests/${reqId}/reject`, { reason });
                fetchQueue(selectedBook.id);
                fetchSummary();
            } catch (err) {
                alert('Failed to reject request');
            }
        }
    };

    const handleIssue = async (reqId) => {
        try {
            await api.put(`/requests/${reqId}/issue`);
            fetchQueue(selectedBook.id);
            fetchSummary();
            alert('Book issued successfully.');
        } catch (err) {
            alert(err.response?.data?.error || 'Failed to issue book');
        }
    };

    const handleUnclaim = async (reqId) => {
        if (window.confirm("Mark this request as Unclaimed? The book will be returned to stock.")) {
            try {
                await api.put(`/requests/${reqId}/unclaim`);
                fetchQueue(selectedBook.id);
                fetchSummary();
                alert('Request marked as unclaimed.');
            } catch (err) {
                alert(err.response?.data?.error || 'Failed to unclaim');
            }
        }
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div style={{ display: 'flex', gap: '30px', height: 'calc(100vh - 120px)' }}>

            {/* Left Column: Requested Books List */}
            <div className="glass-panel" style={{ width: '400px', display: 'flex', flexDirection: 'column' }}>
                <div style={{ padding: '20px', borderBottom: '1px solid var(--border-color)', backgroundColor: 'var(--card-bg)' }}>
                    <h2 style={{ color: 'var(--primary-color)' }}>Requested Books</h2>
                </div>

                <div style={{ overflowY: 'auto', flex: 1, padding: '15px' }}>
                    {booksWithRequests.map(book => (
                        book._count.requests > 0 && (
                            <div
                                key={book.id}
                                onClick={() => handleSelectBook(book)}
                                style={{
                                    padding: '20px',
                                    marginBottom: '15px',
                                    borderRadius: '8px',
                                    backgroundColor: selectedBook?.id === book.id ? 'var(--primary-color)' : 'white',
                                    color: selectedBook?.id === book.id ? 'white' : 'var(--text-dark)',
                                    cursor: 'pointer',
                                    border: '1px solid var(--border-color)',
                                    transition: 'all 0.2s',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center'
                                }}
                            >
                                <div>
                                    <h3 style={{ margin: '0 0 5px 0', fontSize: '1.1rem' }}>{book.title}</h3>
                                    <div style={{ fontSize: '0.85rem', opacity: 0.8 }}>Available: {book.available_quantity}</div>
                                </div>
                                <div style={{
                                    backgroundColor: selectedBook?.id === book.id ? 'white' : 'var(--warning)',
                                    color: selectedBook?.id === book.id ? 'var(--primary-color)' : 'white',
                                    padding: '5px 12px',
                                    borderRadius: '20px',
                                    fontWeight: 'bold',
                                    fontSize: '0.85rem'
                                }}>
                                    {book._count.requests} Requests
                                </div>
                            </div>
                        )
                    ))}
                    {booksWithRequests.filter(b => b._count.requests > 0).length === 0 && (
                        <p style={{ color: 'var(--text-light)', textAlign: 'center', marginTop: '20px' }}>No pending requests.</p>
                    )}
                </div>
            </div>

            {/* Right Column: Request Queue */}
            <div className="glass-panel" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                {selectedBook ? (
                    <>
                        <div style={{ padding: '20px', borderBottom: '1px solid var(--border-color)', backgroundColor: 'var(--card-bg)' }}>
                            <h2 style={{ color: 'var(--primary-color)' }}>Queue: {selectedBook.title}</h2>
                            <p style={{ margin: '5px 0 0 0', color: 'var(--text-light)' }}>Chronological order. First request is #1.</p>

                            {selectedBook.available_quantity === 0 && (
                                <div style={{ marginTop: '15px', padding: '10px', backgroundColor: 'rgba(220,53,69,0.1)', color: 'var(--danger)', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <AlertCircle size={18} /> Book is currently out of stock. Cannot approve requests.
                                </div>
                            )}
                        </div>

                        <div style={{ overflowY: 'auto', flex: 1, padding: '20px' }}>
                            {queue.map((req, index) => (
                                <div key={req.id} style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    padding: '20px',
                                    backgroundColor: 'white',
                                    border: '1px solid var(--border-color)',
                                    borderRadius: '8px',
                                    marginBottom: '15px'
                                }}>
                                    <div style={{ flex: 1 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '10px' }}>
                                            <span style={{ fontSize: '1.2rem', fontWeight: 'bold', color: 'var(--primary-color)' }}>#{index + 1}</span>
                                            <h3 style={{ margin: 0, fontSize: '1.2rem' }}>{req.user.name}</h3>
                                            <span className="badge badge-secondary">{req.user.register_number}</span>
                                        </div>

                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', fontSize: '0.9rem', color: 'var(--text-light)' }}>
                                            <div><strong>Email:</strong> {req.user.email}</div>
                                            <div><strong>Dept:</strong> {req.user.year} - {req.user.department}</div>
                                            <div><strong>Requested:</strong> {new Date(req.request_date).toLocaleString()}</div>
                                            <div>
                                                <strong>Current Books:</strong>
                                                <span style={{ color: req.user.current_books_count >= 3 ? 'var(--danger)' : 'var(--text-dark)', marginLeft: '5px', fontWeight: 'bold' }}>
                                                    {req.user.current_books_count} holds
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {req.status === 'PENDING' ? (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', minWidth: '120px' }}>
                                            <button
                                                className="btn btn-success"
                                                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}
                                                onClick={() => handleApprove(req.id)}
                                                disabled={selectedBook.available_quantity === 0 || req.user.current_books_count >= 3}
                                            >
                                                <Check size={16} /> Approve
                                            </button>
                                            <button className="btn btn-danger" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }} onClick={() => handleReject(req.id)}>
                                                <X size={16} /> Reject
                                            </button>
                                        </div>
                                    ) : req.status === 'APPROVED' ? (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', minWidth: '150px' }}>
                                            <div style={{ backgroundColor: 'rgba(255, 193, 7, 0.15)', color: '#d39e00', padding: '6px', borderRadius: '4px', textAlign: 'center', fontSize: '0.85rem', fontWeight: 'bold' }}>
                                                Ready for Pickup<br />
                                                <span style={{ fontSize: '0.75rem', fontWeight: 'normal' }}>
                                                    By: {new Date(req.pickup_deadline).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                                                </span>
                                            </div>
                                            <button
                                                className="btn btn-primary"
                                                style={{ backgroundColor: 'var(--primary-color)', color: 'white', border: 'none', padding: '8px', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}
                                                onClick={() => handleIssue(req.id)}
                                            >
                                                <Check size={16} /> Issue Book
                                            </button>
                                            <button
                                                className="btn btn-danger"
                                                style={{ backgroundColor: 'transparent', color: 'var(--danger)', border: '1px solid var(--danger)', padding: '6px', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '5px' }}
                                                onClick={() => handleUnclaim(req.id)}
                                            >
                                                <X size={14} /> Unclaim
                                            </button>
                                        </div>
                                    ) : null}

                                </div>
                            ))}
                            {queue.length === 0 && <p>No queue data.</p>}
                        </div>
                    </>
                ) : (
                    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', color: 'var(--text-light)', flexDirection: 'column', gap: '15px' }}>
                        <BookOpen size={48} opacity={0.3} />
                        <p>Select a book from the list to view its request queue.</p>
                    </div>
                )}
            </div>

        </div>
    );
};

export default RequestManagement;
