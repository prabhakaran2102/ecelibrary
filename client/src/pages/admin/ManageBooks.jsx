import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Plus, Edit2, Trash2, Search, X } from 'lucide-react';

const ManageBooks = () => {
    const [books, setBooks] = useState([]);
    const [query, setQuery] = useState('');
    const [loading, setLoading] = useState(true);

    const [showModal, setShowModal] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [currentBook, setCurrentBook] = useState({
        title: '', author: '', category: '', isbn: '', quantity: 1
    });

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

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (isEditing) {
                await api.put(`/books/${currentBook.id}`, currentBook);
            } else {
                await api.post('/books', currentBook);
            }
            setShowModal(false);
            fetchBooks();
        } catch (err) {
            alert(err.response?.data?.message || 'Error saving book');
        }
    };

    const handleEdit = (book) => {
        setCurrentBook(book);
        setIsEditing(true);
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to deactivate this book? Historical data is kept safe.")) {
            try {
                await api.delete(`/books/${id}`);
                fetchBooks();
            } catch (err) {
                alert('Error deactivating book');
            }
        }
    };

    const openNewModal = () => {
        setCurrentBook({ title: '', author: '', category: '', isbn: '', quantity: 1 });
        setIsEditing(false);
        setShowModal(true);
    };

    const filteredBooks = books.filter(b =>
        b.title.toLowerCase().includes(query.toLowerCase()) ||
        b.isbn.toLowerCase().includes(query.toLowerCase())
    );

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
                <h1 style={{ color: 'var(--primary-color)' }}>Manage Books</h1>
                <button className="btn btn-primary" onClick={openNewModal}>
                    <Plus size={18} /> Add New Book
                </button>
            </div>

            <div className="glass-panel" style={{ padding: '20px', marginBottom: '30px', position: 'relative' }}>
                <Search style={{ position: 'absolute', top: '32px', left: '35px', color: 'var(--text-light)' }} size={20} />
                <input
                    type="text"
                    className="input-field"
                    style={{ paddingLeft: '45px' }}
                    placeholder="Search books by title or ISBN..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                />
            </div>

            {loading ? <div>Loading...</div> : (
                <div className="table-container">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Title</th>
                                <th>Author</th>
                                <th>Category</th>
                                <th>ISBN</th>
                                <th>Available / Total</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredBooks.map(book => (
                                <tr key={book.id}>
                                    <td style={{ fontWeight: '500' }}>{book.title}</td>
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
                                        <div style={{ display: 'flex', gap: '10px' }}>
                                            <button className="btn btn-outline" style={{ padding: '6px 10px' }} onClick={() => handleEdit(book)}>
                                                <Edit2 size={16} />
                                            </button>
                                            <button className="btn btn-danger" style={{ padding: '6px 10px' }} onClick={() => handleDelete(book.id)}>
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Modal */}
            {showModal && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000 }}>
                    <div className="glass-panel" style={{ padding: '30px', width: '100%', maxWidth: '500px', backgroundColor: 'white' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                            <h2 style={{ color: 'var(--primary-color)' }}>{isEditing ? 'Edit Book' : 'Add New Book'}</h2>
                            <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}><X size={24} /></button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="input-group">
                                <label className="input-label">Title</label>
                                <input type="text" className="input-field" required value={currentBook.title} onChange={e => setCurrentBook({ ...currentBook, title: e.target.value })} />
                            </div>
                            <div className="input-group">
                                <label className="input-label">Author</label>
                                <input type="text" className="input-field" required value={currentBook.author} onChange={e => setCurrentBook({ ...currentBook, author: e.target.value })} />
                            </div>
                            <div className="input-group">
                                <label className="input-label">Category</label>
                                <input type="text" className="input-field" required value={currentBook.category} onChange={e => setCurrentBook({ ...currentBook, category: e.target.value })} />
                            </div>
                            <div style={{ display: 'flex', gap: '15px' }}>
                                <div className="input-group" style={{ flex: 2 }}>
                                    <label className="input-label">ISBN</label>
                                    <input type="text" className="input-field" required value={currentBook.isbn} onChange={e => setCurrentBook({ ...currentBook, isbn: e.target.value })} />
                                </div>
                                <div className="input-group" style={{ flex: 1 }}>
                                    <label className="input-label">Quantity</label>
                                    <input type="number" min="1" className="input-field" required value={currentBook.quantity} onChange={e => setCurrentBook({ ...currentBook, quantity: parseInt(e.target.value) })} />
                                </div>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '15px', marginTop: '20px' }}>
                                <button type="button" className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
                                <button type="submit" className="btn btn-primary">{isEditing ? 'Update Book' : 'Add Book'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ManageBooks;
