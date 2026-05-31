import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from './useAuth.jsx'

const S = {
  shell: { minHeight:'100vh', background:'#0f172a' },
  nav: { background:'#1e293b', borderBottom:'1px solid #334155', padding:'0 24px', display:'flex', alignItems:'center', justifyContent:'space-between', height:60 },
  logo: { fontSize:18, fontWeight:700, color:'#818cf8', letterSpacing:'-0.5px', textDecoration:'none' },
  navLinks: { display:'flex', gap:8, alignItems:'center' },
  navLink: (active) => ({ padding:'6px 16px', borderRadius:8, textDecoration:'none', fontSize:14, fontWeight:500, background: active ? '#6366f1' : 'transparent', color: active ? '#fff' : '#94a3b8', transition:'all 0.2s' }),
  userBadge: { display:'flex', alignItems:'center', gap:12 },
  email: { fontSize:13, color:'#64748b' },
  signOutBtn: { padding:'6px 14px', borderRadius:8, border:'1px solid #334155', background:'transparent', color:'#94a3b8', cursor:'pointer', fontSize:13 },
  main: { padding:'32px 24px', maxWidth:1200, margin:'0 auto' }
}

export default function Layout({ children }) {
  const { user, userRecord, signOut } = useAuth()
  const loc = useLocation()

  return (
    <div style={S.shell}>
      <nav style={S.nav}>
        <Link to="/" style={S.logo}>📊 DataApp</Link>
        <div style={S.navLinks}>
          <Link to="/" style={S.navLink(loc.pathname === '/')}>Dashboard</Link>
          <Link to="/entry" style={S.navLink(loc.pathname === '/entry')}>Add Entry</Link>
        </div>
        <div style={S.userBadge}>
          <span style={S.email}>{userRecord?.name || user?.email}</span>
          <button style={S.signOutBtn} onClick={signOut}>Sign out</button>
        </div>
      </nav>
      <main style={S.main}>{children}</main>
    </div>
  )
}
