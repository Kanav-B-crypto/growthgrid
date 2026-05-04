import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';
import API from '../api';

function Analytics() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const today = new Date();
  const currentMonthString = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
  const [selectedMonth, setSelectedMonth] = useState(currentMonthString);
  
  // NEW: State to track which habit we are looking at
  const [selectedHabit, setSelectedHabit] = useState('All');
  
  const userId = localStorage.getItem('userId');
  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'];

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      try {
        const [year, month] = selectedMonth.split('-');
        const res = await API.get(`/habits/stats/${userId}?year=${year}&month=${month}`);
        setData(res.data);
        // Reset to 'All' when month changes so they don't get stuck on a habit that doesn't exist that month
        setSelectedHabit('All'); 
      } catch (err) {
        console.error("Error fetching stats", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [userId, selectedMonth]);

  const displayTitle = new Date(selectedMonth + "-01").toLocaleDateString('en-US', {
    month: 'long', year: 'numeric'
  });

  // Get unique list of habits for the dropdown
  const allHabits = [...new Set(data.map(d => d.title))];
  const totalHabitsCount = allHabits.length;

  const [year, month] = selectedMonth.split('-');
  const daysInMonth = new Date(parseInt(year), parseInt(month), 0).getDate();

  // --- LOGIC 1: Overall Bar Chart Data ---
  let w1Actual = 0, w2Actual = 0, w3Actual = 0, w4Actual = 0;
  data.forEach(item => {
      if (!item.date || !item.done) return;
      const day = new Date(item.date).getDate(); 
      if (day <= 7) w1Actual++;
      else if (day <= 14) w2Actual++;
      else if (day <= 21) w3Actual++;
      else w4Actual++;
  });

  const daysInW4 = daysInMonth - 21;
  const calcPercent = (actual, days) => {
      if (totalHabitsCount === 0) return 0;
      return Math.round((actual / (totalHabitsCount * days)) * 100);
  };

  const weeklyData = [
      { name: 'Week 1', percentage: calcPercent(w1Actual, 7) },
      { name: 'Week 2', percentage: calcPercent(w2Actual, 7) },
      { name: 'Week 3', percentage: calcPercent(w3Actual, 7) },
      { name: 'Week 4', percentage: calcPercent(w4Actual, daysInW4) },
  ];

  // --- LOGIC 2: Individual Habit Calendar Data ---
  // Filter the data to only include logs for the currently selected habit
  const specificHabitLogs = data.filter(item => item.title === selectedHabit && item.done);
  
  // Create an array of days [1, 2, 3... 30/31] to build our calendar grid
  const daysArray = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  return (
    <div style={{ padding: '20px', backgroundColor: '#f8fafc', borderRadius: '8px', minHeight: '80vh' }}>
      
      {/* Header & Controls */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '30px' }}>
        <h2 style={{ color: '#2c3e50', marginBottom: '15px' }}>📊 Activity Report: {displayTitle}</h2>
        
        <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', justifyContent: 'center' }}>
          {/* Month Picker */}
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', backgroundColor: '#fff', padding: '10px 20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
            <label style={{ fontWeight: 'bold', color: '#7f8c8d' }}>Month:</label>
            <input 
              type="month" 
              value={selectedMonth}
              max={currentMonthString} 
              onChange={(e) => setSelectedMonth(e.target.value)}
              style={{ padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', cursor: 'pointer', fontSize: '15px', fontWeight: 'bold', color: '#3498db', outline: 'none' }}
            />
          </div>

          {/* NEW: Habit Filter Dropdown */}
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', backgroundColor: '#fff', padding: '10px 20px', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
            <label style={{ fontWeight: 'bold', color: '#7f8c8d' }}>View:</label>
            <select 
              value={selectedHabit} 
              onChange={(e) => setSelectedHabit(e.target.value)}
              style={{ padding: '8px', borderRadius: '6px', border: '1px solid #cbd5e1', cursor: 'pointer', fontSize: '15px', fontWeight: 'bold', color: '#3498db', outline: 'none' }}
            >
              <option value="All">All Habits (Overview)</option>
              {allHabits.map(habit => (
                <option key={habit} value={habit}>{habit}</option>
              ))}
            </select>
          </div>
        </div>
      </div>
      
      {loading ? (
        <div style={{ padding: '40px', textAlign: 'center', backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
          <h3 style={{ color: '#3498db' }}>⏳ Analyzing your progress...</h3>
        </div>
      ) : totalHabitsCount === 0 ? (
        <div style={{ padding: '40px', textAlign: 'center', backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
          <h3 style={{ color: '#94a3b8' }}>No data found for {displayTitle}</h3>
        </div>
      ) : selectedHabit === 'All' ? (
        
        /* ---------------------------------------------------- */
        /* VIEW 1: OVERALL MASTER BAR CHART                     */
        /* ---------------------------------------------------- */
        <div style={{ backgroundColor: '#fff', padding: '30px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
          <h3 style={{ textAlign: 'center', margin: '0 0 20px 0', color: '#475569' }}>Overall Monthly Success Rate</h3>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={weeklyData} margin={{ top: 20, right: 30, left: -10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 14, fontWeight: 'bold' }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tickFormatter={(val) => `${val}%`} tick={{ fill: '#64748b', fontSize: 14 }} axisLine={false} tickLine={false} />
              <Tooltip cursor={{ fill: '#f1f5f9' }} formatter={(val) => [`${val}%`, 'Overall Success']} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }} />
              <Bar dataKey="percentage" radius={[6, 6, 0, 0]} barSize={80}>
                {weeklyData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (

        /* ---------------------------------------------------- */
        /* VIEW 2: INDIVIDUAL HABIT CONTRIBUTION GRID           */
        /* ---------------------------------------------------- */
        <div style={{ backgroundColor: '#fff', padding: '30px', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', maxWidth: '800px', margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px', borderBottom: '2px solid #f1f5f9', paddingBottom: '15px' }}>
            <h3 style={{ margin: 0, color: '#2c3e50', fontSize: '22px' }}>{selectedHabit}</h3>
            <span style={{ backgroundColor: '#dcfce7', color: '#15803d', padding: '8px 15px', borderRadius: '20px', fontWeight: 'bold', fontSize: '14px' }}>
              Completed {specificHabitLogs.length} / {daysInMonth} Days
            </span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center' }}>
            {daysArray.map(day => {
              // Check if this specific day exists in our filtered logs
              const isDone = specificHabitLogs.some(log => new Date(log.date).getDate() === day);
              
              return (
                <div 
                  key={day} 
                  title={`${displayTitle.split(' ')[0]} ${day}: ${isDone ? 'Completed' : 'Missed'}`}
                  style={{
                    width: '35px', height: '35px', 
                    backgroundColor: isDone ? '#10b981' : '#f1f5f9',
                    border: isDone ? 'none' : '1px solid #e2e8f0',
                    borderRadius: '6px',
                    display: 'flex', justifyContent: 'center', alignItems: 'center',
                    color: isDone ? 'white' : '#94a3b8',
                    fontSize: '14px', fontWeight: 'bold',
                    transition: 'transform 0.2s', cursor: 'pointer'
                  }}
                  onMouseOver={(e) => e.target.style.transform = 'scale(1.1)'}
                  onMouseOut={(e) => e.target.style.transform = 'scale(1)'}
                >
                  {day}
                </div>
              );
            })}
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginTop: '25px', fontSize: '14px', color: '#64748b' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
               <div style={{ width: '15px', height: '15px', backgroundColor: '#10b981', borderRadius: '3px' }}></div> Completed
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
               <div style={{ width: '15px', height: '15px', backgroundColor: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: '3px' }}></div> Missed
            </div>
          </div>

        </div>
      )}

    </div>
  );
}

export default Analytics;