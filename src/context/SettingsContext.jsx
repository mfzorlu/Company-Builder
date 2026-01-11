import React, { createContext, useContext, useState, useEffect } from 'react'
import { supabase } from '../supabaseClient'
import { useAuth } from './AuthContext'

const SettingsContext = createContext()

export const useSettings = () => useContext(SettingsContext)

export const SettingsProvider = ({ children }) => {
    const { user } = useAuth()
    const [settings, setSettings] = useState({
        company_name: '',
        theme: 'dark',
        compact_mode: false,
        code_font_size: 'md',
        ai_response_style: 'balanced',
        ai_code_style: 'clean',
        ai_output_format: 'code_plus_explanation',
        rule_runnable_code: true,
        rule_best_practices: true,
        rule_no_explanation: false
    })
    const [loading, setLoading] = useState(true)

    // Load settings on mount
    useEffect(() => {
        if (user) {
            fetchSettings()
        }
    }, [user])

    // Apply side effects (Theme, Body classes)
    useEffect(() => {
        // Theme
        if (settings.theme === 'light') {
            document.body.classList.add('light-theme')
            document.body.classList.remove('dark-theme')
        } else {
            document.body.classList.add('dark-theme')
            document.body.classList.remove('light-theme')
        }

        // Compact Mode
        if (settings.compact_mode) {
            document.body.classList.add('compact-mode')
        } else {
            document.body.classList.remove('compact-mode')
        }

    }, [settings.theme, settings.compact_mode])

    const fetchSettings = async () => {
        try {
            const { data, error } = await supabase
                .from('user_settings')
                .select('*')
                .eq('user_id', user.id)
                .single()

            if (data) {
                setSettings(data)
            } else if (error && error.code !== 'PGRST116') {
                console.error('Error fetching settings:', error)
            } else {
                // If no settings exist, insert defaults (simulated here or handled by logic)
                // We rely on the initial state being the default, but we could insert if missing.
                // For robustness, let's insert if missing so we have a row.
                const defaultSettings = {
                    user_id: user.id,
                    ...settings
                }
                // Don't await this blocking if not needed, but good to have row.
                await supabase.from('user_settings').insert([defaultSettings])
            }
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    const updateSettings = async (newSettingsPart) => {
        // Optimistic update
        const newSettings = { ...settings, ...newSettingsPart }
        setSettings(newSettings)

        if (!user) return

        try {
            const { error } = await supabase
                .from('user_settings')
                .update(newSettingsPart)
                .eq('user_id', user.id)

            if (error) throw error
        } catch (error) {
            console.error('Error updating settings:', error)
            // Revert state if needed, simplified for now
        }
    }

    return (
        <SettingsContext.Provider value={{ settings, updateSettings, loading }}>
            {children}
        </SettingsContext.Provider>
    )
}
