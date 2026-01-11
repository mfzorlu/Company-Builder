import React, { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../supabaseClient'

const Profile = () => {
    const { user, signOut } = useAuth()
    const [loading, setLoading] = useState(true)
    const [fullName, setFullName] = useState('')
    const [saving, setSaving] = useState(false)
    const [message, setMessage] = useState(null)

    useEffect(() => {
        if (user) {
            getProfile()
        }
    }, [user])

    const getProfile = async () => {
        try {
            setLoading(true)
            const { data, error } = await supabase
                .from('profiles')
                .select('full_name')
                .eq('id', user.id)
                .single()

            if (data) {
                setFullName(data.full_name || '')
            } else if (error && error.code !== 'PGRST116') {
                // Ignore 'Row not found', we'll create it on save or just show empty
                console.error('Error loading user data:', error)
            }
        } catch (error) {
            console.error('Error loading user data:', error)
        } finally {
            setLoading(false)
        }
    }

    const updateProfile = async (e) => {
        e.preventDefault()
        try {
            setSaving(true)
            setMessage(null)

            const updates = {
                id: user.id,
                full_name: fullName,
            }


            const { error } = await supabase.from('profiles').upsert(updates)

            if (error) {
                throw error
            }
            setMessage({ type: 'success', text: 'Profile updated successfully!' })
        } catch (error) {
            setMessage({ type: 'error', text: 'Error updating the data!' })
            console.error('Error updating profile:', error)
        } finally {
            setSaving(false)
        }
    }

    const handleLogout = async () => {
        try {
            await signOut()
        } catch (error) {
            console.error('Error signing out:', error)
        }
    }

    if (loading) {
        return <div className="page-container">Loading...</div>
    }

    // Derived avatar initials
    const getInitials = () => {
        if (fullName) {
            return fullName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
        }
        return user.email[0].toUpperCase()
    }

    return (
        <div className="page-container">
            <h1>Your Profile</h1>

            <div className="card" style={{ marginBottom: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '2rem' }}>
                    <div style={{
                        width: '80px',
                        height: '80px',
                        borderRadius: '50%',
                        background: 'var(--primary)',
                        color: 'white',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '2rem',
                        fontWeight: 'bold',
                        marginRight: '1.5rem'
                    }}>
                        {getInitials()}
                    </div>
                    <div>
                        <h2 style={{ margin: 0, marginBottom: '0.5rem' }}>{fullName || 'User'}</h2>
                        <div style={{ color: 'var(--text-muted)' }}>{user.email}</div>
                    </div>
                </div>

                <form onSubmit={updateProfile} className="auth-form" style={{ maxWidth: '500px' }}>
                    <div className="form-group">
                        <label>Full Name</label>
                        <input
                            type="text"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="Enter your full name"
                        />
                    </div>

                    <div className="form-group">
                        <label>Email Address</label>
                        <input
                            type="email"
                            value={user.email}
                            disabled
                            style={{ opacity: 0.7, cursor: 'not-allowed' }}
                        />
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                            Email cannot be changed.
                        </div>
                    </div>

                    <div className="form-group">
                        <label>User ID</label>
                        <div style={{
                            fontFamily: 'monospace',
                            fontSize: '0.875rem',
                            color: 'var(--text-muted)',
                            wordBreak: 'break-all'
                        }}>
                            {user.id}
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Account Created</label>
                        <div style={{ fontSize: '0.875rem', color: 'var(--text)' }}>
                            {new Date(user.created_at).toLocaleDateString(undefined, {
                                year: 'numeric',
                                month: 'long',
                                day: 'numeric'
                            })}
                        </div>
                    </div>

                    {message && (
                        <div className={`error-message`} style={{
                            background: message.type === 'success' ? 'rgba(34, 197, 94, 0.1)' : undefined,
                            color: message.type === 'success' ? 'var(--success)' : undefined
                        }}>
                            {message.text}
                        </div>
                    )}

                    <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                        <button
                            type="submit"
                            className="btn-primary"
                            disabled={saving}
                            style={{ width: 'auto' }}
                        >
                            {saving ? 'Saving...' : 'Save Profile'}
                        </button>
                    </div>
                </form>
            </div>

            <div className="card">
                <h3 style={{ marginTop: 0, color: 'var(--error)' }}>Danger Zone</h3>
                <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
                    Sign out of your account on this device.
                </p>
                <button
                    onClick={handleLogout}
                    className="btn-secondary"
                    style={{
                        borderColor: 'var(--error)',
                        color: 'var(--error)'
                    }}
                >
                    Log Out
                </button>
            </div>
        </div>
    )
}

export default Profile
