import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import emailjs from '@emailjs/browser'

const S = {
  page: { minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#0f172a', padding:24 },
  card: { width:'100%', maxWidth:480, background:'#1e293b', borderRadius:16, border:'1px solid #334155', padding:40 },
  logo: { fontSize:32, textAlign:'center', marginBottom:8 },
  title: { fontSize:22, fontWeight:700, color:'#e2e8f0', textAlign:'center', marginBottom:4 },
  sub: { fontSize:14, color:'#64748b', textAlign:'center', marginBottom:28 },
  row: { display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 },
  label: { display:'block', fontSize:13, fontWeight:500, color:'#94a3b8', marginBottom:5 },
  input: { width:'100%', padding:'10px 14px', background:'#0f172a', border:'1px solid #334155', borderRadius:8, color:'#e2e8f0', fontSize:14, outline:'none', marginBottom:14 },
  select: { width:'100%', padding:'10px 14px', background:'#0f172a', border:'1px solid #334155', borderRadius:8, color:'#e2e8f0', fontSize:14, outline:'none', marginBottom:14 },
  btn: { width:'100%', padding:'12px', background:'#6366f1', border:'none', borderRadius:8, color:'#fff', fontSize:15, fontWeight:600, cursor:'pointer', marginTop:4 },
  err: { background:'#450a0a', border:'1px solid #991b1b', borderRadius:8, padding:'10px 14px', color:'#fca5a5', fontSize:13, marginBottom:16 },
  success: { background:'#052e16', border:'1px solid #166534', borderRadius:12, padding:24, textAlign:'center' },
  successIcon: { fontSize:40, marginBottom:8 },
  successTitle: { fontSize:18, fontWeight:700, color:'#86efac', marginBottom:8 },
  successText: { fontSize:14, color:'#4ade80', lineHeight:1.6 },
  footer: { marginTop:24, textAlign:'center', fontSize:13, color:'#475569' },
  link: { color:'#818cf8', textDecoration:'none' },
  notice: { background:'#1c1917', border:'1px solid #292524', borderRadius:8, padding:'10px 14px', fontSize:13, color:'#a8a29e', marginBottom:20, lineHeight:1.5 }
}

const DEPARTMENTS = ['Engineering','Marketing','Sales','Operations','Finance','HR','Product','Other']

export default function SignupPage() {
  const [form, setForm] = useState({ name:'', email:'', phone:'', department:'', role:'', reason:'' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await emailjs.send(
        import.meta.env.VITE_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
        {
          to_email: import.meta.env.VITE_ADMIN_EMAIL,
          from_name: form.name,
          from_email: form.email,
          phone: form.phone,
          department: form.department,
          role: form.role,
          reason: form.reason,
          request_time: new Date().toLocaleString()
        },
        import.meta.env.VITE_EMAILJS_PUBLIC_KEY
      )
      setSubmitted(true)
    } catch (err) {
      setError('Failed to send request. Please try again or contact admin directly.')
    } finally {
      setLoading(false)
    }
  }

  if (submitted) {
    return (
      <div style={S.page}>
        <div style={S.card}>
          <div style={S.success}>
            <div style={S.successIcon}>✅</div>
            <div style={S.successTitle}>Request submitted!</div>
            <p style={S.successText}>
              Your access request has been emailed to the admin.<br/>
              You'll receive your login credentials once approved.<br/><br/>
              <strong>Name:</strong> {form.name}<br/>
              <strong>Email:</strong> {form.email}
            </p>
          </div>
          <div style={S.footer}><Link to="/login" style={S.link}>← Back to login</Link></div>
        </div>
      </div>
    )
  }

  return (
    <div style={S.page}>
      <div style={S.card}>
        <div style={S.logo}>📝</div>
        <h1 style={S.title}>Request access</h1>
        <p style={S.sub}>Fill in your details — admin will create your account</p>
        <div style={S.notice}>⚠️ This is not automatic signup. Admin will review and email you credentials once approved.</div>
        {error && <div style={S.err}>{error}</div>}
        <form onSubmit={handleSubmit}>
          <div style={S.row}>
            <div>
              <label style={S.label}>Full name *</label>
              <input style={S.input} value={form.name} onChange={set('name')} placeholder="John Smith" required />
            </div>
            <div>
              <label style={S.label}>Email address *</label>
              <input style={S.input} type="email" value={form.email} onChange={set('email')} placeholder="john@company.com" required />
            </div>
          </div>
          <div style={S.row}>
            <div>
              <label style={S.label}>Phone number</label>
              <input style={S.input} type="tel" value={form.phone} onChange={set('phone')} placeholder="+1 555 000 0000" />
            </div>
            <div>
              <label style={S.label}>Department *</label>
              <select style={S.select} value={form.department} onChange={set('department')} required>
                <option value="">Select...</option>
                {DEPARTMENTS.map(d => <option key={d}>{d}</option>)}
              </select>
            </div>
          </div>
          <label style={S.label}>Job title / role *</label>
          <input style={S.input} value={form.role} onChange={set('role')} placeholder="Senior Analyst" required />
          <label style={S.label}>Reason for access</label>
          <input style={S.input} value={form.reason} onChange={set('reason')} placeholder="Brief description of how you'll use this app" />
          <button style={S.btn} type="submit" disabled={loading}>{loading ? 'Sending request...' : 'Submit access request'}</button>
        </form>
        <div style={S.footer}>Already have credentials? <Link to="/login" style={S.link}>Sign in</Link></div>
      </div>
    </div>
  )
}
