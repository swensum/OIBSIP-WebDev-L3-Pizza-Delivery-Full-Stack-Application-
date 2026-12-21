import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api, refreshSession, setAccessToken, setSessionLostHandler } from '../lib/api.js'
import { disconnectSocket } from '../lib/socket.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null)
    const [loading, setLoading] = useState(true) // true while we check for an existing session

    useEffect(() => {
        setSessionLostHandler(() => setUser(null))

        let active = true
        refreshSession()
            .then((data) => active && setUser(data.user))
            .catch(() => { }) // no valid session: simply signed out
            .finally(() => active && setLoading(false))

        return () => {
            active = false
        }
    }, [])

    const startSession = useCallback((data) => {
        setAccessToken(data.accessToken)
        setUser(data.user)
        return data.user
    }, [])

    const login = useCallback(async (values) => startSession((await api.post('/auth/login', values)).data), [startSession])

    const adminLogin = useCallback(
        async (values) => startSession((await api.post('/auth/admin/login', values)).data),
        [startSession],
    )

    const logout = useCallback(async () => {
        try {
            await api.post('/auth/logout')
        } finally {
            disconnectSocket()
            setAccessToken(null)
            setUser(null)
        }
    }, [])

    const value = useMemo(
        () => ({ user, loading, login, adminLogin, logout, updateUser: setUser, applySession: startSession }),
        [user, loading, login, adminLogin, logout, startSession],
    )

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
    const ctx = useContext(AuthContext)
    if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
    return ctx
}