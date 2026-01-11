import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../supabaseClient'

const TaskNew = () => {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [employees, setEmployees] = useState([])
  const [formData, setFormData] = useState({ employee_id: '', title: '', requirement: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchEmployees = async () => {
      const { data } = await supabase.from('ai_employees').select('*').eq('user_id', user.id)
      setEmployees(data || [])
    }
    fetchEmployees()
  }, [user.id])

  const generateMockResponse = (role, requirement) => {
    const reqLower = requirement.toLowerCase()
    const roleLower = role ? role.toLowerCase() : 'assistant'

    // --- FRONTEND BUILDER LOGIC ---
    if (roleLower.includes('front')) {
      // Specialized Templates for complex known types
      if (reqLower.includes('chart') || reqLower.includes('graph')) {
        return `// src/components/DynamicChart.jsx
import React from 'react';
// Requirement: ${requirement}

const Bar = ({ label, value }) => (
  <div className="flex flex-col items-center mx-2">
    <div className="w-12 bg-blue-500 rounded-t" style={{ height: \`\${value}px\`, minHeight: '10px' }}></div>
    <span className="text-xs mt-1">{label}</span>
  </div>
);

export default function DynamicChart() {
  const data = [
    { label: 'A', value: 50 },
    { label: 'B', value: 80 },
    { label: 'C', value: 30 },
  ];

  return (
    <div className="p-4 border rounded shadow bg-white">
      <h3 className="font-bold mb-4">Chart Visualization</h3>
      <div className="flex items-end h-32 border-b">
        {data.map((d, i) => <Bar key={i} {...d} />)}
      </div>
    </div>
  );
}`
      }

      // Dynamic Component Builder
      const stateHooks = []
      const renderElements = []
      const handlers = []

      // 1. Detect Inputs
      if (reqLower.match(/input|field|enter|type/)) {
        stateHooks.push("const [inputValue, setInputValue] = useState('');")
        renderElements.push(`      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700">Input Value</label>
        <input 
          type="text" 
          value={inputValue} 
          onChange={(e) => setInputValue(e.target.value)}
          className="mt-1 block w-full p-2 border rounded shadow-sm focus:ring-blue-500 focus:border-blue-500" 
          placeholder="Enter text..." 
        />
      </div>`)
      }

      // 2. Detect Lists/Collections
      if (reqLower.match(/list|table|items|collection|rows/)) {
        stateHooks.push("const [items, setItems] = useState(['Item 1', 'Item 2', 'Item 3']);")
        renderElements.push(`      <div className="mb-4">
        <h3 className="font-semibold mb-2">Items List</h3>
        <ul className="bg-gray-50 border rounded divide-y divide-gray-200">
          {items.map((item, index) => (
            <li key={index} className="p-3 hover:bg-gray-100 transition">{item}</li>
          ))}
        </ul>
      </div>`)
      }

      // 3. Detect Actions/Buttons
      if (reqLower.match(/button|add|submit|click|save/)) {
        handlers.push(`  const handleAction = () => {
    console.log('Action triggered');
    if (typeof inputValue !== 'undefined' && typeof setItems !== 'undefined') {
        setItems(prev => [...prev, inputValue]);
        setInputValue('');
    } else {
        alert('Action executed!');
    }
  };`)
        renderElements.push(`      <button 
        onClick={handleAction}
        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
      >
        ${reqLower.includes('add') ? 'Add Item' : reqLower.includes('submit') ? 'Submit' : 'Execute Action'}
      </button>`)
      }

      if (renderElements.length === 0) {
        renderElements.push(`      <div className="p-4 text-gray-500">
        <p>Start implementing: ${requirement}</p>
      </div>`)
      }

      return `// src/components/CustomFeature.jsx
import React, { useState } from 'react';

export default function CustomFeature() {
  ${stateHooks.join('\n  ')}

  ${handlers.join('\n\n  ')}

  return (
    <div className="p-6 bg-white rounded-lg shadow-md max-w-md mx-auto">
      <h2 className="text-xl font-bold mb-4 border-b pb-2">${formData.title || 'Feature Component'}</h2>
${renderElements.join('\n\n')}
    </div>
  );
}`
    }

    // --- BACKEND BUILDER LOGIC ---
    if (roleLower.includes('back') || roleLower.includes('api')) {
      const routes = []

      if (reqLower.includes('get') || reqLower.includes('list') || reqLower.includes('read')) {
        routes.push(`// GET endpoint
router.get('/resource', (req, res) => {
    res.json({ message: "Data retrieved", data: [1, 2, 3] });
});`)
      }

      if (reqLower.includes('post') || reqLower.includes('create') || reqLower.includes('add') || reqLower.includes('save')) {
        routes.push(`// POST endpoint
router.post('/resource', (req, res) => {
    const { data } = req.body;
    if (!data) return res.status(400).json({ error: "Missing data" });
    res.status(201).json({ id: Date.now(), status: "Created" });
});`)
      }

      if (routes.length === 0) {
        routes.push(`// Default endpoint
router.all('*', (req, res) => {
    res.json({ message: "Endpoint active", context: "${requirement}" });
});`)
      }

      return `// server/routes/custom_api.js
const express = require('express');
const router = express.Router();

${routes.join('\n\n')}

module.exports = router;`
    }

    // --- DATABASE BUILDER LOGIC ---
    if (roleLower.includes('database') || roleLower.includes('db')) {
      const words = requirement.split(' ')
      const potentialTableName = words.find(w => w.endsWith('s')) || 'records'

      return `-- schema/${potentialTableName}.sql
CREATE TABLE ${potentialTableName} (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_${potentialTableName}_name ON ${potentialTableName}(name);`
    }

    return `# Script generated for: ${requirement}
def main():
    print("Processing ${requirement}...")
    pass

if __name__ == "__main__":
    main()`
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const assignedEmployee = employees.find(e => e.id === formData.employee_id)
      const role = assignedEmployee ? assignedEmployee.role : "Assistant"
      const mockAiResponse = generateMockResponse(role, formData.requirement)

      const { error } = await supabase
        .from('tasks')
        .insert([{
          user_id: user.id,
          employee_id: formData.employee_id,
          title: formData.title,
          description: formData.requirement,
          ai_response: mockAiResponse
        }])

      if (error) throw error
      navigate('/tasks')
    } catch (error) {
      setError(error.message)
      setLoading(false)
    }
  }

  // Get selected employee for preview
  const selectedEmployee = employees.find(e => e.id === formData.employee_id)

  return (
    <div className="page-container">
      <h1>New Task</h1>
      <div className="auth-card" style={{ maxWidth: '600px', margin: '0' }}>
        {error && <div className="error-message">{error}</div>}
        <form onSubmit={handleSubmit} className="auth-form">

          {/* Employee Selection */}
          <div className="form-group">
            <label>Assign To</label>
            <select
              value={formData.employee_id}
              onChange={(e) => setFormData({ ...formData, employee_id: e.target.value })}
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
              <option value="">Select Employee</option>
              {employees.map(e => (
                <option key={e.id} value={e.id}>
                  {e.name} - {e.role}
                </option>
              ))}
            </select>

            {/* Employee Preview */}
            {selectedEmployee && (
              <div style={{
                marginTop: '0.5rem',
                padding: '0.75rem',
                background: 'var(--surface)',
                borderRadius: 'var(--radius)',
                border: '1px solid #334155'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span className="badge">{selectedEmployee.role}</span>
                  <span style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>
                    {selectedEmployee.name} will handle this task
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Task Title */}
          <div className="form-group">
            <label>Task Title</label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              required
              placeholder="e.g. User Management List"
            />
          </div>

          {/* Task Description */}
          <div className="form-group">
            <label>Task Description</label>
            <textarea
              value={formData.requirement}
              onChange={(e) => setFormData({ ...formData, requirement: e.target.value })}
              style={{
                width: '100%',
                minHeight: '150px',
                padding: '0.75rem',
                borderRadius: 'var(--radius)',
                border: '1px solid #334155',
                background: 'var(--background)',
                color: 'var(--text)',
                fontFamily: 'var(--font-family)',
                resize: 'vertical',
                transition: 'border-color 0.2s'
              }}
              onFocus={(e) => e.target.style.borderColor = 'var(--primary)'}
              onBlur={(e) => e.target.style.borderColor = '#334155'}
              required
              placeholder="E.g. Create a list of users with an add button and an input field for names."
            />
          </div>

          {/* Info Box */}
          <div style={{
            marginTop: '0.5rem',
            padding: '0.75rem',
            fontSize: '0.875rem',
            color: 'var(--text-muted)',
            background: 'rgba(99, 102, 241, 0.05)',
            border: '1px solid rgba(99, 102, 241, 0.2)',
            borderRadius: 'var(--radius)',
            lineHeight: '1.5'
          }}>
            💡 <strong>Tip:</strong> Include keywords like 'input', 'list', 'button', 'chart' for better code generation.
          </div>

          <button type="submit" disabled={loading} className="btn-primary" style={{ marginTop: '1rem' }}>
            {loading ? 'Processing...' : 'Create Task'}
          </button>
        </form>
      </div>
    </div>
  )
}

export default TaskNew