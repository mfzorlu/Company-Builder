import React from 'react'
import { Outlet, Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const Layout = () => {
    const { user, signOut } = useAuth()
    const location = useLocation()

    const handleLogout = async () => {
        try {
            await signOut()
        } catch (error) {
            console.error('Error signing out:', error)
        }
    }

    const navItems = [
        { path: '/dashboard', label: 'Dashboard' },
        { path: '/employees', label: 'Employees' },
        { path: '/employees/new', label: 'Add Employee' },
        { path: '/tasks', label: 'Tasks' },
        { path: '/tasks/new', label: 'New Task' },
        { path: '/company', label: 'Company' },
        { path: '/profile', label: 'Profile' },
        { path: '/settings', label: 'Settings' },
    ]

    return (
        <div className="layout-container">
            <aside className="sidebar">
                <div className="sidebar-header">
                    <h2>Company Builder</h2>
                </div>
                <nav className="sidebar-nav">
                    {navItems.map(item => (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
                        >
                            {item.label}
                        </Link>
                    ))}
                </nav>
                <div className="sidebar-footer">
                    <div className="user-info">{user.email}</div>
                    <button onClick={handleLogout} className="btn-secondary btn-sm">Sign Out</button>
                </div>
            </aside>
            <main className="main-content">
                <Outlet />
            </main>
        </div>
    )
}

export default Layout
