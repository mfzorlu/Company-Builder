import React, { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useSettings } from '../context/SettingsContext'

const Settings = () => {
    const { user } = useAuth()
    const { settings, updateSettings, loading } = useSettings()
    const [savedId, setSavedId] = useState(null)

    const handleChange = (key, value) => {
        updateSettings({ [key]: value })
        // Show temporary saved indicator
        const id = Date.now()
        setSavedId(id)
        setTimeout(() => {
            setSavedId(prev => prev === id ? null : prev)
        }, 2000)
    }

    if (loading) return <div className="page-container"><p>Loading settings...</p></div>

    return (
        <div className="page-container" style={{ position: 'relative' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                <h1>Settings</h1>
                {savedId && (
                    <span style={{ color: 'var(--success)', fontWeight: '600' }}>
                        ✓ Saved
                    </span>
                )}
            </div>

            {/* 1. Company Section */}
            <div className="card" style={{ marginBottom: '2rem' }}>
                <h2 style={{ marginTop: 0 }}>Company</h2>
                <div className="form-group">
                    <label>Company Name</label>
                    <input
                        type="text"
                        value={settings.company_name || ''}
                        onChange={(e) => handleChange('company_name', e.target.value)}
                        placeholder="e.g. Acme AI Corp"
                        style={{
                            width: '100%',
                            padding: '0.75rem',
                            borderRadius: 'var(--radius)',
                            border: '1px solid #334155',
                            background: 'var(--background)',
                            color: 'var(--text)'
                        }}
                    />
                </div>
            </div>

            {/* 2. Appearance Section */}
            <div className="card" style={{ marginBottom: '2rem' }}>
                <h2 style={{ marginTop: 0 }}>Appearance</h2>
                <div className="grid" style={{ gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                    <div className="form-group">
                        <label>Theme</label>
                        <select
                            value={settings.theme}
                            onChange={(e) => handleChange('theme', e.target.value)}
                            className="input-select"
                        >
                            <option value="dark">Dark</option>
                            <option value="light">Light</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label>Code Font Size</label>
                        <select
                            value={settings.code_font_size}
                            onChange={(e) => handleChange('code_font_size', e.target.value)}
                            className="input-select"
                        >
                            <option value="sm">Small</option>
                            <option value="md">Medium</option>
                            <option value="lg">Large</option>
                        </select>
                    </div>
                    <div className="form-group" style={{ display: 'flex', alignItems: 'center', paddingTop: '1.5rem' }}>
                        <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                            <input
                                type="checkbox"
                                checked={settings.compact_mode}
                                onChange={(e) => handleChange('compact_mode', e.target.checked)}
                                style={{ marginRight: '0.5rem', width: '1.2rem', height: '1.2rem' }}
                            />
                            Compact Mode
                        </label>
                    </div>
                </div>
            </div>

            {/* 3. AI Behavior Section */}
            <div className="card" style={{ marginBottom: '2rem' }}>
                <h2 style={{ marginTop: 0 }}>AI Behavior</h2>
                <div className="grid" style={{ gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem' }}>
                    <div className="form-group">
                        <label>Response Style</label>
                        <select
                            value={settings.ai_response_style}
                            onChange={(e) => handleChange('ai_response_style', e.target.value)}
                            className="input-select"
                        >
                            <option value="concise">Concise</option>
                            <option value="balanced">Balanced</option>
                            <option value="detailed">Detailed</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label>Code Style</label>
                        <select
                            value={settings.ai_code_style}
                            onChange={(e) => handleChange('ai_code_style', e.target.value)}
                            className="input-select"
                        >
                            <option value="clean">Clean (Understandable)</option>
                            <option value="production">Production (Optimized)</option>
                            <option value="prototype">Prototype (Fast)</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label>Output Format</label>
                        <select
                            value={settings.ai_output_format}
                            onChange={(e) => handleChange('ai_output_format', e.target.value)}
                            className="input-select"
                        >
                            <option value="code_only">Code Only</option>
                            <option value="code_plus_explanation">Code + Explanation</option>
                            <option value="architecture_first">Architecture First</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* 4. Global AI Rules Section */}
            <div className="card">
                <h2 style={{ marginTop: 0 }}>Global AI Rules</h2>
                <div style={{ display: 'grid', gap: '1rem' }}>
                    <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                        <input
                            type="checkbox"
                            checked={settings.rule_runnable_code}
                            onChange={(e) => handleChange('rule_runnable_code', e.target.checked)}
                            style={{ marginRight: '0.75rem', width: '1.2rem', height: '1.2rem' }}
                        />
                        <span>
                            <strong>Always generate runnable code</strong>
                            <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>AI will ensure all code snippets are complete and runnable.</div>
                        </span>
                    </label>

                    <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                        <input
                            type="checkbox"
                            checked={settings.rule_best_practices}
                            onChange={(e) => handleChange('rule_best_practices', e.target.checked)}
                            style={{ marginRight: '0.75rem', width: '1.2rem', height: '1.2rem' }}
                        />
                        <span>
                            <strong>Prefer best practices</strong>
                            <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>AI will prioritize modern patterns and security best practices.</div>
                        </span>
                    </label>

                    <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                        <input
                            type="checkbox"
                            checked={settings.rule_no_explanation}
                            onChange={(e) => handleChange('rule_no_explanation', e.target.checked)}
                            style={{ marginRight: '0.75rem', width: '1.2rem', height: '1.2rem' }}
                        />
                        <span>
                            <strong>Do not explain unless explicitly asked</strong>
                            <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>AI output will be minimal and focused strictly on the result.</div>
                        </span>
                    </label>
                </div>
            </div>

            <style>{`
                .input-select {
                    width: 100%;
                    padding: 0.75rem;
                    border-radius: var(--radius);
                    border: 1px solid #334155;
                    background: var(--background);
                    color: var(--text);
                    cursor: pointer;
                }
            `}</style>
        </div>
    )
}

export default Settings
