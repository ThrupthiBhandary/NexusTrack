import React from 'react';
import { Link } from 'react-router-dom';
import { Activity, Shield, Zap, ChevronRight, Fingerprint, Network } from 'lucide-react';

function Landing() {
    return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}>
            {/* 🌟 Drifting Data Nodes */}
            <div className="data-node node-1"></div>
            <div className="data-node node-2"></div>
            <div className="data-node node-3"></div>
            <div className="data-node node-4"></div>
            <div className="data-node node-5"></div>
            {/* 🌌 Deep Space Background Effects */}
            <div style={{ position: 'absolute', top: '-10%', left: '-10%', width: '500px', height: '500px', background: 'radial-gradient(circle, rgba(0, 240, 255, 0.15) 0%, transparent 70%)', zIndex: -1 }}></div>
            <div style={{ position: 'absolute', bottom: '-10%', right: '-10%', width: '600px', height: '600px', background: 'radial-gradient(circle, rgba(176, 38, 255, 0.1) 0%, transparent 70%)', zIndex: -1 }}></div>

            {/* 🔝 Navbar */}
            <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px 50px', borderBottom: '1px solid var(--glass-border)', background: 'var(--glass-bg)', backdropFilter: 'blur(10px)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <Activity color="var(--neon-cyan)" size={28} />
                    <span style={{ fontSize: '20px', fontWeight: '800', letterSpacing: '1px', color: 'white' }}>
                        NEXUS<span style={{ color: 'var(--neon-purple)' }}>TRACK</span>
                    </span>
                </div>
                <div style={{ display: 'flex', gap: '15px' }}>
                    <Link to="/login" style={{ color: 'white', textDecoration: 'none', padding: '10px 20px', fontWeight: '600', transition: 'color 0.3s' }} onMouseEnter={(e) => e.target.style.color = 'var(--neon-cyan)'} onMouseLeave={(e) => e.target.style.color = 'white'}>
                        Log In
                    </Link>
                    <Link to="/register" className="btn-neon" style={{ textDecoration: 'none', padding: '10px 24px' }}>
                        Initialize Setup
                    </Link>
                </div>
            </nav>

            {/* 🦸‍♂️ Hero Section */}
            <main style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center', padding: '80px 20px' }}>

                <div className="floating-icon" style={{ marginBottom: '30px', background: 'rgba(176, 38, 255, 0.1)', padding: '20px', borderRadius: '50%', border: '2px solid var(--neon-purple)', boxShadow: '0 0 30px rgba(176, 38, 255, 0.4)' }}>
                    <Network size={48} color="var(--neon-cyan)" />
                </div>

                <h1 style={{ fontSize: '56px', fontWeight: '800', lineHeight: '1.1', marginBottom: '20px', maxWidth: '800px' }}>
                    Visualizing Work Through <br />
                    <span style={{ background: 'linear-gradient(90deg, var(--neon-cyan), var(--neon-purple))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                        Neural Progress Mapping
                    </span>
                </h1>

                <p style={{ fontSize: '18px', color: 'var(--text-muted)', maxWidth: '600px', marginBottom: '40px', lineHeight: '1.6' }}>
                    Stop guessing who did what. Upload proof, earn contribution points, and watch your team's workflow evolve on a real-time, interactive journey map.
                </p>

                <div style={{ display: 'flex', gap: '20px' }}>
                    <Link to="/register" className="btn-neon btn-pulse" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '10px', fontSize: '16px', padding: '15px 30px' }}>
                        Enter The Grid <ChevronRight size={18} />
                    </Link>
                </div>
            </main>

            {/* ✨ Features Grid */}
            <section style={{ padding: '60px 50px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '30px', background: 'rgba(0,0,0,0.4)', borderTop: '1px solid var(--glass-border)' }}>

                <div className="glass-card animate-up delay-1" style={{ padding: '30px', textAlign: 'left', transition: 'transform 0.3s' }} onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-10px)'} onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
                    <Activity size={32} color="var(--neon-cyan)" style={{ marginBottom: '20px' }} />
                    <h3 style={{ fontSize: '20px', marginBottom: '10px' }}>Neural Journey Maps</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '14px', lineHeight: '1.5' }}>Every piece of uploaded proof generates a node on a chronological timeline. Filter by user or view the entire team's neural path.</p>
                </div>

                <div className="glass-card animate-up delay-2" style={{ padding: '30px', textAlign: 'left', transition: 'transform 0.3s' }} onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-10px)'} onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
                    <Zap size={32} color="var(--neon-purple)" style={{ marginBottom: '20px' }} />
                    <h3 style={{ fontSize: '20px', marginBottom: '10px' }}>Algorithmic Scoring</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '14px', lineHeight: '1.5' }}>Our custom engine calculates activity scores and consistency streaks to automatically rank contributors on a live leaderboard.</p>
                </div>

                <div className="glass-card animate-up delay-3" style={{ padding: '30px', textAlign: 'left', transition: 'transform 0.3s' }} onMouseEnter={(e) => e.currentTarget.style.transform = 'translateY(-10px)'} onMouseLeave={(e) => e.currentTarget.style.transform = 'translateY(0)'}>
                    <Shield size={32} color="var(--neon-cyan)" style={{ marginBottom: '20px' }} />
                    <h3 style={{ fontSize: '20px', marginBottom: '10px' }}>Manager Approvals</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '14px', lineHeight: '1.5' }}>Ironclad security. Users must apply to join your workspace via invite codes, and remain in a waiting room until the manager approves.</p>
                </div>

            </section>

            {/* 👣 Footer - Option 3 */}
            <footer style={{ textAlign: 'center', padding: '30px', borderTop: '1px solid var(--glass-border)', color: 'var(--text-muted)', fontSize: '12px' }}>
                NexusTrack v1.0 | Visualizing Work, Together.
            </footer>

        </div>
    );
}

export default Landing;