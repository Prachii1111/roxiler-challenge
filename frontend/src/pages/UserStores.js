import React, { useState, useEffect } from 'react';
import api from '../context/api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function UserStores() {
  const [stores, setStores] = useState([]);
  const [search, setSearch] = useState({ name:'', address:'' });
  const [sort, setSort] = useState({ field:'name', order:'ASC' });
  const [ratingInput, setRatingInput] = useState({});
  const [tab, setTab] = useState('stores');
  const [changePass, setChangePass] = useState({ currentPassword:'', newPassword:'' });
  const [msg, setMsg] = useState('');
  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => { if(tab==='stores') fetchStores(); }, [search, sort, tab]);

  const fetchStores = async () => {
    const params = { ...search, sortBy: sort.field, order: sort.order };
    const res = await api.get('/user/stores', { params });
    setStores(res.data);
  };

  const toggleSort = (field) => setSort(s => ({ field, order: s.field===field && s.order==='ASC' ? 'DESC' : 'ASC' }));

  const submitRating = async (store) => {
    const rating = ratingInput[store.id];
    if (!rating) return setMsg('❌ Please select a rating');
    try {
      if (store.my_rating_id) {
        await api.put(`/user/ratings/${store.my_rating_id}`, { rating: parseInt(rating) });
      } else {
        await api.post('/user/ratings', { store_id: store.id, rating: parseInt(rating) });
      }
      setMsg('✅ Rating saved!');
      fetchStores();
    } catch(err) { setMsg('❌ ' + (err.response?.data?.message || 'Error')); }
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
  const sortIcon = (f) => sort.field===f ? (sort.order==='ASC'?'↑':'↓') : '↕';

  return (
    <div style={s.page}>
      <div style={s.sidebar}>
        <h2 style={s.logo}>🏪 Roxiler</h2>
        <button style={{...s.navBtn, ...(tab==='stores'?s.navActive:{})}} onClick={()=>setTab('stores')}>🏪 Stores</button>
        <button style={{...s.navBtn, ...(tab==='password'?s.navActive:{})}} onClick={()=>setTab('password')}>🔑 Change Password</button>
        <button style={{...s.navBtn, marginTop:'auto', color:'#ef4444'}} onClick={handleLogout}>🚪 Logout</button>
      </div>

      <div style={s.main}>
        {msg && <div style={msg.includes('✅')?s.success:s.error}>{msg}</div>}

        {tab==='stores' && (
          <div>
            <h2>Browse Stores</h2>
            <div style={s.filterRow}>
              <input style={s.filterInput} placeholder="Search by name..." value={search.name}
                onChange={e => setSearch({...search, name: e.target.value})} />
              <input style={s.filterInput} placeholder="Search by address..." value={search.address}
                onChange={e => setSearch({...search, address: e.target.value})} />
            </div>
            <table style={s.table}>
              <thead><tr style={s.thead}>
                <th style={s.th} onClick={()=>toggleSort('name')}>Store Name {sortIcon('name')}</th>
                <th style={s.th} onClick={()=>toggleSort('address')}>Address {sortIcon('address')}</th>
                <th style={s.th}>Overall Rating</th>
                <th style={s.th}>Your Rating</th>
                <th style={s.th}>Submit Rating</th>
              </tr></thead>
              <tbody>
                {stores.map(store => (
                  <tr key={store.id} style={s.tr}>
                    <td style={s.td}><strong>{store.name}</strong></td>
                    <td style={s.td}>{store.address}</td>
                    <td style={s.td}>⭐ {store.overall_rating || 'No ratings yet'}</td>
                    <td style={s.td}>{store.my_rating ? `⭐ ${store.my_rating}` : <span style={{color:'#94a3b8'}}>Not rated</span>}</td>
                    <td style={s.td}>
                      <div style={{display:'flex', gap:8, alignItems:'center'}}>
                        <select style={s.select} value={ratingInput[store.id] || store.my_rating || ''}
                          onChange={e => setRatingInput({...ratingInput, [store.id]: e.target.value})}>
                          <option value="">Select</option>
                          {[1,2,3,4,5].map(n => <option key={n} value={n}>{'⭐'.repeat(n)} ({n})</option>)}
                        </select>
                        <button style={s.rateBtn} onClick={() => submitRating(store)}>
                          {store.my_rating ? 'Update' : 'Submit'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {stores.length === 0 && <tr><td colSpan={5} style={{...s.td, textAlign:'center', color:'#94a3b8', padding:32}}>No stores found</td></tr>}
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
              <input style={s.input} type="password" placeholder="New Password (8-16 chars, 1 uppercase, 1 special)" value={changePass.newPassword}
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
  main: { flex:1, padding:32, background:'#f8fafc', overflowX:'auto' },
  filterRow: { display:'flex', gap:12, marginBottom:16 },
  filterInput: { padding:'8px 12px', borderRadius:8, border:'1px solid #e2e8f0', fontSize:14 },
  table: { width:'100%', borderCollapse:'collapse', background:'#fff', borderRadius:12, overflow:'hidden', boxShadow:'0 2px 8px rgba(0,0,0,0.06)' },
  thead: { background:'#f1f5f9' },
  th: { padding:'12px 16px', textAlign:'left', fontSize:13, fontWeight:600, color:'#475569', cursor:'pointer', userSelect:'none' },
  tr: { borderTop:'1px solid #f1f5f9' },
  td: { padding:'12px 16px', fontSize:14, color:'#334155' },
  select: { padding:'6px 10px', borderRadius:6, border:'1px solid #e2e8f0', fontSize:13 },
  rateBtn: { padding:'6px 14px', background:'#4f46e5', color:'#fff', border:'none', borderRadius:6, cursor:'pointer', fontSize:13 },
  form: { maxWidth:480, display:'flex', flexDirection:'column', gap:12, background:'#fff', padding:24, borderRadius:12, boxShadow:'0 2px 8px rgba(0,0,0,0.06)' },
  input: { padding:'12px', borderRadius:8, border:'1px solid #e2e8f0', fontSize:14 },
  btn: { padding:'12px', background:'#4f46e5', color:'#fff', border:'none', borderRadius:8, fontSize:15, cursor:'pointer' },
  success: { background:'#dcfce7', color:'#16a34a', padding:12, borderRadius:8, marginBottom:16 },
  error: { background:'#fee2e2', color:'#dc2626', padding:12, borderRadius:8, marginBottom:16 },
};