import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from './useAuth.jsx'

const S = {
  page: { minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#0f172a', padding:24 },
  card: { width:'100%', maxWidth:420, background:'#1e293b', borderRadius:16, border:'1px solid #334155', padding:40 },
  logo: { fontSize:32, textAlign:'center', marginBottom:8 },
  title: { fontSize:24, fontWeight:700, color:'#e2e8f0', textAlign:'center', marginBottom:4 },
  sub: { fontSize:14, color:'#64748b', textAlign:'center', marginBottom:32 },
  label: { display:'block', fontSize:13, fontWeight:500, color:'#94a3b8', marginBottom:6 },
  input: { width:'100%', padding:'10px 14px', background:'#0f172a', border:'1px solid #334155', borderRadius:8, color:'#e2e8f0', fontSize:15, outline:'none', marginBottom:18 },
  btn: { width:'100%', padding:'12px', background:'#6366f1', border:'none', borderRadius:8, color:'#fff', fontSize:15, fontWeight:600, cursor:'pointer', marginTop:4 },
  err: { background:'#450a0a', border:'1px solid #991b1b', borderRadius:8, padding:'10px 14px', color:'#fca5a5', fontSize:13, marginBottom:16 },
  footer: { marginTop:24, textAlign:'center', fontSize:13, color:'#475569' },
  link: { color:'#818cf8', textDecoration:'none' }
}

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { signIn } = useAuth()
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await signIn(email, password)
      navigate('/')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={S.page}>
      <div style={S.card}>
        <div style={S.logo}>🔐</div>
        <h1 style={S.title}>Welcome back</h1>
        <p style={S.sub}>Sign in to access the application</p>
        {error && <div style={S.err}>{error}</div>}
        <form onSubmit={handleSubmit}>
          <label style={S.label}>Email address</label>
          <input style={S.input} type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required autoComplete="email" />
          <label style={S.label}>Password</label>
          <input style={S.input} type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required autoComplete="current-password" />
          <button style={S.btn} type="submit" disabled={loading}>{loading ? 'Signing in...' : 'Sign in'}</button>
        </form>
        <div style={S.footer}>
          Don't have an account? <Link to="/signup" style={S.link}>Request access</Link>
        </div>
      </div>
    </div>
  )
}
