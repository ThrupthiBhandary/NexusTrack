import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { Fingerprint, Lock, Mail, User } from 'lucide-react';

function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      // 1. Send registration data to the backend
      await axios.post('http://localhost:5001/api/auth/register', {
        name,
        email,
        password,
        role: 'User' // Defaulting to standard user
      });

      // 2. If successful, alert and redirect to Login
      alert('Registration successful! Please initialize your session.');
      navigate('/login');
      
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
      <div className="glass-card" style={{ width: '100%', maxWidth: '420px', padding: '40px' }}>
        
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <Fingerprint size={48} color="var(--neon-purple)" style={{ marginBottom: '10px' }} />
          <h2 style={{ fontSize: '28px', fontWeight: '800', letterSpacing: '-1px' }}>
            New <span style={{ color: 'var(--neon-cyan)' }}>Recruit</span>
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginTop: '5px' }}>
            Create an account to join the network.
          </p>
        </div>

        {error && (
          <div style={{ background: 'rgba(255, 0, 0, 0.2)', border: '1px solid red', padding: '10px', borderRadius: '8px', color: '#ff4444', fontSize: '14px', marginBottom: '15px', textAlign: 'center' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleRegister}>
          <div>
            <label style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: '600' }}>
              <User size={12} style={{ marginRight: '5px' }}/> Full Name
            </label>
            <input 
              type="text" 
              className="input-dark" 
              placeholder="e.g. Thrupthi"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div>
            <label style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: '600' }}>
              <Mail size={12} style={{ marginRight: '5px' }}/> Email Address
            </label>
            <input 
              type="email" 
              className="input-dark" 
              placeholder="thrupthi@team.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label style={{ fontSize: '12px', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: '600' }}>
              <Lock size={12} style={{ marginRight: '5px' }}/> Password
            </label>
            <input 
              type="password" 
              className="input-dark" 
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn-neon" style={{ width: '100%', marginTop: '10px', background: 'linear-gradient(45deg, var(--neon-purple), var(--neon-cyan))' }} disabled={isLoading}>
            {isLoading ? 'Creating Profile...' : 'Register Identity'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '13px' }}>
          <span style={{ color: 'var(--text-muted)' }}>Already have an identity? </span>
          <Link to="/login" style={{ color: 'var(--neon-cyan)', textDecoration: 'none', fontWeight: 'bold' }}>
            Log In Here
          </Link>
        </div>

      </div>
    </div>
  );
}

export default Register;