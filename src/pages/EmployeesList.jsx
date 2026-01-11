import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../supabaseClient'
import { ROLE_DEFINITIONS } from '../constants/employeeRoles'

const EmployeesList = () => {
    const { user } = useAuth()
    const navigate = useNavigate()
    const [employees, setEmployees] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchEmployees = async () => {
            try {
                const { data, error } = await supabase
                    .from('ai_employees')
                    .select('*')
                    .eq('user_id', user.id)
                    .order('created_at', { ascending: false })
                if (error) throw error
                setEmployees(data)
            } catch (error) {
                console.error(error)
            } finally {
                setLoading(false)
            }
        }
        fetchEmployees()
    }, [user.id])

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

    // Helper function to get role description
    const getRoleDescription = (role) => {
        const roleDef = Object.values(ROLE_DEFINITIONS).find(def => def.role === role)
        return roleDef ? roleDef.description : 'No description available.'
    }

    return (
        <div className="page-container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1>Employees</h1>
                <Link to="/employees/new" className="btn-primary" style={{ width: 'auto', textDecoration: 'none' }}>
                    + Add Employee
                </Link>
            </div>

            {loading ? <p>Loading...</p> : (
                <div className="grid">
                    {employees.map(emp => (
                        <div
                            key={emp.id}
                            className="card"
                            style={{
                                position: 'relative',
                                display: 'flex',
                                flexDirection: 'column',
                                minHeight: '150px',
                                padding: 0,
                                overflow: 'hidden'
                            }}
                        >
                            <Link
                                to={`/employees/${emp.id}`}
                                style={{
                                    textDecoration: 'none',
                                    color: 'inherit',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    flex: 1,
                                    padding: '1.5rem'
                                }}
                            >
                                <h3 style={{ marginBottom: '0.5rem' }}>{emp.name}</h3>
                                <span className="badge" style={{ alignSelf: 'flex-start', marginBottom: '1rem' }}>
                                    {emp.role}
                                </span>
                                <p style={{
                                    flex: 1,
                                    marginBottom: '2rem',
                                    color: 'var(--text-muted)',
                                    fontSize: '0.875rem',
                                    lineHeight: '1.5'
                                }}>
                                    {getRoleDescription(emp.role)}
                                </p>
                            </Link>

                            <button
                                onClick={(e) => handleDelete(e, emp.id)}
                                className="btn-secondary"
                                style={{
                                    backgroundColor: '#ef4444',
                                    color: 'white',
                                    border: 'none',
                                    padding: '0.4rem 0.8rem',
                                    fontSize: '0.75rem',
                                    position: 'absolute',
                                    bottom: '10px',
                                    right: '10px',
                                    zIndex: 10,
                                    width: 'auto'
                                }}
                            >
                                Delete
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}

export default EmployeesList