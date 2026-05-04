import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../api';

function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSignup = async (e) => {
    e.preventDefault();
    setError('');

    // Frontend Validations
    if (!email.toLowerCase().endsWith('@gmail.com')) return setError('Only @gmail.com addresses allowed.');
    if (password !== confirmPassword) return setError('Passwords do not match.');

    try {
      await API.post('/auth/register', { name, email, password });
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Signup failed');
    }
  };

  return (
    <div style={{ maxWidth: '450px', margin: '40px auto', padding: '40px 30px', backgroundColor: '#fff', borderRadius: '12px', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}>
      <div style={{ textAlign: 'center', marginBottom: '30px' }}>
        <h1 style={{ margin: '0 0 10px 0', color: '#2c3e50', fontSize: '28px' }}>🚀 Join GrowthGrid</h1>
        <p style={{ color: '#7f8c8d', margin: 0 }}>Create an account to begin your growth journey.</p>
      </div>
      
      {error && <div style={{ backgroundColor: '#fee2e2', color: '#b91c1c', padding: '10px', borderRadius: '6px', textAlign: 'center', marginBottom: '20px', fontWeight: 'bold' }}>{error}</div>}
      
      <form onSubmit={handleSignup} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '5px', color: '#475569', fontWeight: 'bold', fontSize: '14px' }}>Full Name</label>
          <input type="text" placeholder="Enter your full name" value={name} onChange={(e) => setName(e.target.value)} required style={{ width: '100%', boxSizing: 'border-box', padding: '12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '16px' }} />
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '5px', color: '#475569', fontWeight: 'bold', fontSize: '14px' }}>Email Address (@gmail.com only)</label>
          <input type="email" placeholder="Enter your @gmail.com address" value={email} onChange={(e) => setEmail(e.target.value)} required style={{ width: '100%', boxSizing: 'border-box', padding: '12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '16px' }} />
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '5px', color: '#475569', fontWeight: 'bold', fontSize: '14px' }}>Password</label>
          <input type="password" placeholder="Create password" value={password} onChange={(e) => setPassword(e.target.value)} required style={{ width: '100%', boxSizing: 'border-box', padding: '12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '16px' }} />
        </div>

        <div>
          <label style={{ display: 'block', marginBottom: '5px', color: '#475569', fontWeight: 'bold', fontSize: '14px' }}>Confirm Password</label>
          <input type="password" placeholder="Repeat password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required style={{ width: '100%', boxSizing: 'border-box', padding: '12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '16px' }} />
        </div>

        <button type="submit" style={{ marginTop: '10px', padding: '14px', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '16px', fontWeight: 'bold', transition: 'background-color 0.2s' }}
          onMouseOver={(e) => e.target.style.backgroundColor = '#059669'}
          onMouseOut={(e) => e.target.style.backgroundColor = '#10b981'}
        >Create Account</button>
      </form>
      
      <p style={{ textAlign: 'center', marginTop: '25px', fontSize: '15px', color: '#64748b' }}>Already have an account? <Link to="/" style={{ color: '#10b981', textDecoration: 'none', fontWeight: 'bold' }}>Login here</Link></p>
    </div>
  );
}

export default Signup;