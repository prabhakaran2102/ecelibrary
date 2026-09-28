import React, { useState, useEffect, useRef } from 'react';
import api from '../services/api';
import { Bell, Check, Trash2 } from 'lucide-react';

const NotificationDropdown = () => {
    const [notifications, setNotifications] = useState([]);
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    const fetchNotifications = async () => {
        try {
            const res = await api.get('/notifications');
            setNotifications(res.data);
        } catch (err) {
            console.error('Failed to fetch notifications', err);
        }
    };

    useEffect(() => {
        fetchNotifications();
        // Poll every 30 seconds for new notifications
        const interval = setInterval(fetchNotifications, 30000);
        return () => clearInterval(interval);
    }, []);

    // Handle click outside to close
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleMarkAsRead = async (id) => {
        try {
            await api.put(`/notifications/${id}/read`);
            setNotifications(notifications.map(n => n.id === id ? { ...n, is_read: true } : n));
        } catch (err) {
            console.error(err);
        }
    };

    const unreadCount = notifications.filter(n => !n.is_read).length;

    return (
        <div style={{ position: 'relative' }} ref={dropdownRef}>
            <div
                style={{ position: 'relative', cursor: 'pointer', padding: '5px' }}
                onClick={() => setIsOpen(!isOpen)}
            >
                <Bell size={24} color="var(--primary-color)" />
                {unreadCount > 0 && (
                    <span style={{
                        position: 'absolute', top: '0px', right: '0px',
                        backgroundColor: 'var(--danger)', color: 'white',
                        fontSize: '0.65rem', padding: '2px 6px', borderRadius: '10px',
                        fontWeight: 'bold'
                    }}>
                        {unreadCount}
                    </span>
                )}
            </div>

            {isOpen && (
                <div className="glass-panel" style={{
                    position: 'absolute',
                    top: '40px',
                    right: '0',
                    width: '350px',
                    maxHeight: '400px',
                    overflowY: 'auto',
                    backgroundColor: 'white',
                    zIndex: 100,
                    boxShadow: '0 10px 25px rgba(0,0,0,0.1)'
                }}>
                    <div style={{ padding: '15px', borderBottom: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <h3 style={{ margin: 0, fontSize: '1rem', color: 'var(--primary-color)' }}>Notifications</h3>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                        {notifications.length === 0 ? (
                            <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-light)' }}>
                                No notifications yet.
                            </div>
                        ) : (
                            notifications.map(notif => (
                                <div key={notif.id} style={{
                                    padding: '15px',
                                    borderBottom: '1px solid var(--border-color)',
                                    backgroundColor: notif.is_read ? 'transparent' : 'rgba(0,123,255,0.05)',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    gap: '10px'
                                }}>
                                    <div>
                                        <p style={{ margin: '0 0 5px 0', fontSize: '0.9rem', color: notif.is_read ? 'var(--text-dark)' : 'black', fontWeight: notif.is_read ? 'normal' : 'bold' }}>
                                            {notif.message}
                                        </p>
                                        <span style={{ fontSize: '0.75rem', color: 'var(--text-light)' }}>
                                            {new Date(notif.created_at).toLocaleString()}
                                        </span>
                                    </div>
                                    {!notif.is_read && (
                                        <button
                                            onClick={() => handleMarkAsRead(notif.id)}
                                            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--primary-color)' }}
                                            title="Mark as read"
                                        >
                                            <Check size={18} />
                                        </button>
                                    )}
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default NotificationDropdown;
