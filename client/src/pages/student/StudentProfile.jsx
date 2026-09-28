import React, { useState, useContext } from 'react';
import api from '../../services/api';
import { AuthContext } from '../../context/AuthContext';
import { User, Lock, Save, AlertCircle, CheckCircle } from 'lucide-react';

const StudentProfile = () => {
    const { user, setUser } = useContext(AuthContext);
    const [profileData, setProfileData] = useState({
        name: user.name || '',
        year: user.year || '',
        department: user.department || '',
        register_number: user.register_number || ''
    });
    const [passwordData, setPasswordData] = useState({
        old_password: '',
        new_password: '',
        confirm_password: ''
    });

    const [profileMsg, setProfileMsg] = useState('');
    const [passwordMsg, setPasswordMsg] = useState('');
    const [profileErr, setProfileErr] = useState('');
    const [passwordErr, setPasswordErr] = useState('');

    const handleProfileSubmit = async (e) => {
        e.preventDefault();
        setProfileMsg('');
        setProfileErr('');
        try {
            const res = await api.put('/auth/profile', profileData);
            setUser(res.data);
            localStorage.setItem('user', JSON.stringify(res.data));
            setProfileMsg('Profile updated successfully!');
        } catch (err) {
            setProfileErr(err.response?.data?.message || 'Failed to update profile');
        }
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        setPasswordMsg('');
        setPasswordErr('');
        if (passwordData.new_password !== passwordData.confirm_password) {
            return setPasswordErr("New passwords do not match.");
        }
        try {
            await api.put('/auth/change-password', {
                old_password: passwordData.old_password,
                new_password: passwordData.new_password
            });
            setPasswordMsg('Password changed successfully!');
            setPasswordData({ old_password: '', new_password: '', confirm_password: '' });
        } catch (err) {
            setPasswordErr(err.response?.data?.message || 'Failed to change password');
        }
    };

    return (
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
            <h1 style={{ color: 'var(--primary-color)', marginBottom: '30px' }}>My Profile</h1>

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr)', gap: '30px' }}>

                {/* Profile Details */}
                <div className="glass-panel" style={{ padding: '30px' }}>
                    <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--primary-color)', marginBottom: '20px' }}>
                        <User size={24} /> Edit Information
                    </h2>

                    {profileMsg && <div style={{ padding: '10px', backgroundColor: 'var(--success)', color: 'white', borderRadius: '8px', marginBottom: '20px' }}>{profileMsg}</div>}
                    {profileErr && <div style={{ padding: '10px', backgroundColor: 'var(--danger)', color: 'white', borderRadius: '8px', marginBottom: '20px' }}>{profileErr}</div>}

                    <form onSubmit={handleProfileSubmit}>
                        <div className="input-group">
                            <label className="input-label">Full Name</label>
                            <input type="text" className="input-field" required value={profileData.name} onChange={e => setProfileData({ ...profileData, name: e.target.value })} />
                        </div>
                        <div style={{ display: 'flex', gap: '15px' }}>
                            <div className="input-group" style={{ flex: 1 }}>
                                <label className="input-label">Year</label>
                                <input type="text" className="input-field" required value={profileData.year} onChange={e => setProfileData({ ...profileData, year: e.target.value })} />
                            </div>
                            <div className="input-group" style={{ flex: 1 }}>
                                <label className="input-label">Department</label>
                                <input type="text" className="input-field" required value={profileData.department} onChange={e => setProfileData({ ...profileData, department: e.target.value })} />
                            </div>
                        </div>
                        <div className="input-group">
                            <label className="input-label">Register Number</label>
                            <input type="text" className="input-field" required value={profileData.register_number} onChange={e => setProfileData({ ...profileData, register_number: e.target.value })} />
                        </div>

                        <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }}>
                            <Save size={18} /> Save Changes
                        </button>
                    </form>
                </div>

                {/* Change Password */}
                <div className="glass-panel" style={{ padding: '30px' }}>
                    <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--primary-color)', marginBottom: '20px' }}>
                        <Lock size={24} /> Change Password
                    </h2>

                    {passwordMsg && <div style={{ padding: '10px', backgroundColor: 'var(--success)', color: 'white', borderRadius: '8px', marginBottom: '20px' }}>{passwordMsg}</div>}
                    {passwordErr && <div style={{ padding: '10px', backgroundColor: 'var(--danger)', color: 'white', borderRadius: '8px', marginBottom: '20px' }}>{passwordErr}</div>}

                    <form onSubmit={handlePasswordSubmit}>
                        <div className="input-group">
                            <label className="input-label">Current Password</label>
                            <input type="password" className="input-field" required value={passwordData.old_password} onChange={e => setPasswordData({ ...passwordData, old_password: e.target.value })} />
                        </div>
                        <div className="input-group">
                            <label className="input-label">New Password</label>
                            <input type="password" className="input-field" required value={passwordData.new_password} onChange={e => setPasswordData({ ...passwordData, new_password: e.target.value })} />
                        </div>
                        <div className="input-group">
                            <label className="input-label">Confirm New Password</label>
                            <input type="password" className="input-field" required value={passwordData.confirm_password} onChange={e => setPasswordData({ ...passwordData, confirm_password: e.target.value })} />
                        </div>

                        <button type="submit" className="btn btn-secondary" style={{ width: '100%', marginTop: '10px' }}>
                            <Lock size={18} /> Update Password
                        </button>
                    </form>
                </div>

            </div>
        </div>
    );
};

export default StudentProfile;
