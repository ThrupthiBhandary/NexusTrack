import React, { useState } from 'react';
import axios from 'axios';
import { Fingerprint, Lock, Mail } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
function Login() { // ⬅️ Changed name from App to Login
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate(); // ⬅️ NEW: Initialize the navigator

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const response = await axios.post('http://localhost:5001/api/auth/login', {
        email,
        password
      });

      const { token, user } = response.data;
      localStorage.setItem('proofTrackerToken', token);
      localStorage.setItem('userData', JSON.stringify(user));

      // ⬅️ NEW: Redirect to dashboard instead of showing an alert!
      navigate('/dashboard');

    } catch (err) {
      setError(err.response?.data?.error || 'Failed to connect to the server.');
    } finally {
      setIsLoading(false);
    }
  };

  // The return block is EXACTLY the same as your old App.jsx
  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
      <div className="glass-card" style={{ width: '100%', maxWidth: '420px', padding: '40px' }}>

        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <Fingerprint size={48} color="var(--neon-cyan)" style={{ marginBottom: '10px' }} />
          <h2 style={{ fontSize: '28px', fontWeight: '800', letterSpacing: '-1px' }}>
            System <span style={{ color: 'var(--neon-purple)' }}>Access</span>
          </h2>
        </div>

        {error && (
          <div style={{ background: 'rgba(255, 0, 0, 0.2)', border: '1px solid red', padding: '10px', borderRadius: '8px', color: '#ff4444', fontSize: '14px', marginBottom: '15px', textAlign: 'center' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleLogin}>
          <div>
            <label style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: '600' }}>
              <Mail size={12} style={{ marginRight: '5px' }} /> Email Address
            </label>
            <input
              type="email"
              className="input-dark"
              placeholder="thrupthi@test.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: '600' }}>
              <Lock size={12} style={{ marginRight: '5px' }} /> Password
            </label>
            <input
              type="password"
              className="input-dark"
              placeholder="password123•"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn-neon" style={{ width: '100%', marginTop: '10px' }} disabled={isLoading}>
            {isLoading ? 'Authenticating...' : 'Initialize Session'}
          </button>
        </form>
        {/* ADD THIS RIGHT BELOW THE FORM */}
        <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '13px' }}>
          <span style={{ color: 'var(--text-muted)' }}>Don't have an access code? </span>
          <Link to="/register" style={{ color: 'var(--neon-purple)', textDecoration: 'none', fontWeight: 'bold' }}>
            Register Here
          </Link>
        </div>

      </div>
    </div>
  );
}

export default Login;