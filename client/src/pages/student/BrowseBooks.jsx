import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Search, BookPlus, AlertCircle } from 'lucide-react';

const BrowseBooks = () => {
    const [books, setBooks] = useState([]);
    const [query, setQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const [requestError, setRequestError] = useState('');
    const [requestSuccess, setRequestSuccess] = useState('');

    const fetchBooks = async () => {
        try {
            const res = await api.get('/books');
            setBooks(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBooks();
    }, []);

    const handleRequest = async (bookId) => {
        setRequestError('');
        setRequestSuccess('');
        try {
            await api.post('/requests', { book_id: bookId });
            setRequestSuccess('Book requested successfully!');
            fetchBooks(); // Refresh book status if needed
        } catch (err) {
            setRequestError(err.response?.data?.message || 'Failed to request book');
        }
    };

    const filteredBooks = books.filter(b =>
        b.title.toLowerCase().includes(query.toLowerCase()) ||
        b.author.toLowerCase().includes(query.toLowerCase()) ||
        b.category.toLowerCase().includes(query.toLowerCase()) ||
        b.isbn.toLowerCase().includes(query.toLowerCase())
    );

    return (
        <div>
            <h1 style={{ color: 'var(--primary-color)', marginBottom: '30px' }}>Browse Books</h1>

            <div className="glass-panel" style={{ padding: '20px', marginBottom: '30px', display: 'flex', gap: '15px' }}>
                <div style={{ flex: 1, position: 'relative' }}>
                    <Search style={{ position: 'absolute', top: '12px', left: '15px', color: 'var(--text-light)' }} size={20} />
                    <input
                        type="text"
                        className="input-field"
                        style={{ paddingLeft: '45px' }}
                        placeholder="Search by Title, Author, Category, or ISBN..."
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                    />
                </div>
            </div>

            {requestError && <div style={{ padding: '15px', backgroundColor: 'var(--danger)', color: 'white', borderRadius: '8px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}><AlertCircle size={20} /> {requestError}</div>}
            {requestSuccess && <div style={{ padding: '15px', backgroundColor: 'var(--success)', color: 'white', borderRadius: '8px', marginBottom: '20px' }}>{requestSuccess}</div>}

            {loading ? (
                <div>Loading...</div>
            ) : (
                <div className="table-container">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Book Title</th>
                                <th>Author</th>
                                <th>Category</th>
                                <th>ISBN</th>
                                <th>Available</th>
                                <th>Status</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredBooks.map(book => (
                                <tr key={book.id}>
                                    <td style={{ fontWeight: '600', color: 'var(--primary-color)' }}>{book.title}</td>
                                    <td>{book.author}</td>
                                    <td>{book.category}</td>
                                    <td>{book.isbn}</td>
                                    <td>{book.available_quantity} / {book.quantity}</td>
                                    <td>
                                        <span className={`badge ${book.status === 'AVAILABLE' ? 'badge-success' : 'badge-secondary'}`}>
                                            {book.status}
                                        </span>
                                    </td>
                                    <td>
                                        {book.status === 'AVAILABLE' && book.available_quantity > 0 ? (
                                            <button className="btn btn-primary" style={{ padding: '8px 15px', fontSize: '0.85rem' }} onClick={() => handleRequest(book.id)}>
                                                <BookPlus size={16} /> Request
                                            </button>
                                        ) : (
                                            <button className="btn btn-secondary" style={{ padding: '8px 15px', fontSize: '0.85rem' }} disabled>
                                                Unavailable
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                            {filteredBooks.length === 0 && (
                                <tr>
                                    <td colSpan="7" style={{ textAlign: 'center', color: 'var(--text-light)' }}>No books found matching your search.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default BrowseBooks;
