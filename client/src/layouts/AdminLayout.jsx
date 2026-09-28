import React, { useContext } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Settings, BookOpen, Inbox, History, FileText, User, LogOut } from 'lucide-react';
import NotificationDropdown from '../components/NotificationDropdown';

const AdminLayout = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const navItems = [
        { name: 'Dashboard', path: '/admin/dashboard', icon: BookOpen },
        { name: 'Manage Books', path: '/admin/books', icon: BookOpen },
        { name: 'Requests', path: '/admin/requests', icon: Inbox },
        { name: 'Borrowed Books', path: '/admin/borrowed', icon: History },
        { name: 'Reports', path: '/admin/reports', icon: FileText },
        { name: 'Settings', path: '/admin/settings', icon: Settings },
    ];

    return (
        <div style={{ display: 'flex', height: '100vh', width: '100vw' }}>

            {/* Sidebar */}
            <aside style={{
                width: '250px',
                backgroundColor: 'var(--primary-color)',
                color: 'white',
                display: 'flex',
                flexDirection: 'column'
            }}>
                <div style={{ padding: '20px', borderBottom: '1px solid rgba(255,255,255,0.1)', marginBottom: '20px' }}>
                    <h2 style={{ fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <BookOpen size={24} /> Admin Portal
                    </h2>
                </div>

                <nav style={{ flex: 1 }}>
                    <ul style={{ padding: '0 10px' }}>
                        {navItems.map(item => {
                            const active = location.pathname.startsWith(item.path);
                            return (
                                <li key={item.path} style={{ marginBottom: '5px' }}>
                                    <Link to={item.path} style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '12px',
                                        padding: '12px 15px',
                                        borderRadius: '8px',
                                        backgroundColor: active ? 'rgba(255,255,255,0.15)' : 'transparent',
                                        color: 'white',
                                        fontWeight: active ? '600' : '400',
                                        transition: 'background 0.2s'
                                    }}>
                                        <item.icon size={20} />
                                        {item.name}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </nav>

                <div style={{ padding: '20px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                    <button onClick={handleLogout} className="btn" style={{ width: '100%', color: 'white', backgroundColor: 'transparent', border: '1px solid white' }}>
                        <LogOut size={18} /> Logout
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main style={{ flex: 1, display: 'flex', flexDirection: 'column', backgroundColor: 'var(--background-color)', overflowY: 'auto' }}>

                {/* Top Navbar */}
                <header style={{
                    backgroundColor: 'var(--card-bg)',
                    padding: '15px 30px',
                    borderBottom: '1px solid var(--border-color)',
                    display: 'flex',
                    justifyContent: 'flex-end',
                    alignItems: 'center',
                    gap: '20px',
                    position: 'sticky',
                    top: 0,
                    zIndex: 10
                }}>
                    <div style={{ position: 'relative', cursor: 'pointer' }}>
                        <NotificationDropdown />
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--primary-color)', fontWeight: 'bold' }}>
                        <div style={{ width: '35px', height: '35px', borderRadius: '50%', backgroundColor: 'var(--secondary-color)', color: 'white', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                            <User size={18} />
                        </div>
                        Administrator
                    </div>
                </header>

                <div style={{ padding: '30px' }}>
                    <Outlet />
                </div>
            </main>

        </div>
    );
};

export default AdminLayout;
