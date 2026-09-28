import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Settings, Save } from 'lucide-react';

const LibrarySettings = () => {
    const [settings, setSettings] = useState({
        max_books_per_student: 3,
        borrowing_days: 14,
        fine_per_day: 5
    });
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const res = await api.get('/settings');
                setSettings(res.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchSettings();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (window.confirm("Are you sure you want to change these library policies? Existing borrowing deadlines might be affected if recalculation occurs, but mostly this affects new borrowings.")) {
            try {
                await api.put('/settings', settings);
                setMessage('Settings successfully updated!');
                setTimeout(() => setMessage(''), 3000);
            } catch (err) {
                alert('Failed to update settings');
            }
        }
    };

    if (loading) return <div>Loading...</div>;

    return (
        <div style={{ maxWidth: '600px' }}>
            <h1 style={{ color: 'var(--primary-color)', marginBottom: '30px' }}>Library Settings</h1>

            <div className="glass-panel" style={{ padding: '30px' }}>
                <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--primary-color)', marginBottom: '20px' }}>
                    <Settings size={24} /> Configuration Rules
                </h2>
                <p style={{ color: 'var(--text-light)', marginBottom: '30px' }}>
                    These settings directly control the application behavior for all users.
                </p>

                {message && <div style={{ padding: '15px', backgroundColor: 'var(--success)', color: 'white', borderRadius: '8px', marginBottom: '20px' }}>{message}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="input-group">
                        <label className="input-label">Maximum Books Per Student</label>
                        <input
                            type="number"
                            min="1"
                            className="input-field"
                            value={settings.max_books_per_student}
                            onChange={(e) => setSettings({ ...settings, max_books_per_student: parseInt(e.target.value) })}
                        />
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-light)', marginTop: '5px' }}>
                            The maximum concurrent books a student can hold or request.
                        </p>
                    </div>

                    <div className="input-group">
                        <label className="input-label">Borrowing Period (Days)</label>
                        <input
                            type="number"
                            min="1"
                            className="input-field"
                            value={settings.borrowing_days}
                            onChange={(e) => setSettings({ ...settings, borrowing_days: parseInt(e.target.value) })}
                        />
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-light)', marginTop: '5px' }}>
                            The number of days before a borrowed book becomes overdue.
                        </p>
                    </div>

                    <div className="input-group">
                        <label className="input-label">Fine Per Overdue Day (₹)</label>
                        <input
                            type="number"
                            min="0"
                            className="input-field"
                            value={settings.fine_per_day}
                            onChange={(e) => setSettings({ ...settings, fine_per_day: parseInt(e.target.value) })}
                        />
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-light)', marginTop: '5px' }}>
                            The daily fine amount for overdue books.
                        </p>
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '20px' }}>
                        <Save size={18} /> Save Settings
                    </button>
                </form>
            </div>
        </div>
    );
};

export default LibrarySettings;
