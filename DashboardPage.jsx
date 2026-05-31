import React, { useState, useEffect, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from './supabase.js'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

const S = {
  header: { display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:28 },
  title: { fontSize:24, fontWeight:700, color:'#e2e8f0' },
  sub: { fontSize:14, color:'#64748b', marginTop:2 },
  addBtn: { padding:'10px 20px', background:'#6366f1', border:'none', borderRadius:8, color:'#fff', fontSize:14, fontWeight:600, cursor:'pointer', textDecoration:'none', display:'inline-block' },
  statsRow: { display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:16, marginBottom:28 },
  stat: { background:'#1e293b', borderRadius:12, border:'1px solid #334155', padding:20 },
  statNum: { fontSize:32, fontWeight:700, color:'#818cf8', marginBottom:4 },
  statLabel: { fontSize:13, color:'#64748b' },
  chartsRow: { display:'grid', gridTemplateColumns:'1fr 1fr', gap:20, marginBottom:28 },
  chartCard: { background:'#1e293b', borderRadius:12, border:'1px solid #334155', padding:20 },
  chartTitle: { fontSize:14, fontWeight:600, color:'#94a3b8', marginBottom:16 },
  filtersCard: { background:'#1e293b', borderRadius:12, border:'1px solid #334155', padding:20, marginBottom:20 },
  filtersTitle: { fontSize:13, fontWeight:600, color:'#818cf8', textTransform:'uppercase', letterSpacing:'0.08em', marginBottom:14 },
  filtersGrid: { display:'grid', gridTemplateColumns:'repeat(5, 1fr)', gap:12 },
  filterLabel: { fontSize:12, color:'#64748b', marginBottom:4 },
  filterInput: { width:'100%', padding:'8px 12px', background:'#0f172a', border:'1px solid #334155', borderRadius:6, color:'#e2e8f0', fontSize:13, outline:'none' },
  clearBtn: { padding:'8px 14px', background:'transparent', border:'1px solid #334155', borderRadius:6, color:'#94a3b8', fontSize:13, cursor:'pointer', marginTop:18 },
  tableCard: { background:'#1e293b', borderRadius:12, border:'1px solid #334155', overflow:'hidden' },
  tableHeader: { display:'flex', alignItems:'center', justifyContent:'space-between', padding:'16px 20px', borderBottom:'1px solid #334155' },
  tableTitle: { fontSize:14, fontWeight:600, color:'#e2e8f0' },
  count: { fontSize:12, color:'#64748b', background:'#0f172a', borderRadius:20, padding:'2px 10px' },
  table: { width:'100%', borderCollapse:'collapse' },
  th: { padding:'10px 16px', textAlign:'left', fontSize:12, fontWeight:600, color:'#64748b', textTransform:'uppercase', letterSpacing:'0.06em', borderBottom:'1px solid #334155', background:'#162032' },
  td: { padding:'12px 16px', fontSize:13, color:'#cbd5e1', borderBottom:'1px solid #1e293b' },
  badge: (color) => ({ padding:'2px 10px', borderRadius:20, fontSize:12, fontWeight:500, background:color+'22', color }),
  noData: { padding:48, textAlign:'center', color:'#475569', fontSize:14 }
}

const COLORS = ['#818cf8','#34d399','#fb923c','#f472b6','#60a5fa','#a78bfa']
const STATUS_COLORS = { Active:'#34d399', Inactive:'#f87171', 'On Leave':'#fb923c', Probation:'#60a5fa' }
const DEPARTMENTS = ['','Engineering','Marketing','Sales','Operations','Finance','HR','Product','Other']
const STATUSES = ['','Active','Inactive','On Leave','Probation']

export default function DashboardPage() {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({ name:'', department:'', status:'', city:'', gender:'' })

  useEffect(() => { fetchData() }, [])

  async function fetchData() {
    setLoading(true)
    const { data: rows, error } = await supabase.from('entries').select('*').order('submitted_at', { ascending: false })
    if (!error) setData(rows || [])
    setLoading(false)
  }

  const setFilter = k => e => setFilters(f => ({ ...f, [k]: e.target.value }))

  const filtered = useMemo(() => data.filter(r => {
    if (filters.name && !r.full_name?.toLowerCase().includes(filters.name.toLowerCase())) return false
    if (filters.department && r.department !== filters.department) return false
    if (filters.status && r.employment_status !== filters.status) return false
    if (filters.city && !r.city?.toLowerCase().includes(filters.city.toLowerCase())) return false
    if (filters.gender && r.gender !== filters.gender) return false
    return true
  }), [data, filters])

  const deptChart = useMemo(() => {
    const counts = {}
    filtered.forEach(r => { if (r.department) counts[r.department] = (counts[r.department] || 0) + 1 })
    return Object.entries(counts).map(([name, value]) => ({ name, value }))
  }, [filtered])

  const statusChart = useMemo(() => {
    const counts = {}
    filtered.forEach(r => { if (r.employment_status) counts[r.employment_status] = (counts[r.employment_status] || 0) + 1 })
    return Object.entries(counts).map(([name, value]) => ({ name, value }))
  }, [filtered])

  const activeCount = filtered.filter(r => r.employment_status === 'Active').length
  const depts = new Set(filtered.map(r => r.department).filter(Boolean)).size

  return (
    <div>
      <div style={S.header}>
        <div>
          <h1 style={S.title}>Dashboard</h1>
          <p style={S.sub}>Overview and analysis of all entries</p>
        </div>
        <Link to="/entry" style={S.addBtn}>+ Add entry</Link>
      </div>

      <div style={S.statsRow}>
        <div style={S.stat}><div style={S.statNum}>{filtered.length}</div><div style={S.statLabel}>Total records</div></div>
        <div style={S.stat}><div style={S.statNum}>{activeCount}</div><div style={S.statLabel}>Active employees</div></div>
        <div style={S.stat}><div style={S.statNum}>{depts}</div><div style={S.statLabel}>Departments</div></div>
        <div style={S.stat}><div style={{...S.statNum, fontSize:18, paddingTop:8}}>{data.length > 0 ? new Date(data[0].submitted_at).toLocaleDateString() : '—'}</div><div style={S.statLabel}>Last entry added</div></div>
      </div>

      <div style={S.chartsRow}>
        <div style={S.chartCard}>
          <div style={S.chartTitle}>Entries by department</div>
          {deptChart.length > 0
            ? <ResponsiveContainer width="100%" height={180}>
                <BarChart data={deptChart} margin={{left:-20}}>
                  <XAxis dataKey="name" tick={{fill:'#64748b', fontSize:11}} />
                  <YAxis tick={{fill:'#64748b', fontSize:11}} allowDecimals={false} />
                  <Tooltip contentStyle={{background:'#0f172a', border:'1px solid #334155', borderRadius:8, color:'#e2e8f0'}} />
                  <Bar dataKey="value" radius={[4,4,0,0]}>
                    {deptChart.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            : <div style={{height:180, display:'flex', alignItems:'center', justifyContent:'center', color:'#475569', fontSize:13}}>No data yet</div>
          }
        </div>
        <div style={S.chartCard}>
          <div style={S.chartTitle}>Employment status</div>
          {statusChart.length > 0
            ? <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie data={statusChart} cx="50%" cy="50%" outerRadius={65} dataKey="value" label={({name, percent}) => `${name} ${(percent*100).toFixed(0)}%`} labelLine={false} fontSize={11}>
                    {statusChart.map((entry, i) => <Cell key={i} fill={STATUS_COLORS[entry.name] || COLORS[i]} />)}
                  </Pie>
                  <Tooltip contentStyle={{background:'#0f172a', border:'1px solid #334155', borderRadius:8, color:'#e2e8f0'}} />
                </PieChart>
              </ResponsiveContainer>
            : <div style={{height:180, display:'flex', alignItems:'center', justifyContent:'center', color:'#475569', fontSize:13}}>No data yet</div>
          }
        </div>
      </div>

      <div style={S.filtersCard}>
        <div style={S.filtersTitle}>🔍 Filter records</div>
        <div style={S.filtersGrid}>
          <div>
            <div style={S.filterLabel}>Name</div>
            <input style={S.filterInput} value={filters.name} onChange={setFilter('name')} placeholder="Search name..." />
          </div>
          <div>
            <div style={S.filterLabel}>Department</div>
            <select style={S.filterInput} value={filters.department} onChange={setFilter('department')}>
              {DEPARTMENTS.map(d => <option key={d} value={d}>{d || 'All departments'}</option>)}
            </select>
          </div>
          <div>
            <div style={S.filterLabel}>Status</div>
            <select style={S.filterInput} value={filters.status} onChange={setFilter('status')}>
              {STATUSES.map(s => <option key={s} value={s}>{s || 'All statuses'}</option>)}
            </select>
          </div>
          <div>
            <div style={S.filterLabel}>City</div>
            <input style={S.filterInput} value={filters.city} onChange={setFilter('city')} placeholder="Search city..." />
          </div>
          <div>
            <div style={S.filterLabel}>Gender</div>
            <select style={S.filterInput} value={filters.gender} onChange={setFilter('gender')}>
              <option value="">All</option>
              {['Male','Female','Non-binary','Prefer not to say'].map(g => <option key={g}>{g}</option>)}
            </select>
          </div>
        </div>
        <button style={S.clearBtn} onClick={() => setFilters({ name:'', department:'', status:'', city:'', gender:'' })}>Clear filters</button>
      </div>

      <div style={S.tableCard}>
        <div style={S.tableHeader}>
          <span style={S.tableTitle}>Records</span>
          <span style={S.count}>{filtered.length} of {data.length}</span>
        </div>
        {loading
          ? <div style={S.noData}>Loading...</div>
          : filtered.length === 0
          ? <div style={S.noData}>No records found. <Link to="/entry" style={{color:'#818cf8'}}>Add the first entry →</Link></div>
          : <div style={{overflowX:'auto'}}>
              <table style={S.table}>
                <thead>
                  <tr>
                    {['Name','Email','Department','Job title','Status','City','Joining date','Submitted by'].map(h =>
                      <th key={h} style={S.th}>{h}</th>
                    )}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(row => (
                    <tr key={row.id}>
                      <td style={{...S.td, fontWeight:500, color:'#e2e8f0'}}>{row.full_name || '—'}</td>
                      <td style={S.td}>{row.email || '—'}</td>
                      <td style={S.td}>{row.department || '—'}</td>
                      <td style={S.td}>{row.job_title || '—'}</td>
                      <td style={S.td}>{row.employment_status ? <span style={S.badge(STATUS_COLORS[row.employment_status] || '#94a3b8')}>{row.employment_status}</span> : '—'}</td>
                      <td style={S.td}>{row.city || '—'}</td>
                      <td style={S.td}>{row.joining_date ? new Date(row.joining_date).toLocaleDateString() : '—'}</td>
                      <td style={{...S.td, color:'#475569', fontSize:12}}>{row.submitted_by}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
        }
      </div>
    </div>
  )
}
