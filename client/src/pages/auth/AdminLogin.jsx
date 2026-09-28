import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import api from '../../services/api';
import { Shield, LogIn, ArrowLeft } from 'lucide-react';

const AdminLogin = () => {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const res = await api.post('/auth/admin/login', formData);
            login(res.data.user, res.data.token);
            navigate('/admin/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="app-container" style={{ justifyContent: 'center', alignItems: 'center' }}>
            <div className="glass-panel" style={{ padding: '40px', maxWidth: '400px', width: '90%' }}>

                <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', marginBottom: '20px', fontWeight: 'bold' }}>
                    <ArrowLeft size={18} /> Back
                </Link>

                <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                    <div style={{ display: 'inline-block', padding: '15px', borderRadius: '50%', backgroundColor: 'rgba(0,123,255,0.1)', color: 'var(--primary-color)', marginBottom: '15px' }}>
                        <Shield size={32} />
                    </div>
                    <h2 style={{ color: 'var(--primary-color)' }}>Admin Login</h2>
                </div>

                {error && <div style={{ padding: '10px', backgroundColor: 'var(--danger)', color: 'white', borderRadius: '8px', marginBottom: '20px', textAlign: 'center', fontSize: '0.9rem' }}>{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="input-group">
                        <label className="input-label">Email Address</label>
                        <input
                            type="email"
                            className="input-field"
                            value={formData.email}
                            onChange={e => setFormData({ ...formData, email: e.target.value })}
                            required
                            placeholder="admin@example.com"
                        />
                    </div>

                    <div className="input-group">
                        <label className="input-label">Password</label>
                        <input
                            type="password"
                            className="input-field"
                            value={formData.password}
                            onChange={e => setFormData({ ...formData, password: e.target.value })}
                            required
                            placeholder="••••••••"
                        />
                    </div>

                    <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }} disabled={loading}>
                        <LogIn size={18} /> {loading ? 'Logging in...' : 'Login As Admin'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default AdminLogin;
