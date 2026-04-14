import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FolderGit2, LogOut, Plus, Users, UserCheck, UserX, Clock } from 'lucide-react';

function Dashboard() {
  const navigate = useNavigate();
  const [workspaces, setWorkspaces] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  
  const [newWSName, setNewWSName] = useState('');
  const [newWSDesc, setNewWSDesc] = useState('');
  const [joinCode, setJoinCode] = useState('');
  
  const userString = localStorage.getItem('userData');
  const user = userString ? JSON.parse(userString) : { name: 'Agent' };

  const fetchWorkspaces = async () => {
    try {
      const token = localStorage.getItem('proofTrackerToken');
      if (!token) {
        navigate('/login');
        return;
      }
      const response = await axios.get('http://localhost:5001/api/workspaces/my-workspaces', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setWorkspaces(response.data);
    } catch (err) {
      setError('Failed to load workspaces.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkspaces();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('proofTrackerToken');
    localStorage.removeItem('userData');
    navigate('/login');
  };

  const handleCreateWorkspace = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('proofTrackerToken');
      const response = await axios.post('http://localhost:5001/api/workspaces/create', 
        { name: newWSName, description: newWSDesc },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setWorkspaces([...workspaces, response.data.workspace]);
      setShowCreateModal(false);
      setNewWSName(''); setNewWSDesc('');
    } catch (err) {
      alert(err.response?.data?.error || "Creation failed");
    }
  };

  const handleJoinWorkspace = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('proofTrackerToken');
      const response = await axios.post('http://localhost:5001/api/workspaces/join', 
        { inviteCode: joinCode },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      // ⬅️ Updated: Show a friendly message for the pending state
      alert(response.data.message || "Request sent to manager!");
      setShowJoinModal(false);
      setJoinCode('');
      fetchWorkspaces(); // Refresh to show pending status if applicable
    } catch (err) {
      alert(err.response?.data?.error || "Join failed");
    }
  };

  // ⬅️ NEW: Function for Managers to Approve/Reject members
  const handleApproval = async (e, workspaceId, userId, action) => {
    e.stopPropagation(); // Prevents clicking the card and navigating
    try {
      const token = localStorage.getItem('proofTrackerToken');
      await axios.post('http://localhost:5001/api/workspaces/approve', 
        { workspaceId, userId, action },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchWorkspaces(); // Refresh the list to show the new member count
    } catch (err) {
      alert("Action failed.");
    }
  };

  return (
    <div style={{ padding: '40px', maxWidth: '1200px', margin: '0 auto' }}>
      
      {/* Header Section */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
        <div>
          <h1 style={{ color: 'var(--neon-cyan)', fontSize: '32px', fontWeight: '800' }}>
            Core Dashboard
          </h1>
          <p style={{ color: 'var(--text-muted)' }}>Welcome back, {user.name}</p>
        </div>
        <button onClick={handleLogout} className="btn-neon" style={{ background: 'transparent', border: '1px solid var(--neon-purple)', padding: '8px 16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <LogOut size={16} /> Disconnect
        </button>
      </div>

      {/* Action Buttons */}
      <div style={{ display: 'flex', gap: '15px', marginBottom: '30px' }}>
        <button className="btn-neon" style={{ display: 'flex', alignItems: 'center', gap: '8px' }} onClick={() => setShowCreateModal(true)}>
          <Plus size={18} /> Create Workspace
        </button>
        <button className="btn-neon" style={{ background: 'transparent', border: '1px solid var(--neon-cyan)' }} onClick={() => setShowJoinModal(true)}>
          Join Workspace
        </button>
      </div>

      {error && <div style={{ color: '#ff4444', marginBottom: '20px' }}>{error}</div>}

      {/* Workspaces Grid */}
      {isLoading ? (
        <p style={{ color: 'var(--neon-cyan)' }}>Scanning network for workspaces...</p>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '20px' }}>
          
          {workspaces.map((workspace) => {
            // ⬅️ SAFELY GET THE USER ID
            const myId = user._id || user.id; 
            
            const isManager = workspace.manager === myId;
            
            // Check if the user is in the pending requests list (handling populated objects)
            const isPending = workspace.pendingRequests?.some(reqUser => (reqUser._id || reqUser) === myId);

            return (
              <div key={workspace._id} className="glass-card" 
                   onClick={() => !isPending && navigate(`/workspace/${workspace._id}`)} 
                   style={{ padding: '24px', cursor: isPending ? 'not-allowed' : 'pointer', transition: 'all 0.3s', opacity: isPending ? 0.7 : 1 }} 
                   onMouseEnter={(e) => !isPending && (e.currentTarget.style.borderColor = 'var(--neon-cyan)')}
                   onMouseLeave={(e) => (e.currentTarget.style.borderColor = 'var(--glass-border)')}>
                
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '15px' }}>
                  <FolderGit2 color={isManager ? "var(--neon-purple)" : "var(--neon-cyan)"} />
                  <h3 style={{ fontSize: '20px', fontWeight: '600' }}>{workspace.name}</h3>
                </div>
                
                <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '20px', minHeight: '40px' }}>
                  {workspace.description || 'No description provided.'}
                </p>

                {/* 👑 MANAGER VIEW: The Pending Approval Queue */}
                {isManager && workspace.pendingRequests?.length > 0 && (
                  <div onClick={(e) => e.stopPropagation()} style={{ marginBottom: '20px', padding: '15px', background: 'rgba(176, 38, 255, 0.05)', borderRadius: '12px', border: '1px solid rgba(176, 38, 255, 0.2)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--neon-purple)', fontSize: '12px', fontWeight: 'bold', marginBottom: '15px' }}>
                      <Clock size={14} /> {workspace.pendingRequests.length} ACCESS REQUESTS
                    </div>
                    
                    {/* List every person waiting to join with their real name */}
                    {workspace.pendingRequests.map(pendingUser => (
                      <div key={pendingUser._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', background: 'rgba(0,0,0,0.3)', padding: '8px 12px', borderRadius: '6px' }}>
                         <span style={{ fontSize: '13px', color: 'white', fontWeight: '600' }}>{pendingUser.name}</span>
                         <div style={{ display: 'flex', gap: '5px' }}>
                           <button onClick={(e) => handleApproval(e, workspace._id, pendingUser._id, 'approve')} className="btn-neon" style={{ padding: '6px', fontSize: '10px', borderRadius: '4px' }} title="Approve">
                             <UserCheck size={16} />
                           </button>
                           <button onClick={(e) => handleApproval(e, workspace._id, pendingUser._id, 'reject')} style={{ background: 'transparent', border: '1px solid #ff4444', color: '#ff4444', borderRadius: '4px', padding: '6px', cursor: 'pointer' }} title="Reject">
                             <UserX size={16} />
                           </button>
                         </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* 🧍 MEMBER VIEW: The Pending Status Badge */}
                {isPending && (
                  <div style={{ color: 'var(--neon-cyan)', fontSize: '12px', marginBottom: '15px', padding: '10px', background: 'rgba(0, 240, 255, 0.1)', borderRadius: '6px', borderLeft: '3px solid var(--neon-cyan)' }}>
                    ⌛ <strong>Access requested.</strong> Awaiting manager verification...
                  </div>
                )}
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--glass-border)', paddingTop: '15px' }}>
                  <span style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <Users size={14} /> {workspace.members.length} Members
                  </span>
                  {isManager && (
                    <span style={{ fontSize: '12px', color: 'var(--neon-cyan)', background: 'rgba(0, 240, 255, 0.1)', padding: '4px 8px', borderRadius: '4px' }}>
                      Code: {workspace.inviteCode}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modals remain the same... */}
      {showCreateModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.8)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, backdropFilter: 'blur(5px)' }}>
          <div className="glass-card" style={{ padding: '30px', width: '400px' }}>
            <h2 style={{ marginBottom: '20px', color: 'var(--neon-purple)' }}>Initialize Project</h2>
            <form onSubmit={handleCreateWorkspace}>
              <input className="input-dark" placeholder="Project Name" value={newWSName} onChange={(e) => setNewWSName(e.target.value)} required />
              <textarea className="input-dark" placeholder="Brief Description" style={{ height: '80px' }} value={newWSDesc} onChange={(e) => setNewWSDesc(e.target.value)} />
              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="submit" className="btn-neon" style={{ flex: 1 }}>Create</button>
                <button type="button" onClick={() => setShowCreateModal(false)} style={{ flex: 1, background: 'transparent', border: '1px solid var(--text-muted)', color: 'white', borderRadius: '8px' }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showJoinModal && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.8)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000, backdropFilter: 'blur(5px)' }}>
          <div className="glass-card" style={{ padding: '30px', width: '400px' }}>
            <h2 style={{ marginBottom: '20px', color: 'var(--neon-cyan)' }}>Enter Invite Code</h2>
            <form onSubmit={handleJoinWorkspace}>
              <input className="input-dark" placeholder="e.g. WI9S3T" value={joinCode} onChange={(e) => setJoinCode(e.target.value)} required />
              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="submit" className="btn-neon" style={{ flex: 1 }}>Join Network</button>
                <button type="button" onClick={() => setShowJoinModal(false)} style={{ flex: 1, background: 'transparent', border: '1px solid var(--text-muted)', color: 'white', borderRadius: '8px' }}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;