import React, { useState, useEffect } from 'react';
import API from '../api';
import '../App.css';

function Dashboard() {
  const [habits, setHabits] = useState([]);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Work');
  const [customCategory, setCustomCategory] = useState(''); 
  const [loading, setLoading] = useState(true);

  // --- NEW SEARCH STATE ---
  const [searchKeyword, setSearchKeyword] = useState('');
  const [searchCategory, setSearchCategory] = useState('All'); 

  // Editing State
  const [editingHabitId, setEditingHabitId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editCategory, setEditCategory] = useState('Work');
  const [editCustomCategory, setEditCustomCategory] = useState(''); 

  const userId = localStorage.getItem('userId');
  
  const getFormattedDateString = (dateObj) => {
    const offset = dateObj.getTimezoneOffset() * 60000;
    return new Date(dateObj.getTime() - offset).toISOString().split('T')[0];
  };

  const todayString = getFormattedDateString(new Date());
  const [selectedDate, setSelectedDate] = useState(todayString);
  const [currentTime, setCurrentTime] = useState(new Date().toLocaleTimeString());

  const isToday = selectedDate === todayString;
  const isPastDay = selectedDate < todayString;

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date().toLocaleTimeString()), 1000);
    return () => clearInterval(timer);
  }, []);

  const changeDateByDays = (days) => {
      const current = new Date(selectedDate + 'T12:00:00');
      current.setDate(current.getDate() + days);
      setSelectedDate(getFormattedDateString(current));
  };

  const calculateStreak = (logs) => {
    if (!logs || logs.length === 0) return 0;
    const doneDates = logs.map(l => l.date.split('T')[0]);
    let streak = 0;
    let curr = new Date(); 
    if (!doneDates.includes(todayString)) curr.setDate(curr.getDate() - 1);
    while (true) {
      const checkStr = getFormattedDateString(curr);
      if (doneDates.includes(checkStr)) {
        streak++; curr.setDate(curr.getDate() - 1);
      } else break;
    }
    return streak;
  };

  // --- EXTRACTED FETCH FUNCTION FOR REUSE ---
  const fetchAllHabits = async () => {
    setLoading(true);
    try {
      const res = await API.get(`/habits/${userId}`);
      setHabits(res.data);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    if (userId) fetchAllHabits();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const addHabit = async (e) => {
    e.preventDefault();
    const finalCategory = category === 'Custom' ? customCategory : category;
    
    try {
      const res = await API.post(`/habits/${userId}`, { title, category: finalCategory });
      setHabits(res.data); 
      setTitle('');
      setCategory('Work'); 
      setCustomCategory(''); 
    } catch (err) { console.error(err); }
  };

  const deleteHabit = async (habitId) => {
    if (!window.confirm("Delete this habit permanently?")) return;
    try {
      const res = await API.delete(`/habits/${userId}/${habitId}`);
      setHabits(res.data);
    } catch (err) { console.error(err); }
  };

  const toggleStatus = async (habitId, isCurrentlyDone) => {
    try {
      const res = await API.patch(`/habits/log/${userId}/${habitId}`, { 
        date: selectedDate, done: !isCurrentlyDone 
      });
      setHabits(res.data);
    } catch (err) { console.error(err); }
  };

  const startEditing = (habit) => {
    setEditingHabitId(habit._id); 
    setEditTitle(habit.title); 
    
    if (['Work', 'Study', 'Health'].includes(habit.category)) {
        setEditCategory(habit.category);
        setEditCustomCategory('');
    } else {
        setEditCategory('Custom');
        setEditCustomCategory(habit.category);
    }
  };
  
  const saveEdit = async (habitId) => {
    const finalEditCategory = editCategory === 'Custom' ? editCustomCategory : editCategory;
    try {
      const res = await API.put(`/habits/${userId}/${habitId}`, { title: editTitle, category: finalEditCategory });
      setHabits(res.data); 
      setEditingHabitId(null);
    } catch (err) { console.error(err); }
  };

  // --- NEW SEARCH FUNCTIONS ---
  const handleSearch = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await API.get(`/habits/${userId}`);
      const keyword = searchKeyword.trim().toLowerCase();
      const filteredHabits = res.data.filter((habit) => {
        const categoryMatch = searchCategory === 'All' || habit.category === searchCategory;
        const keywordMatch = !keyword ||
          habit.title.toLowerCase().includes(keyword) ||
          habit.category.toLowerCase().includes(keyword);
        return categoryMatch && keywordMatch;
      });
      setHabits(filteredHabits);
    } catch (error) {
      console.error("Error searching habits:", error);
    } finally {
      setLoading(false);
    }
  };

  const clearSearch = () => {
    setSearchKeyword('');
    setSearchCategory('All');
    fetchAllHabits(); // Puts all the habits back on the screen
  };

  return (
    <div style={{ padding: '20px' }}>
      
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'white', padding: '15px 20px', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)', marginBottom: '30px', flexWrap: 'wrap', gap: '15px' }}>
        <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#64748b' }}>🕒 {currentTime}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button onClick={() => changeDateByDays(-1)} style={{ padding: '8px 12px', cursor: 'pointer', fontWeight: 'bold', color: '#475569', borderRadius: '4px', border: '1px solid #cbd5e1', backgroundColor: '#f1f5f9' }}>⬅ Prev</button>
            <input type="date" value={selectedDate} max={todayString} onChange={(e) => setSelectedDate(e.target.value)} style={{ padding: '8px', borderRadius: '6px', border: '1px solid #ccc', fontWeight: 'bold', color: '#3498db' }} />
            <button onClick={() => changeDateByDays(1)} disabled={selectedDate === todayString} style={{ padding: '8px 12px', cursor: selectedDate === todayString ? 'not-allowed' : 'pointer', fontWeight: 'bold', color: '#475569', opacity: selectedDate === todayString ? 0.5 : 1, borderRadius: '4px', border: '1px solid #cbd5e1', backgroundColor: '#f1f5f9' }}>Next ➡</button>
        </div>
        {selectedDate !== todayString ? (
          <button onClick={() => setSelectedDate(todayString)} style={{ padding: '8px 12px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>Back to Today</button>
        ) : <div style={{ width: '100px' }}></div>}
      </div>

      {/* Add Form */}
      {selectedDate === todayString && (
        <div style={{ backgroundColor: '#f9f9f9', padding: '20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)', marginBottom: '30px' }}>
          <h3 style={{ marginTop: 0 }}>➕ Add New Habit</h3>
          <form onSubmit={addHabit} style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <input type="text" placeholder="Task (e.g., Read 10 pages, Drink water)" value={title} onChange={(e) => setTitle(e.target.value)} required style={{ flex: 1, minWidth: '200px', padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }} />
            
            <select value={category} onChange={(e) => setCategory(e.target.value)} style={{ padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }}>
              <option value="Work">Work</option>
              <option value="Study">Study</option>
              <option value="Health">Health</option>
              <option value="Custom">Custom...</option>
            </select>

            {category === 'Custom' && (
                <input type="text" placeholder="Enter custom type" value={customCategory} onChange={(e) => setCustomCategory(e.target.value)} required style={{ padding: '10px', borderRadius: '4px', border: '1px solid #ccc', minWidth: '150px' }} />
            )}

            <button type="submit" style={{ padding: '10px 20px', backgroundColor: '#3498db', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>Add</button>
          </form>
        </div>
      )}

      {/* --- NEW SEARCH BAR UI --- */}
      <div style={{ backgroundColor: '#fff', padding: '15px', borderRadius: '8px', marginBottom: '30px', border: '1px solid #e2e8f0', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
          <h4 style={{ margin: '0 0 10px 0', color: '#475569' }}>🔍 Filter & Search Database</h4>
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              
              <select 
                  value={searchCategory} 
                  onChange={(e) => setSearchCategory(e.target.value)}
                  style={{ padding: '8px', borderRadius: '4px', border: '1px solid #cbd5e1', backgroundColor: '#f8fafc' }}
              >
                  <option value="All">All Categories</option>
                  <option value="Health">Health</option>
                  <option value="Work">Work</option>
                  <option value="Study">Study</option>
              </select>

              <input 
                  type="text" 
                  placeholder="Search habit titles (e.g., water, gym)..." 
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  style={{ flex: 1, padding: '8px', borderRadius: '4px', border: '1px solid #cbd5e1' }}
              />

              <button type="submit" style={{ padding: '8px 16px', backgroundColor: '#64748b', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
                  Search
              </button>
              <button type="button" onClick={clearSearch} style={{ padding: '8px 16px', backgroundColor: '#f1f5f9', color: '#64748b', border: '1px solid #cbd5e1', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>
                  Clear
              </button>
          </form>
      </div>

      {/* Habits Grid */}
      <h3 style={{ color: '#2c3e50' }}>{selectedDate === todayString ? "Active Habits" : "Historical Logs"}</h3>
      
      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px' }}><h3 style={{ color: '#3498db' }}>⏳ Loading...</h3></div>
      ) : (
        <div style={{ display: 'grid', gap: '15px', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
          {habits.length === 0 ? (
            <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '60px', backgroundColor: '#fff', borderRadius: '12px', border: '2px dashed #e2e8f0' }}>
              <span style={{ fontSize: '50px' }}>🔍</span>
              <h3 style={{ color: '#475569', marginTop: '15px' }}>No habits match your criteria.</h3>
              <p style={{ color: '#94a3b8' }}>Try clearing the search or adding a new habit above.</p>
            </div>
          ) : habits.map((habit) => (
            <div key={habit._id} style={{ border: '1px solid #eee', padding: '20px', borderRadius: '12px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', backgroundColor: 'white' }}>
              
              {editingHabitId === habit._id ? (
                <div>
                  <input type="text" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} style={{ width: '100%', boxSizing: 'border-box', padding: '8px', marginBottom: '10px', borderRadius: '4px', border: '1px solid #ccc' }} />
                  
                  <select value={editCategory} onChange={(e) => setEditCategory(e.target.value)} style={{ width: '100%', boxSizing: 'border-box', padding: '8px', marginBottom: '10px', borderRadius: '4px', border: '1px solid #ccc' }}>
                      <option value="Work">Work</option>
                      <option value="Study">Study</option>
                      <option value="Health">Health</option>
                      <option value="Custom">Custom...</option>
                  </select>

                  {editCategory === 'Custom' && (
                      <input type="text" placeholder="Enter custom type" value={editCustomCategory} onChange={(e) => setEditCustomCategory(e.target.value)} required style={{ width: '100%', boxSizing: 'border-box', padding: '8px', marginBottom: '10px', borderRadius: '4px', border: '1px solid #ccc' }} />
                  )}

                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button onClick={() => saveEdit(habit._id)} style={{ flex: 1, backgroundColor: '#10b981', color: 'white', border: 'none', padding: '8px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>Save</button>
                    <button onClick={() => setEditingHabitId(null)} style={{ flex: 1, backgroundColor: '#94a3b8', color: 'white', border: 'none', padding: '8px', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>Cancel</button>
                  </div>
                </div>
              ) : (
                <>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px' }}>
                    <div>
                      <h4 style={{ margin: 0, color: '#2c3e50', fontSize: '18px' }}>{habit.title}</h4>
                      <span style={{ fontSize: '11px', color: '#3498db', fontWeight: 'bold', textTransform: 'uppercase' }}>{habit.category}</span>
                    </div>
                    <div style={{ display: 'flex', gap: '5px' }}>
                      <button onClick={() => startEditing(habit)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px' }}>✏️</button>
                      <button onClick={() => deleteHabit(habit._id)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '16px' }}>🗑️</button>
                    </div>
                  </div>
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', color: '#7f8c8d', marginBottom: '15px', backgroundColor: '#f8fafc', padding: '10px', borderRadius: '6px' }}>
                    <span>📅 This Month: <strong>{habit.logs?.filter(l => new Date(l.date).getMonth() === new Date().getMonth()).length || 0}</strong></span>
                    <span>🔥 Streak: <strong>{calculateStreak(habit.logs)}</strong></span>
                  </div>

                  {habit.logs?.some(log => log.date.includes(selectedDate)) ? (
                    <button 
                      onClick={() => toggleStatus(habit._id, true)} 
                      disabled={isPastDay}
                      style={{ 
                        width: '100%', padding: '10px', 
                        backgroundColor: isPastDay ? '#e2e8f0' : '#dcfce7', 
                        color: isPastDay ? '#94a3b8' : '#15803d', 
                        border: isPastDay ? '2px solid #cbd5e1' : '2px solid #bbf7d0', 
                        borderRadius: '8px', 
                        cursor: isPastDay ? 'not-allowed' : 'pointer', 
                        fontWeight: 'bold' 
                      }} 
                      onMouseOver={(e) => { if(!isPastDay) { e.target.style.backgroundColor = '#fee2e2'; e.target.innerHTML = '↺ Undo'; } }} 
                      onMouseOut={(e) => { if(!isPastDay) { e.target.style.backgroundColor = '#dcfce7'; e.target.innerHTML = '✅ Completed'; } }}
                    >
                      ✅ Completed
                    </button>
                  ) : (
                    <button 
                      onClick={() => toggleStatus(habit._id, false)} 
                      disabled={isPastDay}
                      style={{ 
                        width: '100%', padding: '10px', 
                        backgroundColor: isPastDay ? '#f1f5f9' : (isToday ? '#fef3c7' : '#fee2e2'), 
                        color: isPastDay ? '#94a3b8' : (isToday ? '#d97706' : '#b91c1c'), 
                        border: isPastDay ? '2px solid #e2e8f0' : (isToday ? '2px solid #fde68a' : '2px solid #fecaca'), 
                        borderRadius: '8px', 
                        cursor: isPastDay ? 'not-allowed' : 'pointer', 
                        fontWeight: 'bold' 
                      }} 
                      onMouseOver={(e) => { if(!isPastDay) { e.target.style.backgroundColor = isToday ? '#fde68a' : '#fca5a5'; e.target.innerHTML = '✅ Mark Done'; } }} 
                      onMouseOut={(e) => { if(!isPastDay) { e.target.style.backgroundColor = isToday ? '#fef3c7' : '#fee2e2'; e.target.innerHTML = isToday ? '⏳ Pending' : '❌ Missed'; } }}
                    >
                      {isToday ? '⏳ Pending' : '❌ Missed'}
                    </button>
                  )}
                </>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Dashboard;