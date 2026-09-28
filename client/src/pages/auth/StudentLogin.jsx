import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import api from '../../services/api';
import { User, LogIn, ArrowLeft } from 'lucide-react';

const StudentLogin = () => {
    const [formData, setFormData] = useState({ register_number: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const res = await api.post('/auth/student/login', formData);
            login(res.data.user, res.data.token);
            navigate('/student/dashboard');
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
                        <User size={32} />
                    </div>
                    <h2 style={{ color: 'var(--primary-color)' }}>Student Login</h2>
                </div>

                {error && <div style={{ padding: '10px', backgroundColor: 'var(--danger)', color: 'white', borderRadius: '8px', marginBottom: '20px', textAlign: 'center', fontSize: '0.9rem' }}>{error}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="input-group">
                        <label className="input-label">Register Number</label>
                        <input
                            type="text"
                            className="input-field"
                            value={formData.register_number}
                            onChange={e => setFormData({ ...formData, register_number: e.target.value })}
                            required
                            placeholder="e.g. 23CSE001"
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
                        <LogIn size={18} /> {loading ? 'Logging in...' : 'Login'}
                    </button>
                </form>

                <div style={{ marginTop: '25px', textAlign: 'center', fontSize: '0.9rem' }}>
                    <span style={{ color: 'var(--text-light)' }}>Don't have an account? </span>
                    <Link to="/register" style={{ fontWeight: 'bold' }}>Register here</Link>
                </div>
            </div>
        </div>
    );
};

export default StudentLogin;
