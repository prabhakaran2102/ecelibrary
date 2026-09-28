import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, User, Shield } from 'lucide-react';

const LoginSelection = () => {
    return (
        <div className="app-container" style={{ justifyContent: 'center', alignItems: 'center', backgroundImage: 'linear-gradient(135deg, var(--background-color) 0%, #e2e8f0 100%)' }}>
            <div className="glass-panel" style={{ padding: '50px', maxWidth: '600px', width: '90%', textAlign: 'center' }}>

                <div style={{ marginBottom: '40px', color: 'var(--primary-color)' }}>
                    <BookOpen size={64} style={{ marginBottom: '20px' }} />
                    <h1>Library Management System</h1>
                    <p style={{ color: 'var(--text-light)', marginTop: '10px' }}>Welcome! Please choose your login type to continue.</p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    <Link to="/login/student" className="glass-panel" style={{ padding: '30px 20px', textDecoration: 'none', transition: 'all 0.3s', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px', border: '2px solid transparent' }}
                        onMouseOver={e => e.currentTarget.style.borderColor = 'var(--primary-color)'}
                        onMouseOut={e => e.currentTarget.style.borderColor = 'transparent'}
                    >
                        <div style={{ padding: '20px', borderRadius: '50%', backgroundColor: 'rgba(0,123,255,0.1)', color: 'var(--primary-color)' }}>
                            <User size={40} />
                        </div>
                        <h3 style={{ color: 'var(--primary-color)' }}>Student Login</h3>
                    </Link>

                    <Link to="/login/admin" className="glass-panel" style={{ padding: '30px 20px', textDecoration: 'none', transition: 'all 0.3s', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px', border: '2px solid transparent' }}
                        onMouseOver={e => e.currentTarget.style.borderColor = 'var(--primary-color)'}
                        onMouseOut={e => e.currentTarget.style.borderColor = 'transparent'}
                    >
                        <div style={{ padding: '20px', borderRadius: '50%', backgroundColor: 'rgba(0,123,255,0.1)', color: 'var(--primary-color)' }}>
                            <Shield size={40} />
                        </div>
                        <h3 style={{ color: 'var(--primary-color)' }}>Admin Login</h3>
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default LoginSelection;
