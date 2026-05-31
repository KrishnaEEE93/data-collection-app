import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from './supabase.js'
import { useAuth } from './useAuth.jsx'

const S = {
  title: { fontSize:24, fontWeight:700, color:'#e2e8f0', marginBottom:4 },
  sub: { fontSize:14, color:'#64748b', marginBottom:32 },
  card: { background:'#1e293b', borderRadius:16, border:'1px solid #334155', padding:32 },
  sectionTitle: { fontSize:13, fontWeight:600, color:'#818cf8', textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:16, paddingBottom:8, borderBottom:'1px solid #334155' },
  grid2: { display:'grid', gridTemplateColumns:'1fr 1fr', gap:20, marginBottom:20 },
  grid3: { display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:20, marginBottom:20 },
  group: { display:'flex', flexDirection:'column', gap:6 },
  label: { fontSize:13, fontWeight:500, color:'#94a3b8' },
  input: { padding:'10px 14px', background:'#0f172a', border:'1px solid #334155', borderRadius:8, color:'#e2e8f0', fontSize:14, outline:'none' },
  select: { padding:'10px 14px', background:'#0f172a', border:'1px solid #334155', borderRadius:8, color:'#e2e8f0', fontSize:14, outline:'none' },
  textarea: { padding:'10px 14px', background:'#0f172a', border:'1px solid #334155', borderRadius:8, color:'#e2e8f0', fontSize:14, outline:'none', minHeight:80, resize:'vertical', fontFamily:'inherit' },
  divider: { margin:'28px 0', borderTop:'1px solid #334155' },
  actions: { display:'flex', gap:12, justifyContent:'flex-end', marginTop:28 },
  cancelBtn: { padding:'10px 24px', background:'transparent', border:'1px solid #334155', borderRadius:8, color:'#94a3b8', fontSize:14, cursor:'pointer' },
  saveBtn: { padding:'10px 24px', background:'#6366f1', border:'none', borderRadius:8, color:'#fff', fontSize:14, fontWeight:600, cursor:'pointer' },
  err: { background:'#450a0a', border:'1px solid #991b1b', borderRadius:8, padding:'10px 14px', color:'#fca5a5', fontSize:13, marginBottom:16 },
  success: { background:'#052e16', border:'1px solid #166534', borderRadius:8, padding:'10px 14px', color:'#86efac', fontSize:13, marginBottom:16 },
}

const GENDERS = ['Male','Female','Non-binary','Prefer not to say']
const DEPARTMENTS = ['Engineering','Marketing','Sales','Operations','Finance','HR','Product','Other']
const STATUSES = ['Active','Inactive','On Leave','Probation']
const EDUCATION = ["High School","Diploma","Bachelor's","Master's","PhD","Other"]

const EMPTY = {
  full_name:'', email:'', phone:'', date_of_birth:'', gender:'', nationality:'',
  address_line1:'', city:'', state:'', postal_code:'', country:'',
  employee_id:'', department:'', job_title:'', employment_status:'Active',
  joining_date:'', reporting_manager:'', work_location:'',
  education_level:'', field_of_study:'', years_of_experience:'', skills:'',
  emergency_contact_name:'', emergency_contact_phone:'', notes:''
}

export default function DataEntryPage() {
  const [form, setForm] = useState(EMPTY)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const { user } = useAuth()
  const navigate = useNavigate()

  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }))

  const Field = ({ label, name, type='text', opts, required }) => (
    <div style={S.group}>
      <label style={S.label}>{label}{required && ' *'}</label>
      {opts
        ? <select style={S.select} value={form[name]} onChange={set(name)} required={required}>
            <option value="">Select...</option>
            {opts.map(o => <option key={o}>{o}</option>)}
          </select>
        : type === 'textarea'
        ? <textarea style={S.textarea} value={form[name]} onChange={set(name)} />
        : <input style={S.input} type={type} value={form[name]} onChange={set(name)} required={required} />
      }
    </div>
  )

  async function handleSubmit(e) {
    e.preventDefault()
    setError(''); setSuccess('')
    setLoading(true)
    try {
      const { error: err } = await supabase.from('entries').insert([{
        ...form,
        years_of_experience: form.years_of_experience ? parseInt(form.years_of_experience) : null,
        submitted_by: user.email,
        submitted_at: new Date().toISOString()
      }])
      if (err) throw err
      setSuccess('Entry saved successfully!')
      setForm(EMPTY)
      window.scrollTo(0, 0)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h1 style={S.title}>Add new entry</h1>
      <p style={S.sub}>Fill in all available fields for the record</p>
      {error && <div style={S.err}>{error}</div>}
      {success && <div style={S.success}>✅ {success} <button onClick={() => navigate('/')} style={{background:'none',border:'none',color:'#4ade80',cursor:'pointer',textDecoration:'underline'}}>View dashboard →</button></div>}
      <form onSubmit={handleSubmit}>
        <div style={S.card}>
          <div style={S.sectionTitle}>Personal information</div>
          <div style={S.grid2}>
            <Field label="Full name" name="full_name" required />
            <Field label="Email address" name="email" type="email" required />
          </div>
          <div style={S.grid3}>
            <Field label="Phone" name="phone" type="tel" />
            <Field label="Date of birth" name="date_of_birth" type="date" />
            <Field label="Gender" name="gender" opts={GENDERS} />
          </div>
          <div style={S.grid2}>
            <Field label="Nationality" name="nationality" />
          </div>

          <div style={S.divider} />
          <div style={S.sectionTitle}>Address</div>
          <div style={S.grid2}>
            <Field label="Address line 1" name="address_line1" />
            <Field label="City" name="city" />
          </div>
          <div style={S.grid3}>
            <Field label="State / Province" name="state" />
            <Field label="Postal code" name="postal_code" />
            <Field label="Country" name="country" />
          </div>

          <div style={S.divider} />
          <div style={S.sectionTitle}>Work details</div>
          <div style={S.grid3}>
            <Field label="Employee ID" name="employee_id" />
            <Field label="Department" name="department" opts={DEPARTMENTS} required />
            <Field label="Job title" name="job_title" required />
          </div>
          <div style={S.grid3}>
            <Field label="Employment status" name="employment_status" opts={STATUSES} />
            <Field label="Joining date" name="joining_date" type="date" />
            <Field label="Work location" name="work_location" />
          </div>
          <div style={S.grid2}>
            <Field label="Reporting manager" name="reporting_manager" />
          </div>

          <div style={S.divider} />
          <div style={S.sectionTitle}>Education & skills</div>
          <div style={S.grid3}>
            <Field label="Education level" name="education_level" opts={EDUCATION} />
            <Field label="Field of study" name="field_of_study" />
            <Field label="Years of experience" name="years_of_experience" type="number" />
          </div>
          <div style={S.group}>
            <label style={S.label}>Skills (comma separated)</label>
            <input style={S.input} value={form.skills} onChange={set('skills')} placeholder="React, Python, SQL..." />
          </div>

          <div style={S.divider} />
          <div style={S.sectionTitle}>Emergency contact & notes</div>
          <div style={S.grid2}>
            <Field label="Emergency contact name" name="emergency_contact_name" />
            <Field label="Emergency contact phone" name="emergency_contact_phone" type="tel" />
          </div>
          <div style={S.group}>
            <label style={S.label}>Notes</label>
            <textarea style={S.textarea} value={form.notes} onChange={set('notes')} placeholder="Any additional information..." />
          </div>

          <div style={S.actions}>
            <button type="button" style={S.cancelBtn} onClick={() => navigate('/')}>Cancel</button>
            <button type="submit" style={S.saveBtn} disabled={loading}>{loading ? 'Saving...' : 'Save entry'}</button>
          </div>
        </div>
      </form>
    </div>
  )
}
