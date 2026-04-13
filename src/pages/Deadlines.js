import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const Deadlines = () => {
  const { user } = useContext(AuthContext);
  const [deadlines, setDeadlines] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCases = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://localhost:5000/api/cases', { headers: { Authorization: `Bearer ${token}` } });
        
        let extractedDeadlines = [];
        res.data.forEach(c => {
          if (c.status !== 'Closed' && c.deadlines) {
            c.deadlines.forEach(d => {
              if (!d.completed) {
                extractedDeadlines.push({
                  ...d,
                  caseId: c._id,
                  caseTitle: c.title
                });
              }
            });
          }
        });

        // Sort nearest first
        extractedDeadlines.sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate));
        setDeadlines(extractedDeadlines);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    };
    fetchCases();
  }, []);

  const getCalendarUrl = (d) => {
     // Template URL requires dates in YYYYMMDDTHHmmssZ format
     const date = new Date(d.dueDate);
     const YYYYMMDD = date.toISOString().replace(/-|:|\.\d\d\d/g,"");
     
     // creating a 1 hour event default
     const endDate = new Date(date.getTime() + 60*60*1000);
     const endYYYYMMDD = endDate.toISOString().replace(/-|:|\.\d\d\d/g,"");

     const text = encodeURIComponent(`Deadline: ${d.title} (Case: ${d.caseTitle})`);
     const details = encodeURIComponent(`Smart Justice Portal Deadline for ${d.caseTitle}`);
     
     return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${text}&dates=${YYYYMMDD}/${endYYYYMMDD}&details=${details}`;
  };

  if (loading) return <div className="p-5 text-center">Loading Deadlines...</div>;

  return (
    <div className="container app-container mt-5">
      <h2 className="fw-bold mb-4">Upcoming Deadlines & Hearings</h2>
      <p className="text-muted border-bottom pb-4">Manage your court deadlines and sync them directly to your calendar.</p>
      
      {deadlines.length === 0 ? (
        <div className="text-center p-5 bg-light rounded-4 shadow-sm border mt-4">
          <h5>No pending deadlines!</h5>
          <p className="text-muted">You are all caught up across your active cases.</p>
        </div>
      ) : (
        <div className="row mt-4">
          {deadlines.map((d, index) => (
            <div className="col-md-6 col-lg-4 mb-4" key={index}>
              <div className="card shadow-sm border-0 h-100 rounded-4 overflow-hidden">
                 <div className={`card-header border-0 py-3 ${new Date(d.dueDate) < new Date() ? 'bg-danger text-white' : 'bg-warning'}`}>
                    <h5 className="mb-0 fw-bold">{d.title}</h5>
                 </div>
                 <div className="card-body p-4 bg-light">
                    <p className="small text-muted text-uppercase fw-bold mb-1">Case Reference</p>
                    <p className="fs-6 mb-3"><Link to={`/case/${d.caseId}`} className="text-decoration-none">{d.caseTitle}</Link></p>
                    
                    <p className="small text-muted text-uppercase fw-bold mb-1">Due Date</p>
                    <p className="fs-5 fw-bold">{new Date(d.dueDate).toLocaleDateString()} at {new Date(d.dueDate).toLocaleTimeString()}</p>
                 </div>
                 <div className="card-footer bg-white border-0 p-3 text-center">
                    <a href={getCalendarUrl(d)} target="_blank" rel="noreferrer" className="btn btn-outline-dark btn-sm w-100 d-flex align-items-center justify-content-center gap-2">
                      <span>📅</span> Export to Google Calendar
                    </a>
                 </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Deadlines;
