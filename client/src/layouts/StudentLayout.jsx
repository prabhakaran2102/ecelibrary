import React, { useContext } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { BookOpen, Search, Inbox, Bookmark, User, LogOut } from 'lucide-react';
import NotificationDropdown from '../components/NotificationDropdown';

const StudentLayout = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const navItems = [
        { name: 'Dashboard', path: '/student/dashboard', icon: BookOpen },
        { name: 'Browse Books', path: '/student/browse', icon: Search },
        { name: 'My Requests', path: '/student/requests', icon: Inbox },
        { name: 'My Books', path: '/student/my-books', icon: Bookmark },
    ];

    return (
        <div className="app-layout" style={{ display: 'flex', height: '100vh', width: '100vw' }}>

            {/* Sidebar */}
            <aside style={{
                width: '250px',
                backgroundColor: 'var(--card-bg)',
                borderRight: '1px solid var(--border-color)',
                display: 'flex',
                flexDirection: 'column'
            }}>
                <div style={{ padding: '20px', borderBottom: '1px solid var(--border-color)', marginBottom: '20px' }}>
                    <h2 style={{ color: 'var(--primary-color)', fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <BookOpen size={24} /> Library LMS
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
                                        backgroundColor: active ? 'var(--primary-color)' : 'transparent',
                                        color: active ? 'white' : 'var(--text-dark)',
                                        fontWeight: active ? '600' : '500',
                                    }}>
                                        <item.icon size={20} />
                                        {item.name}
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </nav>

                <div style={{ padding: '20px', borderTop: '1px solid var(--border-color)' }}>
                    <button onClick={handleLogout} className="btn" style={{ width: '100%', color: 'var(--danger)', backgroundColor: '#fff', border: '1px solid var(--danger)' }}>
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
                    <NotificationDropdown />

                    <Link to="/student/profile" style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--primary-color)', fontWeight: 'bold' }}>
                        <div style={{ width: '35px', height: '35px', borderRadius: '50%', backgroundColor: 'var(--primary-color)', color: 'white', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                            <User size={18} />
                        </div>
                        {user?.name}
                    </Link>
                </header>

                <div style={{ padding: '30px' }}>
                    <Outlet />
                </div>
            </main>

        </div>
    );
};

export default StudentLayout;
