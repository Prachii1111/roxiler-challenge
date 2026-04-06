import React, { useState, useEffect } from 'react';
import api from '../context/api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function OwnerDashboard() {
  const [data, setData] = useState(null);
  const [tab, setTab] = useState('dashboard');
  const [changePass, setChangePass] = useState({ currentPassword:'', newPassword:'' });
  const [msg, setMsg] = useState('');
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => { if(tab==='dashboard') fetchDashboard(); }, [tab]);

  const fetchDashboard = async () => {
    try {
      const res = await api.get('/owner/dashboard');
      setData(res.data);
    } catch(err) { setMsg('❌ Could not load dashboard'); }
  };

  const updatePassword = async (e) => {
    e.preventDefault(); setMsg('');
    try {
      await api.put('/auth/password', changePass);
      setMsg('✅ Password updated!');
      setChangePass({ currentPassword:'', newPassword:'' });
    } catch(err) { setMsg('❌ ' + (err.response?.data?.message || 'Error')); }
  };

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div style={s.page}>
      <div style={s.sidebar}>
        <h2 style={s.logo}>🏪 Owner</h2>
        <button style={{...s.navBtn, ...(tab==='dashboard'?s.navActive:{})}} onClick={()=>setTab('dashboard')}>📊 Dashboard</button>
        <button style={{...s.navBtn, ...(tab==='password'?s.navActive:{})}} onClick={()=>setTab('password')}>🔑 Change Password</button>
        <button style={{...s.navBtn, marginTop:'auto', color:'#ef4444'}} onClick={handleLogout}>🚪 Logout</button>
      </div>

      <div style={s.main}>
        {msg && <div style={msg.includes('✅')?s.success:s.error}>{msg}</div>}

        {tab==='dashboard' && data && (
          <div>
            <h2>Store Dashboard</h2>
            <div style={s.storeCard}>
              <h3 style={{margin:0, color:'#1e293b'}}>{data.store.name}</h3>
              <p style={{color:'#64748b', margin:'4px 0'}}>{data.store.address}</p>
              <div style={s.avgBadge}>⭐ Average Rating: <strong>{data.avgRating || 'No ratings yet'}</strong></div>
            </div>

            <h3 style={{marginTop:32}}>Ratings Received ({data.raters.length})</h3>
            <table style={s.table}>
              <thead><tr style={s.thead}>
                <th style={s.th}>User Name</th>
                <th style={s.th}>Email</th>
                <th style={s.th}>Rating</th>
                <th style={s.th}>Date</th>
              </tr></thead>
              <tbody>
                {data.raters.map((r, i) => (
                  <tr key={i} style={s.tr}>
                    <td style={s.td}>{r.name}</td>
                    <td style={s.td}>{r.email}</td>
                    <td style={s.td}>{'⭐'.repeat(r.rating)} ({r.rating})</td>
                    <td style={s.td}>{new Date(r.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
                {data.raters.length === 0 && (
                  <tr><td colSpan={4} style={{...s.td, textAlign:'center', color:'#94a3b8', padding:32}}>No ratings yet</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {tab==='password' && (
          <div>
            <h2>Change Password</h2>
            <form onSubmit={updatePassword} style={s.form}>
              <input style={s.input} type="password" placeholder="Current Password" value={changePass.currentPassword}
                onChange={e=>setChangePass({...changePass,currentPassword:e.target.value})} required />
              <input style={s.input} type="password" placeholder="New Password" value={changePass.newPassword}
                onChange={e=>setChangePass({...changePass,newPassword:e.target.value})} required />
              <button style={s.btn} type="submit">Update Password</button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

const s = {
  page: { display:'flex', minHeight:'100vh', fontFamily:'sans-serif' },
  sidebar: { width:220, background:'#1e293b', padding:'24px 16px', display:'flex', flexDirection:'column', gap:8 },
  logo: { color:'#fff', marginBottom:16, fontSize:18 },
  navBtn: { background:'transparent', border:'none', color:'#94a3b8', padding:'10px 14px', textAlign:'left', borderRadius:8, cursor:'pointer', fontSize:14 },
  navActive: { background:'#334155', color:'#fff' },
  main: { flex:1, padding:32, background:'#f8fafc' },
  storeCard: { background:'#fff', padding:24, borderRadius:12, boxShadow:'0 2px 8px rgba(0,0,0,0.06)', maxWidth:500 },
  avgBadge: { marginTop:12, background:'#fef9c3', padding:'8px 16px', borderRadius:8, display:'inline-block', fontSize:16 },
  table: { width:'100%', borderCollapse:'collapse', background:'#fff', borderRadius:12, overflow:'hidden', boxShadow:'0 2px 8px rgba(0,0,0,0.06)' },
  thead: { background:'#f1f5f9' },
  th: { padding:'12px 16px', textAlign:'left', fontSize:13, fontWeight:600, color:'#475569' },
  tr: { borderTop:'1px solid #f1f5f9' },
  td: { padding:'12px 16px', fontSize:14, color:'#334155' },
  form: { maxWidth:480, display:'flex', flexDirection:'column', gap:12, background:'#fff', padding:24, borderRadius:12, boxShadow:'0 2px 8px rgba(0,0,0,0.06)' },
  input: { padding:'12px', borderRadius:8, border:'1px solid #e2e8f0', fontSize:14 },
  btn: { padding:'12px', background:'#4f46e5', color:'#fff', border:'none', borderRadius:8, fontSize:15, cursor:'pointer' },
  success: { background:'#dcfce7', color:'#16a34a', padding:12, borderRadius:8, marginBottom:16 },
  error: { background:'#fee2e2', color:'#dc2626', padding:12, borderRadius:8, marginBottom:16 },
};