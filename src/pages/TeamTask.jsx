import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useSettings } from '../context/SettingsContext'
import { supabase } from '../supabaseClient'

const TeamTask = () => {
    const { teamId } = useParams()
    const { user } = useAuth()
    const { settings } = useSettings()
    const navigate = useNavigate()

    const [team, setTeam] = useState(null)
    const [loading, setLoading] = useState(true)
    const [executing, setExecuting] = useState(false)
    const [taskData, setTaskData] = useState({ title: '', description: '' })
    const [currentTask, setCurrentTask] = useState(null)
    const [logs, setLogs] = useState([])

    useEffect(() => {
        fetchTeam()
    }, [teamId])

    const fetchTeam = async () => {
        try {
            const { data } = await supabase
                .from('teams')
                .select(`
                    *,
                    project_manager:ai_employees!teams_project_manager_id_fkey(*),
                    team_members(
                        employee:ai_employees(*)
                    )
                `)
                .eq('id', teamId)
                .single()

            setTeam(data)
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    const generateAIResponse = (employee, prompt, context) => {
        // --- INJECT SETTINGS START ---
        const {
            ai_response_style,
            ai_code_style,
            rule_runnable_code,
            rule_best_practices,
            rule_no_explanation
        } = settings;

        let styleInstructions = `\n\n[SYSTEM SETTINGS]\n`;
        if (ai_response_style === 'concise') styleInstructions += `Pace: Concise and to the point.\n`;
        if (ai_response_style === 'detailed') styleInstructions += `Pace: Detailed and explanatory.\n`;

        if (ai_code_style === 'production') styleInstructions += `Code Style: Production-ready, robust, and optimized.\n`;
        if (ai_code_style === 'prototype') styleInstructions += `Code Style: Rapid prototype, focus on speed.\n`;

        if (rule_runnable_code) styleInstructions += `Rule: Code MUST be complete and runnable.\n`;
        if (rule_best_practices) styleInstructions += `Rule: Follow industry best practices strictly.\n`;
        if (rule_no_explanation) styleInstructions += `Rule: Provide code ONLY. Do not chatter.\n`;
        // --- INJECT SETTINGS END ---

        const role = employee.role.toLowerCase()

        if (role.includes('product')) {
            // PM analyzes and coordinates
            if (context.iteration === 0) {
                return `## Analysis ${styleInstructions}
I've analyzed the requirement: "${prompt}"

**Required Components:**
- Frontend: User interface and interactions
- Backend: API endpoints and business logic
- Database: Data schema

**Action Plan:**
1. Frontend Developer: Create UI components
2. Backend Developer: Build API
3. Database Engineer: Design schema

Let's proceed with implementation.`
            } else {
                // Review previous work
                return `## Review of Iteration ${context.iteration}

**Frontend Status:** ${context.hasComponent('frontend') ? '✅ Completed' : '⏳ Pending'}
**Backend Status:** ${context.hasComponent('backend') ? '✅ Completed' : '⏳ Pending'}
**Database Status:** ${context.hasComponent('database') ? '✅ Completed' : '⏳ Pending'}

${context.iteration >= 3 ? '**Decision:** Implementation complete. Ready for delivery.' : '**Decision:** Continue development.'}
`
            }
        }

        if (role.includes('front')) {
            return `// Component: ${taskData.title.replace(/\s+/g, '')}
import React, { useState } from 'react';

export default function ${taskData.title.replace(/\s+/g, '')}() {
  const [data, setData] = useState([]);
  
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">${taskData.title}</h1>
      <div className="space-y-4">
        {/* Implementation for: ${prompt} */}
        <button className="px-4 py-2 bg-blue-600 text-white rounded">
          Action Button
        </button>
      </div>
    </div>
  );
}`
        }

        if (role.includes('back')) {
            return `// API Route: ${taskData.title.replace(/\s+/g, '_').toLowerCase()}
const express = require('express');
const router = express.Router();

// Endpoint for: ${prompt}
router.get('/api/data', async (req, res) => {
    try {
        // Implementation logic
        res.json({ success: true, data: [] });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;`
        }

        if (role.includes('database')) {
            return `-- Schema for: ${taskData.title}
CREATE TABLE ${taskData.title.replace(/\s+/g, '_').toLowerCase()} (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    data JSONB,
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_name ON ${taskData.title.replace(/\s+/g, '_').toLowerCase()}(name);`
        }

        return `Response from ${employee.name}: Working on ${prompt}`
    }


    const executeAgenticTask = async (e) => {
        e.preventDefault()
        setExecuting(true)
        setLogs([])

        try {
            // Create team task
            const { data: newTask, error: taskError } = await supabase
                .from('team_tasks')
                .insert([{
                    user_id: user.id,
                    team_id: teamId,
                    title: taskData.title,
                    description: taskData.description,
                    status: 'in_progress'
                }])
                .select()
                .single()

            if (taskError) throw taskError
            setCurrentTask(newTask)

            const MAX_ITERATIONS = 10
            const conversationHistory = []
            const completedComponents = new Set()

            // Helper for PM context
            const createContext = (iteration) => ({
                iteration,
                hasComponent: (type) => completedComponents.has(type)
            })

            for (let i = 0; i < MAX_ITERATIONS; i++) {
                // 1. PM decides next action
                const pmPrompt = i === 0
                    ? taskData.description
                    : `Review progress and decide next steps. Iteration ${i}.`

                const pmResponse = generateAIResponse(
                    team.project_manager,
                    pmPrompt,
                    createContext(i)
                )

                conversationHistory.push({
                    employee: team.project_manager.name,
                    role: team.project_manager.role,
                    prompt: pmPrompt,
                    response: pmResponse,
                    iteration: i
                })

                // Log PM decision
                await supabase.from('iteration_logs').insert([{
                    team_task_id: newTask.id,
                    iteration_number: i,
                    employee_id: team.project_manager.id,
                    employee_name: team.project_manager.name,
                    employee_role: team.project_manager.role,
                    prompt: pmPrompt,
                    response: pmResponse
                }])

                setLogs(prev => [...prev, {
                    iteration: i,
                    employee: team.project_manager.name,
                    role: team.project_manager.role,
                    type: 'decision',
                    content: pmResponse
                }])

                // Check if PM says we're done
                if (pmResponse.includes('complete') || pmResponse.includes('Ready for delivery') || i >= 3) {
                    // Final iteration - gather all work
                    const finalResults = []

                    for (const member of team.team_members || []) {
                        const emp = member.employee
                        const workPrompt = `Implement your part for: ${taskData.description}`
                        const workResponse = generateAIResponse(emp, workPrompt, createContext(i))

                        finalResults.push({
                            role: emp.role,
                            name: emp.name,
                            code: workResponse
                        })

                        await supabase.from('iteration_logs').insert([{
                            team_task_id: newTask.id,
                            iteration_number: i,
                            employee_id: emp.id,
                            employee_name: emp.name,
                            employee_role: emp.role,
                            prompt: workPrompt,
                            response: workResponse
                        }])

                        setLogs(prev => [...prev, {
                            iteration: i,
                            employee: emp.name,
                            role: emp.role,
                            type: 'work',
                            content: workResponse
                        }])
                    }

                    // Compile final result
                    const finalResult = `# ${taskData.title}\n\n## Project Manager Summary\n${pmResponse}\n\n` +
                        finalResults.map(r => `## ${r.role} (${r.name})\n\`\`\`\n${r.code}\n\`\`\`\n`).join('\n')

                    await supabase
                        .from('team_tasks')
                        .update({
                            status: 'completed',
                            final_result: finalResult,
                            current_iteration: i + 1,
                            completed_at: new Date().toISOString(),
                            conversation_history: conversationHistory
                        })
                        .eq('id', newTask.id)

                    setCurrentTask(prev => ({ ...prev, final_result: finalResult, status: 'completed' }))
                    break
                }

                // 2. Assign work to team members based on PM decision
                const memberToWork = team.team_members?.[i % (team.team_members?.length || 1)]
                if (memberToWork) {
                    const emp = memberToWork.employee
                    const workPrompt = `Work on: ${taskData.description}`
                    const workResponse = generateAIResponse(emp, workPrompt, createContext(i))

                    // Mark this component type as completed
                    if (emp.role.toLowerCase().includes('front')) completedComponents.add('frontend')
                    if (emp.role.toLowerCase().includes('back')) completedComponents.add('backend')
                    if (emp.role.toLowerCase().includes('database')) completedComponents.add('database')

                    conversationHistory.push({
                        employee: emp.name,
                        role: emp.role,
                        prompt: workPrompt,
                        response: workResponse,
                        iteration: i
                    })

                    await supabase.from('iteration_logs').insert([{
                        team_task_id: newTask.id,
                        iteration_number: i,
                        employee_id: emp.id,
                        employee_name: emp.name,
                        employee_role: emp.role,
                        prompt: workPrompt,
                        response: workResponse
                    }])

                    setLogs(prev => [...prev, {
                        iteration: i,
                        employee: emp.name,
                        role: emp.role,
                        type: 'work',
                        content: workResponse
                    }])
                }

                // Small delay for UI updates
                await new Promise(resolve => setTimeout(resolve, 500))
            }

        } catch (error) {
            console.error('Execution error:', error)
            alert('Error executing task')
        } finally {
            setExecuting(false)
        }
    }

    if (loading) return <div className="page-container"><p>Loading...</p></div>

    return (
        <div className="page-container">
            <button onClick={() => navigate('/company')} className="btn-secondary" style={{ marginBottom: '1rem' }}>
                ← Back to Teams
            </button>

            <h1>{team.name} - New Task</h1>

            <div className="card" style={{ marginBottom: '2rem' }}>
                <h2 style={{ marginTop: 0 }}>Team Composition</h2>
                <div style={{ marginBottom: '1rem' }}>
                    <strong>Project Manager:</strong> {team.project_manager.name}
                </div>
                <div>
                    <strong>Team Members:</strong>{' '}
                    {team.team_members?.map(m => m.employee.name).join(', ') || 'None'}
                </div>
            </div>

            {!currentTask && (
                <div className="card">
                    <h2 style={{ marginTop: 0 }}>Assign Agentic Task</h2>
                    <form onSubmit={executeAgenticTask} className="auth-form">
                        <div className="form-group">
                            <label>Task Title</label>
                            <input
                                type="text"
                                value={taskData.title}
                                onChange={(e) => setTaskData({ ...taskData, title: e.target.value })}
                                placeholder="e.g. User Management System"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Task Description</label>
                            <textarea
                                value={taskData.description}
                                onChange={(e) => setTaskData({ ...taskData, description: e.target.value })}
                                placeholder="Describe what you want the team to build..."
                                required
                                style={{
                                    width: '100%',
                                    minHeight: '120px',
                                    padding: '0.75rem',
                                    borderRadius: 'var(--radius)',
                                    border: '1px solid #334155',
                                    background: 'var(--background)',
                                    color: 'var(--text)',
                                    fontFamily: 'var(--font-family)'
                                }}
                            />
                        </div>

                        <div style={{
                            padding: '1rem',
                            background: 'rgba(99, 102, 241, 0.1)',
                            borderRadius: 'var(--radius)',
                            marginBottom: '1rem'
                        }}>
                            <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                                <strong>How it works:</strong>
                                <ul style={{ marginTop: '0.5rem', paddingLeft: '1.5rem' }}>
                                    <li>Project Manager analyzes the task</li>
                                    <li>Team members are assigned work iteratively</li>
                                    <li>PM reviews progress each iteration</li>
                                    <li>Process continues until PM approves completion</li>
                                    <li>Maximum 10 iterations</li>
                                </ul>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="btn-primary"
                            disabled={executing}
                        >
                            {executing ? 'Executing...' : 'Start Agentic Execution'}
                        </button>
                    </form>
                </div>
            )}

            {/* Live Execution Logs */}
            {logs.length > 0 && (
                <div className="card" style={{ marginTop: '2rem' }}>
                    <h2>Execution Log</h2>
                    <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                        {logs.map((log, idx) => (
                            <div
                                key={idx}
                                style={{
                                    padding: '1rem',
                                    marginBottom: '1rem',
                                    background: log.type === 'decision'
                                        ? 'rgba(99, 102, 241, 0.1)'
                                        : 'var(--background)',
                                    border: '1px solid #334155',
                                    borderRadius: 'var(--radius)'
                                }}
                            >
                                <div style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    marginBottom: '0.5rem'
                                }}>
                                    <div>
                                        <strong>{log.employee}</strong>
                                        <span className="badge" style={{ marginLeft: '0.5rem' }}>
                                            {log.role}
                                        </span>
                                    </div>
                                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                        Iteration {log.iteration + 1}
                                    </span>
                                </div>
                                <pre style={{
                                    whiteSpace: 'pre-wrap',
                                    fontSize: '0.875rem',
                                    margin: 0,
                                    fontFamily: 'monospace'
                                }}>
                                    {log.content}
                                </pre>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Final Result */}
            {currentTask?.final_result && (
                <div className="card" style={{ marginTop: '2rem' }}>
                    <h2>✅ Final Result</h2>
                    <pre style={{
                        whiteSpace: 'pre-wrap',
                        background: 'var(--background)',
                        padding: '1rem',
                        borderRadius: 'var(--radius)',
                        overflow: 'auto',
                        maxHeight: '500px'
                    }}>
                        {currentTask.final_result}
                    </pre>
                    <button
                        onClick={() => {
                            navigator.clipboard.writeText(currentTask.final_result)
                            alert('Copied to clipboard!')
                        }}
                        className="btn-primary"
                        style={{ marginTop: '1rem' }}
                    >
                        Copy Result
                    </button>
                </div>
            )}
        </div>
    )
}

export default TeamTask