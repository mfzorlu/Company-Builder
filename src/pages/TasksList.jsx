import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../supabaseClient'

const TasksList = () => {
    const { user } = useAuth()
    const [tasks, setTasks] = useState([])
    const [employees, setEmployees] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchData = async () => {
            try {
                const taskReq = supabase.from('tasks').select('*').eq('user_id', user.id).order('created_at', { ascending: false })
                const empReq = supabase.from('ai_employees').select('id, name').eq('user_id', user.id)

                const [taskRes, empRes] = await Promise.all([taskReq, empReq])

                setTasks(taskRes.data || [])
                setEmployees(empRes.data || [])
            } catch (error) {
                console.error(error)
            } finally {
                setLoading(false)
            }
        }
        fetchData()
    }, [user.id])

    const getEmpName = (id) => employees.find(e => e.id === id)?.name || 'Unknown'

    return (
        <div className="page-container">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <h1>Tasks</h1>
                <Link to="/tasks/new" className="btn-primary" style={{ width: 'auto', textDecoration: 'none' }}>
                    + New Task
                </Link>
            </div>

            {loading ? <p>Loading...</p> : (
                <div className="grid">
                    {tasks.map(task => (
                        <Link to={`/tasks/${task.id}`} key={task.id} className="card" style={{ textDecoration: 'none', color: 'inherit' }}>
                            <h3>{task.title}</h3>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', color: '#94a3b8', marginBottom: '0.5rem' }}>
                                <span>Assigned to: {getEmpName(task.employee_id)}</span>
                                <span>{new Date(task.created_at).toLocaleDateString()}</span>
                            </div>
                            <p>{task.description.substring(0, 100)}...</p>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    )
}

export default TasksList
