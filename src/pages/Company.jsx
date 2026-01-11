import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../supabaseClient'

const Company = () => {
    const { user } = useAuth()
    const navigate = useNavigate()
    const [teams, setTeams] = useState([])
    const [employees, setEmployees] = useState([])
    const [loading, setLoading] = useState(true)
    const [showCreateForm, setShowCreateForm] = useState(false)

    // Form state
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        project_manager_id: '',
        selected_members: []
    })

    useEffect(() => {
        fetchData()
    }, [user.id])

    const fetchData = async () => {
        try {
            // Fetch employees
            const { data: empData } = await supabase
                .from('ai_employees')
                .select('*')
                .eq('user_id', user.id)
            setEmployees(empData || [])

            // Fetch teams with members
            const { data: teamsData } = await supabase
                .from('teams')
                .select(`
                    *,
                    project_manager:ai_employees!teams_project_manager_id_fkey(id, name, role),
                    team_members(
                        employee:ai_employees(id, name, role)
                    )
                `)
                .eq('user_id', user.id)

            setTeams(teamsData || [])
        } catch (error) {
            console.error('Error fetching data:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleCreateTeam = async (e) => {
        e.preventDefault()

        // Validate PM is selected
        if (!formData.project_manager_id) {
            alert('Please select a Project Manager')
            return
        }

        // Check if PM is actually a PM
        const pm = employees.find(e => e.id === formData.project_manager_id)
        if (!pm || !pm.role.includes('Project Manager')) {
            alert('Selected employee must be a Project Manager')
            return
        }

        try {
            // Create team
            const { data: newTeam, error: teamError } = await supabase
                .from('teams')
                .insert([{
                    user_id: user.id,
                    name: formData.name,
                    description: formData.description,
                    project_manager_id: formData.project_manager_id
                }])
                .select()
                .single()

            if (teamError) {
                console.error('Team creation error:', teamError) // ✅ Detaylı hata
                throw teamError
            }

            // Add team members
            const members = formData.selected_members.map(empId => ({
                team_id: newTeam.id,
                employee_id: empId,
                role_in_team: employees.find(e => e.id === empId)?.role
            }))

            if (members.length > 0) {
                const { error: membersError } = await supabase
                    .from('team_members')
                    .insert(members)

                if (membersError) {
                    console.error('Members error:', membersError) // ✅ Detaylı hata
                    throw membersError
                }
            }

            // Reset form and refresh
            setFormData({
                name: '',
                description: '',
                project_manager_id: '',
                selected_members: []
            })
            setShowCreateForm(false)
            fetchData()
        } catch (error) {
            console.error('Error creating team:', error) // ✅ Ana hata
            alert(`Error creating team: ${error.message}`) // ✅ Kullanıcıya mesaj göster
        }
    }

    const handleDeleteTeam = async (teamId) => {
        if (!window.confirm('Are you sure you want to delete this team? This will also delete all associated tasks.')) return

        try {
            // CASCADE sayesinde team_tasks ve team_members otomatik silinecek
            const { error } = await supabase
                .from('teams')
                .delete()
                .eq('id', teamId)

            if (error) throw error
            fetchData()
        } catch (error) {
            console.error('Error deleting team:', error)
            alert(`Error deleting team: ${error.message}`)
        }
    }

    const toggleMemberSelection = (empId) => {
        setFormData(prev => ({
            ...prev,
            selected_members: prev.selected_members.includes(empId)
                ? prev.selected_members.filter(id => id !== empId)
                : [...prev.selected_members, empId]
        }))
    }

    const projectManagers = employees.filter(e => e.role.includes('Project Manager'))
    const nonPMs = employees.filter(e => !e.role.includes('Project Manager'))

    if (loading) return <div className="page-container"><p>Loading...</p></div>

    return (
        <div className="page-container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1>AI Teams</h1>
                <button
                    onClick={() => setShowCreateForm(!showCreateForm)}
                    className="btn-primary"
                    style={{ width: 'auto' }}
                >
                    {showCreateForm ? 'Cancel' : '+ Create Team'}
                </button>
            </div>

            {/* Create Team Form */}
            {showCreateForm && (
                <div className="card" style={{ marginBottom: '2rem' }}>
                    <h2 style={{ marginTop: 0 }}>Create New Team</h2>
                    <form onSubmit={handleCreateTeam} className="auth-form">
                        <div className="form-group">
                            <label>Team Name</label>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                placeholder="e.g. Frontend Development Team"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Description</label>
                            <textarea
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                placeholder="What will this team work on?"
                                style={{
                                    width: '100%',
                                    minHeight: '80px',
                                    padding: '0.75rem',
                                    borderRadius: 'var(--radius)',
                                    border: '1px solid #334155',
                                    background: 'var(--background)',
                                    color: 'var(--text)',
                                    fontFamily: 'var(--font-family)'
                                }}
                            />
                        </div>

                        <div className="form-group">
                            <label>Project Manager (Required)</label>
                            <select
                                value={formData.project_manager_id}
                                onChange={(e) => setFormData({ ...formData, project_manager_id: e.target.value })}
                                required
                                style={{
                                    width: '100%',
                                    padding: '0.75rem',
                                    borderRadius: 'var(--radius)',
                                    border: '1px solid #334155',
                                    background: 'var(--background)',
                                    color: 'var(--text)',
                                    cursor: 'pointer'
                                }}
                            >
                                <option value="">Select Project Manager</option>
                                {projectManagers.map(pm => (
                                    <option key={pm.id} value={pm.id}>
                                        {pm.name}
                                    </option>
                                ))}
                            </select>
                            {projectManagers.length === 0 && (
                                <p style={{ fontSize: '0.875rem', color: 'var(--error)', marginTop: '0.5rem' }}>
                                    You need to create a Project Manager employee first!
                                </p>
                            )}
                        </div>

                        <div className="form-group">
                            <label>Team Members (Optional)</label>
                            <div style={{
                                border: '1px solid #334155',
                                borderRadius: 'var(--radius)',
                                padding: '1rem',
                                background: 'var(--background)',
                                maxHeight: '200px',
                                overflowY: 'auto'
                            }}>
                                {nonPMs.length === 0 ? (
                                    <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                                        No other employees available
                                    </p>
                                ) : (
                                    nonPMs.map(emp => (
                                        <label
                                            key={emp.id}
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                padding: '0.5rem',
                                                cursor: 'pointer',
                                                borderRadius: '4px',
                                                transition: 'background 0.2s'
                                            }}
                                            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(99, 102, 241, 0.1)'}
                                            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                                        >
                                            <input
                                                type="checkbox"
                                                checked={formData.selected_members.includes(emp.id)}
                                                onChange={() => toggleMemberSelection(emp.id)}
                                                style={{ marginRight: '0.75rem' }}
                                            />
                                            <div>
                                                <div style={{ fontWeight: '500' }}>{emp.name}</div>
                                                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                                    {emp.role}
                                                </div>
                                            </div>
                                        </label>
                                    ))
                                )}
                            </div>
                        </div>

                        <button type="submit" className="btn-primary">
                            Create Team
                        </button>
                    </form>
                </div>
            )}

            {/* Teams List */}
            {teams.length === 0 ? (
                <div className="card">
                    <p style={{ color: 'var(--text-muted)', textAlign: 'center' }}>
                        No teams created yet. Create your first AI team to get started!
                    </p>
                </div>
            ) : (
                <div className="grid">
                    {teams.map(team => (
                        <div key={team.id} className="card">
                            <div style={{ marginBottom: '1rem' }}>
                                <h3 style={{ margin: '0 0 0.5rem 0' }}>{team.name}</h3>
                                <p style={{
                                    fontSize: '0.875rem',
                                    color: 'var(--text-muted)',
                                    margin: '0 0 1rem 0'
                                }}>
                                    {team.description}
                                </p>
                            </div>

                            <div style={{ marginBottom: '1rem' }}>
                                <div style={{
                                    fontSize: '0.75rem',
                                    color: 'var(--text-muted)',
                                    marginBottom: '0.25rem'
                                }}>
                                    PROJECT MANAGER
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                    <span className="badge">{team.project_manager.role}</span>
                                    <span>{team.project_manager.name}</span>
                                </div>
                            </div>

                            {team.team_members && team.team_members.length > 0 && (
                                <div style={{ marginBottom: '1rem' }}>
                                    <div style={{
                                        fontSize: '0.75rem',
                                        color: 'var(--text-muted)',
                                        marginBottom: '0.5rem'
                                    }}>
                                        TEAM MEMBERS ({team.team_members.length})
                                    </div>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                                        {team.team_members.map(member => (
                                            <div
                                                key={member.employee.id}
                                                style={{
                                                    fontSize: '0.75rem',
                                                    padding: '0.25rem 0.5rem',
                                                    background: 'var(--background)',
                                                    borderRadius: '4px',
                                                    border: '1px solid #334155'
                                                }}
                                            >
                                                {member.employee.name}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div style={{ display: 'flex', gap: '0.5rem', marginTop: 'auto' }}>
                                <button
                                    onClick={() => navigate(`/company/teams/${team.id}/task`)}
                                    className="btn-primary"
                                    style={{ flex: 1, padding: '0.5rem' }}
                                >
                                    Assign Task
                                </button>
                                <button
                                    onClick={() => handleDeleteTeam(team.id)}
                                    className="btn-secondary"
                                    style={{
                                        padding: '0.5rem 1rem',
                                        background: 'var(--error)',
                                        color: 'white',
                                        border: 'none'
                                    }}
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}

export default Company