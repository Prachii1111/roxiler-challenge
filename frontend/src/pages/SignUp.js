import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../context/api';

export default function Signup() {
  const [form, setForm] = useState({ name:'', email:'', password:'', address:'' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setSuccess('');
    try {
      await api.post('/auth/signup', form);
      setSuccess('Account created! Redirecting to login...');
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Signup failed');
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>Create Account</h2>
        {error && <div style={styles.error}>{error}</div>}
        {success && <div style={styles.success}>{success}</div>}
        <form onSubmit={handleSubmit}>
          <label style={styles.label}>Name (20-60 characters)</label>
          <input style={styles.input} placeholder="Your full name" value={form.name}
            onChange={e => setForm({...form, name: e.target.value})} required />
          <label style={styles.label}>Email</label>
          <input style={styles.input} type="email" placeholder="you@email.com" value={form.email}
            onChange={e => setForm({...form, email: e.target.value})} required />
          <label style={styles.label}>Password (8-16 chars, 1 uppercase, 1 special)</label>
          <input style={styles.input} type="password" placeholder="Password" value={form.password}
            onChange={e => setForm({...form, password: e.target.value})} required />
          <label style={styles.label}>Address (optional, max 400 chars)</label>
          <textarea style={{...styles.input, height:80, resize:'vertical'}} placeholder="Your address" value={form.address}
            onChange={e => setForm({...form, address: e.target.value})} />
          <button style={styles.btn} type="submit">Create Account</button>
        </form>
        <p style={{textAlign:'center', marginTop:16}}>
          Already have an account? <Link to="/login" style={{color:'#4f46e5'}}>Login</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  container: { minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#f1f5f9', padding:20 },
  card: { background:'#fff', padding:'40px', borderRadius:'12px', boxShadow:'0 4px 24px rgba(0,0,0,0.1)', width:'100%', maxWidth:'480px' },
  title: { textAlign:'center', color:'#1e293b', marginBottom:24 },
  label: { display:'block', fontSize:'13px', color:'#64748b', marginBottom:4 },
  input: { width:'100%', padding:'12px', marginBottom:'16px', borderRadius:'8px', border:'1px solid #e2e8f0', fontSize:'14px', boxSizing:'border-box' },
  btn: { width:'100%', padding:'12px', background:'#4f46e5', color:'#fff', border:'none', borderRadius:'8px', fontSize:'16px', cursor:'pointer' },
  error: { background:'#fee2e2', color:'#dc2626', padding:'10px', borderRadius:'8px', marginBottom:'16px', fontSize:'14px' },
  success: { background:'#dcfce7', color:'#16a34a', padding:'10px', borderRadius:'8px', marginBottom:'16px', fontSize:'14px' },
};