import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../supabaseClient'
import { ROLE_DEFINITIONS } from '../constants/employeeRoles'

const EmployeeDetail = () => {
    const { id } = useParams()
    const navigate = useNavigate()
    const [employee, setEmployee] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchEmployee = async () => {
            const { data, error } = await supabase
                .from('ai_employees')
                .select('*')
                .eq('id', id)
                .single()

            if (error) {
                console.error('Error fetching employee:', error)
            }

            setEmployee(data)
            setLoading(false)
        }
        fetchEmployee()
    }, [id])

    const handleDelete = async (e, id) => {
        if (e) {
            e.preventDefault()
            e.stopPropagation()
        }

        if (!window.confirm('Are you sure you want to delete this employee?')) return

        try {
            // Check if employee is a PM of any team
            const { data: pmTeams } = await supabase
                .from('teams')
                .select('name')
                .eq('project_manager_id', id)

            if (pmTeams && pmTeams.length > 0) {
                const teamNames = pmTeams.map(t => t.name).join(', ')
                alert(`Cannot delete this employee because they are the Project Manager of: ${teamNames}.\nPlease reassign the Project Manager role or delete the team first.`)
                return
            }

            // Delete team memberships first
            await supabase
                .from('team_members')
                .delete()
                .eq('employee_id', id)

            // Delete the employee
            const { error } = await supabase
                .from('ai_employees')
                .delete()
                .eq('id', id)

            if (error) throw error

            // Update UI
            if (typeof setEmployees === 'function') {
                setEmployees(employees.filter(emp => emp.id !== id))
            } else {
                navigate('/employees')
            }
        } catch (error) {
            console.error('Error deleting employee:', error)
            alert(`Error deleting employee: ${error.message}`)
        }
    }

    if (loading) {
        return (
            <div className="page-container">
                <div className="card">
                    <p>Loading...</p>
                </div>
            </div>
        )
    }

    if (!employee) {
        return (
            <div className="page-container">
                <div className="card">
                    <p>Employee not found.</p>
                </div>
            </div>
        )
    }

    // Find the role definition that matches the employee's role
    const roleDef = Object.values(ROLE_DEFINITIONS).find(def => def.role === employee.role)
    const description = roleDef ? roleDef.description : 'No description available for this role.'
    const roleTitle = employee.role // ✅ Database'den gelen rol ismi

    return (
        <div className="page-container">
            {/* Main Card */}
            <div className="card" style={{ marginBottom: '2rem' }}>
                {/* Header with Name and Delete Button */}
                <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    marginBottom: '2rem',
                    paddingBottom: '1rem',
                    borderBottom: '1px solid #334155'
                }}>
                    <div>
                        <h1 style={{
                            margin: '0 0 0.5rem 0',
                            fontSize: '2rem',
                            color: 'var(--text)'
                        }}>
                            {employee.name}
                        </h1>
                        <span className="badge">{roleTitle}</span> {/* ✅ Rol gösteriliyor */}
                    </div>
                    <button
                        onClick={handleDelete}
                        style={{
                            padding: '0.5rem 1rem',
                            borderRadius: 'var(--radius)',
                            border: 'none',
                            background: 'var(--error)',
                            color: 'white',
                            cursor: 'pointer',
                            fontSize: '0.875rem',
                            fontWeight: '600'
                        }}
                        onMouseOver={(e) => e.target.style.opacity = '0.9'}
                        onMouseOut={(e) => e.target.style.opacity = '1'}
                    >
                        Delete Employee
                    </button>
                </div>

                {/* About Section */}
                <div style={{ marginBottom: '2rem' }}>
                    <h2 style={{
                        fontSize: '1.25rem',
                        marginBottom: '0.75rem',
                        color: 'var(--text)'
                    }}>
                        About This Role
                    </h2>
                    <p style={{
                        color: 'var(--text-muted)',
                        lineHeight: '1.8',
                        margin: 0
                    }}>
                        {description} {/* ✅ ROLE_DEFINITIONS'tan gelen description */}
                    </p>
                </div>

                {/* Metadata Grid */}
                <div style={{
                    borderTop: '1px solid #334155',
                    paddingTop: '1rem',
                    marginTop: '1rem'
                }}>
                    <h3 style={{
                        fontSize: '1rem',
                        marginBottom: '1rem',
                        color: 'var(--text-muted)',
                        fontWeight: '600'
                    }}>
                        Details
                    </h3>
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gap: '1rem',
                        fontSize: '0.875rem'
                    }}>
                        <div>
                            <span style={{ color: 'var(--text-muted)' }}>Employee ID:</span>
                            <p style={{
                                margin: '0.25rem 0 0 0',
                                color: 'var(--text)',
                                fontFamily: 'monospace',
                                fontSize: '0.75rem'
                            }}>
                                {employee.id}
                            </p>
                        </div>
                        <div>
                            <span style={{ color: 'var(--text-muted)' }}>Created:</span>
                            <p style={{ margin: '0.25rem 0 0 0', color: 'var(--text)' }}>
                                {new Date(employee.created_at).toLocaleDateString('en-US', {
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric'
                                })}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Action Buttons */}
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-start' }}>
                <button
                    onClick={() => navigate('/employees')}
                    className="btn-secondary"
                >
                    ← Back to Employees
                </button>
                <button
                    onClick={() => navigate(`/employees/${id}/edit`)}
                    className="btn-primary"
                    style={{ width: 'auto', padding: '0.5rem 1rem' }}
                >
                    Edit Employee
                </button>
            </div>
        </div>
    )
}

export default EmployeeDetail