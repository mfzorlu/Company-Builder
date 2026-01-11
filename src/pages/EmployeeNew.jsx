import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../supabaseClient'
import { ROLE_DEFINITIONS } from '../constants/employeeRoles'

const EmployeeNew = () => {
    const { user } = useAuth()
    const navigate = useNavigate()
    const [name, setName] = useState('')
    const [roleKey, setRoleKey] = useState('frontend')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState(null)

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        try {
            const selectedRole = ROLE_DEFINITIONS[roleKey]
            const { error } = await supabase
                .from('ai_employees')
                .insert([{
                    user_id: user.id,
                    name: name,
                    role: selectedRole.role,
                    system_prompt: selectedRole.system_prompt
                }])
            if (error) throw error
            navigate('/employees')
        } catch (error) {
            setError(error.message)
            setLoading(false)
        }
    }

    return (
        <div className="page-container">
            <h1>New Employee</h1>
            <div className="auth-card" style={{ maxWidth: '600px', margin: '0' }}>
                {error && <div className="error-message">{error}</div>}
                <form onSubmit={handleSubmit} className="auth-form">
                    <div className="form-group">
                        <label>Employee Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                            placeholder="e.g. Alex"
                        />
                    </div>

                    <div className="form-group">
                        <label>Role</label>
                        <select
                            value={roleKey}
                            onChange={(e) => setRoleKey(e.target.value)}
                            required
                            style={{
                                width: '100%',
                                padding: '0.75rem',
                                borderRadius: 'var(--radius)',
                                border: '1px solid #334155',
                                background: 'var(--background)',
                                color: 'var(--text)',
                                fontSize: '1rem',
                                cursor: 'pointer',
                                transition: 'border-color 0.2s',
                                fontFamily: 'var(--font-family)'
                            }}
                            onFocus={(e) => e.target.style.borderColor = 'var(--primary)'}
                            onBlur={(e) => e.target.style.borderColor = '#334155'}
                        >
                            <option value="frontend">🎨 Front-End Developer</option>
                            <option value="backend">⚙️ Back-End Developer</option>
                            <option value="database">💾 Database Engineer</option>
                            <option value="devops">🚀 DevOps Engineer</option>
                            <option value="qa">✅ QA Engineer</option>
                            <option value="uiux">🎯 UI/UX Designer</option>
                            <option value="product">📊 Project Manager</option>
                        </select>
                    </div>

                    {/* Role Description Preview */}
                    <div style={{
                        background: 'var(--surface)',
                        padding: '1rem',
                        borderRadius: 'var(--radius)',
                        border: '1px solid #334155',
                        marginTop: '0.5rem'
                    }}>
                        <p style={{
                            fontSize: '0.875rem',
                            color: 'var(--text-muted)',
                            margin: 0,
                            lineHeight: '1.6'
                        }}>
                            <strong style={{ color: 'var(--primary)' }}>About this role:</strong>
                            <br />
                            {ROLE_DEFINITIONS[roleKey].description}
                        </p>
                    </div>

                    <button type="submit" disabled={loading} className="btn-primary">
                        {loading ? 'Creating...' : 'Hire Employee'}
                    </button>
                </form>
            </div>
        </div>
    )
}

export default EmployeeNew