import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { supabase } from '../utils/supabase.js'
import { fetchProfile, updateProfile as updateProfileDb } from '../services/db.js'

const AuthCtx = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [hydrated, setHydrated] = useState(false)

  const hydrate = useCallback(async (nextSession) => {
    setSession(nextSession || null)
    if (!nextSession?.user) {
      setProfile(null)
      return
    }
    try {
      const p = await fetchProfile(nextSession.user.id)
      setProfile(p)
    } catch {
      setProfile(null)
    }
  }, [])

  useEffect(() => {
    let active = true
    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!active) return
        return hydrate(data.session)
      })
      .finally(() => {
        if (active) setHydrated(true)
      })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      hydrate(nextSession)
    })
    return () => {
      active = false
      subscription?.unsubscribe?.()
    }
  }, [hydrate])

  const login = useCallback(
    async (email, password) => {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw new Error(error.message)
      await hydrate(data.session)
      return data.user
    },
    [hydrate]
  )

  const register = useCallback(
    async ({ name, email, password }) => {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { name } },
      })
      if (error) throw new Error(error.message)
      // If email confirmation is required there may not be a session yet —
      // pass through so the UI can prompt the user.
      if (data.session) await hydrate(data.session)
      return data.user
    },
    [hydrate]
  )

  const logout = useCallback(async () => {
    await supabase.auth.signOut()
    setSession(null)
    setProfile(null)
  }, [])

  const refreshProfile = useCallback(async () => {
    if (!session?.user) return null
    const p = await fetchProfile(session.user.id)
    setProfile(p)
    return p
  }, [session])

  const updateProfilePatch = useCallback(
    async (patch) => {
      if (!session?.user) throw new Error('Not authenticated')
      const next = await updateProfileDb(session.user.id, patch)
      setProfile(next)
      return next
    },
    [session]
  )

  // The rest of the app expects a `user` object that mixes auth identity with
  // profile fields (name, role, skills, etc.). We compose one here.
  const user = useMemo(() => {
    if (!session?.user) return null
    return {
      id: session.user.id,
      email: session.user.email,
      name: profile?.name || session.user.user_metadata?.name || '',
      role: profile?.role || 'student',
      skills: profile?.skills || [],
      weakAreas: profile?.weak_areas || [],
      resumeUrl: profile?.resume_url || '',
      avatar: profile?.avatar || '',
      createdAt: profile?.created_at,
    }
  }, [session, profile])

  const value = useMemo(
    () => ({
      user,
      session,
      hydrated,
      isAdmin: user?.role === 'admin',
      login,
      register,
      logout,
      refreshProfile,
      updateProfilePatch,
    }),
    [user, session, hydrated, login, register, logout, refreshProfile, updateProfilePatch]
  )

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthCtx)
  if (!ctx) throw new Error('useAuth must be inside AuthProvider')
  return ctx
}
