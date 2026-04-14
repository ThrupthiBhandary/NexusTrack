import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Upload, ChevronLeft, Award, Activity, Users } from 'lucide-react';

function WorkspaceDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [events, setEvents] = useState([]);
  const [description, setDescription] = useState('');
  const [file, setFile] = useState(null);
  const [scores, setScores] = useState([]);
  const [uploading, setUploading] = useState(false);
  // Add these near your other states at the top
  const [selectedEvent, setSelectedEvent] = useState(null); // Which node is clicked
  const [commentText, setCommentText] = useState(''); // The text in the input box
  // Get the current logged-in user from localStorage
  const userString = localStorage.getItem('userData');
  const currentUser = userString ? JSON.parse(userString) : null;
  const myId = currentUser?._id || currentUser?.id;
  // ⬅️ State to track which user's timeline we are viewing
  const [filterUser, setFilterUser] = useState(null);

  const fetchScores = async () => {
    try {
      const token = localStorage.getItem('proofTrackerToken');
      const res = await axios.get(`http://localhost:5001/api/scores/workspace/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setScores(res.data);
    } catch (err) { console.error(err); }
  };

  const fetchEvents = async () => {
    try {
      const token = localStorage.getItem('proofTrackerToken');
      const res = await axios.get(`http://localhost:5001/api/progress/workspace/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setEvents(res.data);
    } catch (err) { console.error(err); }
  };

  // ⬅️ Logic to filter the map based on the selected user
  const filteredEvents = filterUser
    ? events.filter(e => e.userId?._id === filterUser._id)
    : events;

  useEffect(() => {
    fetchScores();
    fetchEvents();
  }, [id]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return alert("Select a file first!");

    setUploading(true);
    const formData = new FormData();
    formData.append('proofFile', file);
    formData.append('workspaceId', id);
    formData.append('description', description);

    try {
      const token = localStorage.getItem('proofTrackerToken');
      await axios.post('http://localhost:5001/api/progress/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`
        }
      });
      alert("Proof uploaded! Score updated.");
      setDescription(''); setFile(null);
      fetchEvents();
      fetchScores();
    } catch (err) {
      alert("Upload failed.");
    } finally { setUploading(false); }
  };
  const handleComment = async () => {
    if (!commentText.trim()) return;

    try {
      const token = localStorage.getItem('proofTrackerToken');
      // Send the comment to the backend
      const res = await axios.post(`http://localhost:5001/api/progress/${selectedEvent._id}/comment`,
        { text: commentText },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Update the modal with the new data from the server
      setSelectedEvent(res.data.event);
      setCommentText(''); // Clear the input box
      fetchEvents(); // Refresh the background map just in case
    } catch (err) {
      alert("Failed to send comment.");
    }
  };

  return (
    <div style={{ padding: '40px', maxWidth: '1200px', margin: '0 auto' }}>
      <button onClick={() => navigate('/dashboard')} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', cursor: 'pointer', marginBottom: '20px' }}>
        <ChevronLeft size={20} /> Back to Network
      </button>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '30px' }}>

        {/* LEFT COLUMN: UPLOAD & JOURNEY */}
        <div>
          <div className="glass-card" style={{ padding: '30px', marginBottom: '30px' }}>
            <h2 style={{ color: 'var(--neon-cyan)', marginBottom: '20px' }}>Log Progress Proof</h2>
            <form onSubmit={handleUpload}>
              <textarea
                className="input-dark"
                placeholder="What did you accomplish?"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
              <input
                type="file"
                onChange={(e) => setFile(e.target.files[0])}
                style={{ marginBottom: '20px', display: 'block', color: 'var(--text-muted)' }}
              />
              <button type="submit" className="btn-neon" disabled={uploading}>
                {uploading ? 'Uploading...' : 'Transmit Proof'} <Upload size={16} style={{ marginLeft: '8px' }} />
              </button>
            </form>
          </div>

          {/* NEURAL JOURNEY MAP (Upgraded) */}
          <div className="glass-card" style={{ padding: '30px', position: 'relative', overflow: 'hidden' }}>
            {/* Deep space starry background effect */}
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, background: 'radial-gradient(circle at center, rgba(176, 38, 255, 0.05) 0%, transparent 70%)', zIndex: 0, pointerEvents: 'none' }}></div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', position: 'relative', zIndex: 1 }}>
              <h3 style={{ color: filterUser ? 'var(--neon-purple)' : 'var(--neon-cyan)' }}>
                {filterUser ? `${filterUser.name}'s Journey` : 'Team Neural Map'}
              </h3>

              {/* Reset Button (Only shows when viewing a specific user) */}
              {filterUser && (
                <button
                  onClick={() => setFilterUser(null)}
                  style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid var(--text-muted)', color: 'white', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12px' }}
                >
                  <Users size={14} /> View Entire Team
                </button>
              )}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '0px', padding: '20px 40px 60px 40px', overflowX: 'auto', position: 'relative', zIndex: 1 }}>
              {filteredEvents.length === 0 ? (
                <p style={{ color: 'var(--text-muted)' }}>No data nodes detected in this sector.</p>
              ) : (
                filteredEvents.map((event, index) => (
                  <React.Fragment key={event._id}>

                    {/* THE NODE WRAPPER */}
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>

                      {/* THE GLOWING CIRCLE */}
                      <div
                        className="neural-node-premium"
                        title={event.description}
                        style={{
                          width: '55px', height: '55px', borderRadius: '50%',
                          /* ⬅️ REMOVED: marginLeft */
                          background: filterUser ? 'rgba(176, 38, 255, 0.1)' : 'rgba(0, 240, 255, 0.1)',
                          border: `2px solid ${filterUser ? 'var(--neon-purple)' : 'var(--neon-cyan)'}`,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          boxShadow: `0 0 20px ${filterUser ? 'rgba(176, 38, 255, 0.4)' : 'rgba(0, 240, 255, 0.4)'}`,
                          cursor: 'pointer', zIndex: 2
                        }}
                        onClick={() => setSelectedEvent(event)}
                      >
                        <Activity size={20} color={filterUser ? 'var(--neon-purple)' : 'var(--neon-cyan)'} />
                      </div>

                      {/* DYNAMIC SMART LABEL */}
                      <div
                        style={{ position: 'absolute', top: '65px', width: '130px', textAlign: 'center', left: '50%', transform: 'translateX(-50%)' }}
                        title={filterUser ? event.description : event.userId?.name}
                      >
                        {/* ⬅️ FIX: Removed 'whiteSpace: nowrap' and 'textOverflow' so long text can wrap to a second line cleanly! */}
                        <div style={{ fontSize: '11px', color: 'var(--text-bright)', fontWeight: '600', lineHeight: '1.4' }}>
                          {filterUser ? event.description : event.userId?.name}
                        </div>
                        <div style={{ fontSize: '9px', color: 'var(--text-muted)', marginTop: '4px' }}>
                          {new Date(event.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>

                    {/* THE CONNECTOR LINE */}
                    {index !== filteredEvents.length - 1 && (
                      <div className="path-line" style={{
                        height: '3px', width: '100px',
                        /* ⬅️ NEW: Negative margins pull the line slightly inside the nodes so they touch perfectly */
                        marginLeft: '-2px', marginRight: '-2px', zIndex: 1,
                        background: filterUser ? 'linear-gradient(90deg, var(--neon-purple), rgba(176,38,255,0.3))' : 'linear-gradient(90deg, var(--neon-cyan), var(--neon-purple))',
                        flexShrink: 0, opacity: 0.7
                      }}></div>
                    )}
                  </React.Fragment>
                ))
              )}
            </div>
            <p style={{ fontSize: '12px', marginTop: '10px', color: 'var(--text-muted)', textAlign: 'center' }}>[ Signal Strength Optimal ]</p>
          </div>
        </div>

        {/* RIGHT COLUMN: LEADERBOARD */}
        <div className="glass-card" style={{ padding: '24px', height: 'fit-content' }}>
          <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <Award color="var(--neon-purple)" /> Contribution Ranking
          </h3>

          <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '15px' }}>
            Click a member to view their isolated timeline.
          </div>

          {scores.map((s) => (
            <div
              key={s._id}
              onClick={() => setFilterUser(s.userId)} // ⬅️ Triggers the isolated view!
              style={{
                display: 'flex', justifyContent: 'space-between', padding: '12px 10px',
                borderBottom: '1px solid var(--glass-border)', cursor: 'pointer', borderRadius: '8px',
                transition: 'all 0.2s',
                // Highlight the active user in the list
                background: filterUser?._id === s.userId?._id ? 'rgba(176, 38, 255, 0.15)' : 'transparent',
                borderLeft: filterUser?._id === s.userId?._id ? '3px solid var(--neon-purple)' : '3px solid transparent'
              }}
            >
              <div>
                <div style={{ fontWeight: '600', fontSize: '14px', color: filterUser?._id === s.userId?._id ? 'var(--neon-purple)' : 'white' }}>
                  {s.userId?.name}
                </div>
                <div style={{ fontSize: '11px', color: 'var(--neon-cyan)' }}>Streak: {s.currentStreak} 🔥</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ color: 'var(--neon-purple)', fontWeight: '800' }}>{s.activityScore}</div>
                <div style={{ fontSize: '10px', color: 'var(--text-muted)' }}>PTS</div>
              </div>
            </div>
          ))}
        </div>

      </div>
      {/* 💬 GLASS COMMENT MODAL */}
      {selectedEvent && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(0,0,0,0.85)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 9999, backdropFilter: 'blur(8px)' }}>

          <div className="glass-card" style={{ width: '90%', maxWidth: '900px', height: '80vh', display: 'flex', flexDirection: 'column', overflow: 'hidden', border: '1px solid var(--neon-purple)', boxShadow: '0 0 40px rgba(176, 38, 255, 0.2)' }}>

            {/* Modal Header */}
            <div style={{ padding: '20px', borderBottom: '1px solid var(--glass-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.5)' }}>
              <div>
                <h3 style={{ color: 'var(--text-bright)', fontSize: '18px', margin: 0 }}>Proof Log: {selectedEvent.description}</h3>
                <span style={{ fontSize: '12px', color: 'var(--neon-cyan)' }}>Uploaded by {selectedEvent.userId?.name}</span>
              </div>
              <button onClick={() => setSelectedEvent(null)} style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', fontSize: '24px', lineHeight: '1' }}>
                &times;
              </button>
            </div>

            {/* Modal Body (Split Layout) */}
            <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

              {/* Left Side: Smart File Viewer */}
              <div style={{ flex: 1, borderRight: '1px solid var(--glass-border)', padding: '20px', display: 'flex', justifyContent: 'center', alignItems: 'center', background: 'rgba(0,0,0,0.2)' }}>
                {selectedEvent.fileUrl ? (
                  
                  /* Check if it's an Image */
                  selectedEvent.fileUrl.match(/\.(jpeg|jpg|gif|png|webp|heic)$/i) ? (
                    <img 
                      src={`http://localhost:5001${selectedEvent.fileUrl}`} 
                      alt="Proof" 
                      style={{ maxWidth: '100%', maxHeight: '100%', borderRadius: '8px', border: '1px solid var(--glass-border)' }} 
                    />
                  ) : 
                  
                  /* Check if it's a Video */
                  selectedEvent.fileUrl.match(/\.(mp4|webm|ogg)$/i) ? (
                    <video 
                      controls 
                      src={`http://localhost:5001${selectedEvent.fileUrl}`} 
                      style={{ maxWidth: '100%', maxHeight: '100%', borderRadius: '8px', border: '1px solid var(--glass-border)' }} 
                    />
                  ) : 
                  
                  /* If it's a PDF, ZIP, DOCX, or anything else: Show a Download Button */
                  (
                    <div style={{ textAlign: 'center', padding: '30px', background: 'rgba(0, 240, 255, 0.05)', borderRadius: '12px', border: '1px dashed var(--neon-cyan)' }}>
                      <div style={{ fontSize: '40px', marginBottom: '15px' }}>📄</div>
                      <h4 style={{ color: 'var(--text-bright)', marginBottom: '5px' }}>Document Uploaded</h4>
                      <p style={{ color: 'var(--text-muted)', fontSize: '12px', marginBottom: '20px' }}>This file type requires external viewing.</p>
                      <a 
                        href={`http://localhost:5001${selectedEvent.fileUrl}`} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="btn-neon" 
                        style={{ textDecoration: 'none', display: 'inline-block' }}
                      >
                        Access Encrypted File
                      </a>
                    </div>
                  )

                ) : (
                  <p style={{ color: 'var(--text-muted)' }}>No visual data attached.</p>
                )}
              </div>

             {/* Right Side: The Conversation Thread */}
              <div style={{ width: '350px', display: 'flex', flexDirection: 'column', background: 'rgba(10, 15, 30, 0.6)' }}>

                {/* Chat History Area (Scrollable) */}
                <div style={{ flex: 1, padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  {selectedEvent.comments?.length === 0 ? (
                    <div style={{ color: 'var(--text-muted)', textAlign: 'center', marginTop: '50px', fontSize: '13px' }}>
                      No comments yet. Initiate the discussion.
                    </div>
                  ) : (
                    selectedEvent.comments?.map((comment, idx) => {
                      // ⬅️ THE MAGIC LOGIC: Is this comment mine?
                      const isMe = comment.user?._id === myId;

                      return (
                        <div key={idx} style={{ 
                          display: 'flex', 
                          gap: '10px', 
                          // ⬅️ FLIPS THE LAYOUT TO THE RIGHT IF IT'S YOU
                          flexDirection: isMe ? 'row-reverse' : 'row', 
                          alignSelf: isMe ? 'flex-end' : 'flex-start',
                          maxWidth: '85%' // Prevents bubbles from stretching all the way across
                        }}>
                          
                          {/* THE AVATAR */}
                          <div style={{ width: '30px', height: '30px', borderRadius: '50%', background: isMe ? 'var(--neon-cyan)' : 'var(--neon-purple)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: isMe ? 'black' : 'white', fontSize: '12px', fontWeight: 'bold', flexShrink: 0 }}>
                            {comment.user?.name ? comment.user.name.charAt(0).toUpperCase() : '?'}
                          </div>

                          {/* THE CHAT BUBBLE */}
                          <div style={{ 
                            background: isMe ? 'rgba(0, 240, 255, 0.1)' : 'rgba(255,255,255,0.05)', 
                            padding: '10px 12px', 
                            // ⬅️ WhatsApp style pointy corners!
                            borderRadius: isMe ? '12px 0 12px 12px' : '0 12px 12px 12px', 
                            border: `1px solid ${isMe ? 'var(--neon-cyan)' : 'var(--glass-border)'}` 
                          }}>
                            
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px', gap: '15px', flexDirection: isMe ? 'row-reverse' : 'row' }}>
                              <span style={{ fontSize: '11px', color: isMe ? 'var(--neon-cyan)' : 'var(--neon-purple)', fontWeight: 'bold' }}>
                                {isMe ? 'You' : comment.user?.name}
                              </span>
                              <span style={{ fontSize: '9px', color: 'var(--text-muted)' }}>
                                {new Date(comment.createdAt).toLocaleString('en-US', {
                                  month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true
                                })}
                              </span>
                            </div>
                            
                            <div style={{ fontSize: '13px', color: 'var(--text-bright)', lineHeight: '1.4', textAlign: isMe ? 'right' : 'left' }}>
                              {comment.text}
                            </div>

                          </div>
                        </div>
                      );
                    })
                    
                  )}
                </div>

                {/* THE SINGLE INPUT AREA */}
                <div style={{ padding: '15px', borderTop: '1px solid var(--glass-border)', background: 'rgba(0,0,0,0.8)' }}>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <input
                      type="text"
                      className="input-dark"
                      placeholder="Transmit message..."
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleComment()}
                      style={{ flex: 1, margin: 0, padding: '10px' }}
                    />
                    <button onClick={handleComment} className="btn-neon" style={{ padding: '0 15px', display: 'flex', alignItems: 'center' }}>
                      Send
                    </button>
                  </div>
                </div>

              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default WorkspaceDetail;