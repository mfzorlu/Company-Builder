import React, { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { supabase } from '../supabaseClient'

const TaskDetail = () => {
    const { id } = useParams()
    const [task, setTask] = useState(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchTask = async () => {
            const { data } = await supabase
                .from('tasks')
                .select('*')
                .eq('id', id)
                .single()
            setTask(data)
            setLoading(false)
        }
        fetchTask()
    }, [id])

    if (loading) return <div className="page-container">Loading...</div>
    if (!task) return <div className="page-container">Task not found.</div>

    return (
        <div className="page-container">
            <h1>{task.title}</h1>
            <div style={{ marginBottom: '2rem', color: '#94a3b8' }}>
                Created: {new Date(task.created_at).toLocaleDateString()}
            </div>

            <section style={{ marginBottom: '2rem' }}>
                <h3>Description</h3>
                <p>{task.description}</p>
            </section>

            <section className="card" style={{ borderLeft: '3px solid #6366f1' }}>
                <h3 style={{ color: '#818cf8', marginTop: 0 }}>AI Response</h3>
                <div style={{ whiteSpace: 'pre-wrap', fontFamily: 'monospace', background: '#0f172a', padding: '1rem', borderRadius: '4px' }}>
                    {task.ai_response}
                </div>
            </section>
        </div>
    )
}

export default TaskDetail
