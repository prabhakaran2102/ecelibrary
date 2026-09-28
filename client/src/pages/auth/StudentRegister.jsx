import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import { UserPlus, ArrowLeft } from 'lucide-react';

const StudentRegister = () => {
    const [formData, setFormData] = useState({
        name: '',
        register_number: '',
        year: '',
        department: '',
        password: ''
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);
        try {
            await api.post('/auth/student/register', formData);
            setSuccess('Registration successful! Redirecting to login...');
            setTimeout(() => navigate('/login/student'), 2000);
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="app-container" style={{ justifyContent: 'center', alignItems: 'center', padding: '20px' }}>
            <div className="glass-panel" style={{ padding: '40px', maxWidth: '500px', width: '100%' }}>

                <Link to="/login/student" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', marginBottom: '20px', fontWeight: 'bold' }}>
                    <ArrowLeft size={18} /> Back to Login
                </Link>

                <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                    <div style={{ display: 'inline-block', padding: '15px', borderRadius: '50%', backgroundColor: 'rgba(40,167,69,0.1)', color: 'var(--success)', marginBottom: '15px' }}>
                        <UserPlus size={32} />
                    </div>
                    <h2 style={{ color: 'var(--primary-color)' }}>Student Registration</h2>
                </div>

                {error && <div style={{ padding: '10px', backgroundColor: 'var(--danger)', color: 'white', borderRadius: '8px', marginBottom: '20px', textAlign: 'center', fontSize: '0.9rem' }}>{error}</div>}
                {success && <div style={{ padding: '10px', backgroundColor: 'var(--success)', color: 'white', borderRadius: '8px', marginBottom: '20px', textAlign: 'center', fontSize: '0.9rem' }}>{success}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="input-group">
                        <label className="input-label">Full Name</label>
                        <input type="text" className="input-field" required
                            value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })}
                            placeholder="e.g. Arun Kumar"
                        />
                    </div>

                    <div style={{ display: 'flex', gap: '15px' }}>
                        <div className="input-group" style={{ flex: 1 }}>
                            <label className="input-label">Year</label>
                            <input type="text" className="input-field" required
                                value={formData.year} onChange={e => setFormData({ ...formData, year: e.target.value })}
                                placeholder="e.g. 3rd Year"
                            />
                        </div>
                        <div className="input-group" style={{ flex: 1 }}>
                            <label className="input-label">Department</label>
                            <input type="text" className="input-field" required
                                value={formData.department} onChange={e => setFormData({ ...formData, department: e.target.value })}
                                placeholder="e.g. CSE"
                            />
                        </div>
                    </div>

                    <div className="input-group">
                        <label className="input-label">Register Number</label>
                        <input type="text" className="input-field" required
                            value={formData.register_number} onChange={e => setFormData({ ...formData, register_number: e.target.value })}
                            placeholder="e.g. 23CSE001"
                        />
                    </div>

                    <div className="input-group">
                        <label className="input-label">Password</label>
                        <input type="password" className="input-field" required
                            value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })}
                            placeholder="••••••••"
                        />
                    </div>

                    <button type="submit" className="btn btn-success" style={{ width: '100%', marginTop: '10px' }} disabled={loading}>
                        <UserPlus size={18} /> {loading ? 'Registering...' : 'Complete Registration'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default StudentRegister;
