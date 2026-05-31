import React, { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from './supabase.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [userRecord, setUserRecord] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      if (session?.user) fetchUserRecord(session.user.email)
      else setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
      if (session?.user) fetchUserRecord(session.user.email)
      else { setUserRecord(null); setLoading(false) }
    })

    return () => subscription.unsubscribe()
  }, [])

  async function fetchUserRecord(email) {
    const { data } = await supabase
      .from('allowed_users')
      .select('*')
      .eq('email', email)
      .eq('is_active', true)
      .single()
    setUserRecord(data)
    setLoading(false)
  }

  async function signIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error

    const { data: record } = await supabase
      .from('allowed_users')
      .select('*')
      .eq('email', email)
      .eq('is_active', true)
      .single()

    if (!record) {
      await supabase.auth.signOut()
      throw new Error('Your account is pending admin approval. Please wait for confirmation.')
    }
    return data
  }

  async function signOut() {
    await supabase.auth.signOut()
    setUser(null)
    setUserRecord(null)
  }

  return (
    <AuthContext.Provider value={{ user, userRecord, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
