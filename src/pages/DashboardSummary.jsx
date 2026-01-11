import React, { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../supabaseClient'
import { Link } from 'react-router-dom'

const DashboardSummary = () => {
    const { user } = useAuth()
    const [stats, setStats] = useState({ employees: 0, tasks: 0 })
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchStats = async () => {
            const empReq = supabase.from('ai_employees').select('*', { count: 'exact', head: true }).eq('user_id', user.id)
            const taskReq = supabase.from('tasks').select('*', { count: 'exact', head: true }).eq('user_id', user.id)

            const [empRes, taskRes] = await Promise.all([empReq, taskReq])

            setStats({
                employees: empRes.count || 0,
                tasks: taskRes.count || 0
            })
            setLoading(false)
        }
        fetchStats()
    }, [user.id])

    return (
        <div className="page-container">
            <h1>Dashboard</h1>
            <p className="auth-subtitle">Welcome back, {user.email}</p>

            <div className="grid">
                <Link to="/employees" className="card" style={{ textDecoration: 'none', color: 'inherit', textAlign: 'center' }}>
                    <h2 style={{ fontSize: '3rem', margin: '1rem 0', color: '#6366f1' }}>{loading ? '-' : stats.employees}</h2>
                    <h3>Active Employees</h3>
                </Link>
                <Link to="/tasks" className="card" style={{ textDecoration: 'none', color: 'inherit', textAlign: 'center' }}>
                    <h2 style={{ fontSize: '3rem', margin: '1rem 0', color: '#22c55e' }}>{loading ? '-' : stats.tasks}</h2>
                    <h3>Completed Tasks</h3>
                </Link>
            </div>
        </div>
    )
}

export default DashboardSummary
