import React, { useState, useEffect } from 'react';
import api from '../context/api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function AdminDashboard() {
  const [stats, setStats] = useState({});
  const [users, setUsers] = useState([]);
  const [stores, setStores] = useState([]);
  const [tab, setTab] = useState('dashboard');
  const [filters, setFilters] = useState({ name:'', email:'', address:'', role:'' });
  const [sort, setSort] = useState({ field:'name', order:'ASC' });
  const [newUser, setNewUser] = useState({ name:'', email:'', password:'', address:'', role:'user' });
  const [newStore, setNewStore] = useState({ name:'', email:'', address:'', owner_id:'' });
  const [msg, setMsg] = useState('');
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => { if(tab==='dashboard') fetchStats(); }, [tab]);
  useEffect(() => { if(tab==='users') fetchUsers(); }, [tab, filters, sort]);
  useEffect(() => { if(tab==='stores') fetchStores(); }, [tab, filters, sort]);

  const fetchStats = async () => {
    const res = await api.get('/admin/dashboard');
    setStats(res.data);
  };

  const fetchUsers = async () => {
    const params = { ...filters, sortBy: sort.field, order: sort.order };
    const res = await api.get('/admin/users', { params });
    setUsers(res.data);
  };

  const fetchStores = async () => {
    const params = { name: filters.name, email: filters.email, address: filters.address, sortBy: sort.field, order: sort.order };
    const res = await api.get('/admin/stores', { params });
    setStores(res.data);
  };

  const toggleSort = (field) => {
    setSort(s => ({ field, order: s.field===field && s.order==='ASC' ? 'DESC' : 'ASC' }));
  };

  const addUser = async (e) => {
    e.preventDefault(); setMsg('');
    try {
      await api.post('/admin/users', newUser);
      setMsg('✅ User added!'); setNewUser({ name:'', email:'', password:'', address:'', role:'user' });
      fetchUsers();
    } catch(err) { setMsg('❌ ' + (err.response?.data?.message || 'Error')); }
  };

  const addStore = async (e) => {
    e.preventDefault(); setMsg('');
    try {
      await api.post('/admin/stores', newStore);
      setMsg('✅ Store added!'); setNewStore({ name:'', email:'', address:'', owner_id:'' });
      fetchStores();
    } catch(err) { setMsg('❌ ' + (err.response?.data?.message || 'Error')); }
  };

  const handleLogout = () => { logout(); navigate('/login'); };
  const sortIcon = (f) => sort.field===f ? (sort.order==='ASC'?'↑':'↓') : '↕';

  return (
    <div style={s.page}>
      <div style={s.sidebar}>
        <h2 style={s.logo}>⚙️ Admin</h2>
        {['dashboard','users','stores','addUser','addStore'].map(t => (
          <button key={t} style={{...s.navBtn, ...(tab===t?s.navActive:{})}} onClick={()=>setTab(t)}>
            {t==='dashboard'?'📊 Dashboard':t==='users'?'👥 Users':t==='stores'?'🏪 Stores':t==='addUser'?'➕ Add User':'➕ Add Store'}
          </button>
        ))}
        <button style={{...s.navBtn, marginTop:'auto', color:'#ef4444'}} onClick={handleLogout}>🚪 Logout</button>
      </div>

      <div style={s.main}>
        {msg && <div style={msg.includes('✅')?s.success:s.error}>{msg}</div>}

        {tab==='dashboard' && (
          <div>
            <h2>Dashboard Overview</h2>
            <div style={s.statsRow}>
              {[['👥 Total Users', stats.totalUsers],['🏪 Total Stores', stats.totalStores],['⭐ Total Ratings', stats.totalRatings]].map(([label, val]) => (
                <div key={label} style={s.statCard}><div style={s.statNum}>{val ?? '...'}</div><div style={s.statLabel}>{label}</div></div>
              ))}
            </div>
          </div>
        )}

        {tab==='users' && (
          <div>
            <h2>All Users</h2>
            <div style={s.filterRow}>
              {['name','email','address'].map(f => (
                <input key={f} style={s.filterInput} placeholder={f.charAt(0).toUpperCase()+f.slice(1)} value={filters[f]}
                  onChange={e => setFilters({...filters, [f]: e.target.value})} />
              ))}
              <select style={s.filterInput} value={filters.role} onChange={e => setFilters({...filters, role: e.target.value})}>
                <option value="">All Roles</option>
                <option value="user">User</option>
                <option value="admin">Admin</option>
                <option value="store_owner">Store Owner</option>
              </select>
            </div>
            <table style={s.table}>
              <thead><tr style={s.thead}>
                {['name','email','address','role'].map(f => (
                  <th key={f} style={s.th} onClick={()=>toggleSort(f)}>{f.charAt(0).toUpperCase()+f.slice(1)} {sortIcon(f)}</th>
                ))}
                <th style={s.th}>Store Rating</th>
              </tr></thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} style={s.tr}>
                    <td style={s.td}>{u.name}</td>
                    <td style={s.td}>{u.email}</td>
                    <td style={s.td}>{u.address}</td>
                    <td style={s.td}><span style={{...s.badge, background: u.role==='admin'?'#dbeafe':u.role==='store_owner'?'#dcfce7':'#fef9c3'}}>{u.role}</span></td>
                    <td style={s.td}>{u.store_rating ? `⭐ ${u.store_rating}` : '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab==='stores' && (
          <div>
            <h2>All Stores</h2>
            <div style={s.filterRow}>
              {['name','email','address'].map(f => (
                <input key={f} style={s.filterInput} placeholder={f.charAt(0).toUpperCase()+f.slice(1)} value={filters[f]}
                  onChange={e => setFilters({...filters, [f]: e.target.value})} />
              ))}
            </div>
            <table style={s.table}>
              <thead><tr style={s.thead}>
                {['name','email','address'].map(f => (
                  <th key={f} style={s.th} onClick={()=>toggleSort(f)}>{f.charAt(0).toUpperCase()+f.slice(1)} {sortIcon(f)}</th>
                ))}
                <th style={s.th}>Rating</th>
              </tr></thead>
              <tbody>
                {stores.map(store => (
                  <tr key={store.id} style={s.tr}>
                    <td style={s.td}>{store.name}</td>
                    <td style={s.td}>{store.email}</td>
                    <td style={s.td}>{store.address}</td>
                    <td style={s.td}>⭐ {store.avg_rating || 'N/A'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab==='addUser' && (
          <div>
            <h2>Add New User</h2>
            <form onSubmit={addUser} style={s.form}>
              <input style={s.input} placeholder="Name (20-60 chars)" value={newUser.name} onChange={e=>setNewUser({...newUser,name:e.target.value})} required />
              <input style={s.input} type="email" placeholder="Email" value={newUser.email} onChange={e=>setNewUser({...newUser,email:e.target.value})} required />
              <input style={s.input} type="password" placeholder="Password" value={newUser.password} onChange={e=>setNewUser({...newUser,password:e.target.value})} required />
              <input style={s.input} placeholder="Address" value={newUser.address} onChange={e=>setNewUser({...newUser,address:e.target.value})} />
              <select style={s.input} value={newUser.role} onChange={e=>setNewUser({...newUser,role:e.target.value})}>
                <option value="user">Normal User</option>
                <option value="admin">Admin</option>
                <option value="store_owner">Store Owner</option>
              </select>
              <button style={s.btn} type="submit">Add User</button>
            </form>
          </div>
        )}

        {tab==='addStore' && (
          <div>
            <h2>Add New Store</h2>
            <form onSubmit={addStore} style={s.form}>
              <input style={s.input} placeholder="Store Name (20-60 chars)" value={newStore.name} onChange={e=>setNewStore({...newStore,name:e.target.value})} required />
              <input style={s.input} type="email" placeholder="Store Email" value={newStore.email} onChange={e=>setNewStore({...newStore,email:e.target.value})} />
              <input style={s.input} placeholder="Address" value={newStore.address} onChange={e=>setNewStore({...newStore,address:e.target.value})} />
              <input style={s.input} placeholder="Owner ID (optional)" value={newStore.owner_id} onChange={e=>setNewStore({...newStore,owner_id:e.target.value})} />
              <button style={s.btn} type="submit">Add Store</button>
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
  main: { flex:1, padding:32, background:'#f8fafc', overflowX:'auto' },
  statsRow: { display:'flex', gap:24, marginTop:16 },
  statCard: { background:'#fff', padding:'24px 32px', borderRadius:12, boxShadow:'0 2px 8px rgba(0,0,0,0.08)', textAlign:'center', flex:1 },
  statNum: { fontSize:40, fontWeight:700, color:'#4f46e5' },
  statLabel: { color:'#64748b', fontSize:14, marginTop:4 },
  filterRow: { display:'flex', gap:12, marginBottom:16, flexWrap:'wrap' },
  filterInput: { padding:'8px 12px', borderRadius:8, border:'1px solid #e2e8f0', fontSize:14 },
  table: { width:'100%', borderCollapse:'collapse', background:'#fff', borderRadius:12, overflow:'hidden', boxShadow:'0 2px 8px rgba(0,0,0,0.06)' },
  thead: { background:'#f1f5f9' },
  th: { padding:'12px 16px', textAlign:'left', fontSize:13, fontWeight:600, color:'#475569', cursor:'pointer', userSelect:'none' },
  tr: { borderTop:'1px solid #f1f5f9' },
  td: { padding:'12px 16px', fontSize:14, color:'#334155' },
  badge: { padding:'3px 10px', borderRadius:20, fontSize:12, fontWeight:600 },
  form: { maxWidth:480, display:'flex', flexDirection:'column', gap:12, background:'#fff', padding:24, borderRadius:12, boxShadow:'0 2px 8px rgba(0,0,0,0.06)' },
  input: { padding:'12px', borderRadius:8, border:'1px solid #e2e8f0', fontSize:14 },
  btn: { padding:'12px', background:'#4f46e5', color:'#fff', border:'none', borderRadius:8, fontSize:15, cursor:'pointer' },
  success: { background:'#dcfce7', color:'#16a34a', padding:12, borderRadius:8, marginBottom:16 },
  error: { background:'#fee2e2', color:'#dc2626', padding:12, borderRadius:8, marginBottom:16 },
};