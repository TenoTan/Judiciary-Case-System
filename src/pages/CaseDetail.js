import React, { useEffect, useState, useContext } from 'react';
import axios from 'axios';
import { useParams, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import ActivityFeed from '../components/ActivityFeed';
import MomentumBadge from '../components/MomentumBadge';

const CaseDetail = () => {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const [caseItem, setCaseItem] = useState(null);
  const [activities, setActivities] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [statusUpdate, setStatusUpdate] = useState('');
  const [remarkUpdate, setRemarkUpdate] = useState('');
  const [hearingDate, setHearingDate] = useState('');
  
  // File Upload State
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      
      const caseRes = await axios.get(`http://localhost:5000/api/cases/${id}`, { headers });
      setCaseItem(caseRes.data);
      if(!statusUpdate) setStatusUpdate(caseRes.data.status);

      const actRes = await axios.get(`http://localhost:5000/api/activities/case/${id}`, { headers });
      setActivities(actRes.data);

      const docRes = await axios.get(`http://localhost:5000/api/documents/case/${id}`, { headers });
      setDocuments(docRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      
      if (user.role === 'Judge' && caseItem.documentStatus === 'Pending Verification' && statusUpdate === 'Closed') {
         alert("Cannot close case. Documents are still pending Lawyer verification.");
         return;
      }

      await axios.put(`http://localhost:5000/api/cases/${id}`, {
        status: statusUpdate,
        newRemark: remarkUpdate
      }, { headers });
      setRemarkUpdate('');
      fetchData();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Error updating case");
    }
  };

  const handleApproveCase = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(`http://localhost:5000/api/cases/${id}/approve`, {}, { headers: { Authorization: `Bearer ${token}` } });
      fetchData();
    } catch(err) { console.error(err); alert('Error approving case'); }
  };

  const handleScheduleHearing = async () => {
    if(!hearingDate) return alert("Select a date");
    try {
      const token = localStorage.getItem('token');
      await axios.post(`http://localhost:5000/api/cases/${id}/schedule-hearing`, { hearingDate }, { headers: { Authorization: `Bearer ${token}` } });
      setHearingDate('');
      fetchData();
    } catch(err) { console.error(err); alert('Error scheduling hearing'); }
  };

  // Convert File to Base64
  const toBase64 = file => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = error => reject(error);
  });

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) return;
    
    setUploading(true);
    try {
      const base64Data = await toBase64(selectedFile);
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      await axios.post(`http://localhost:5000/api/documents`, {
        caseId: id,
        fileName: selectedFile.name,
        fileType: selectedFile.type,
        base64Data
      }, { headers });
      setSelectedFile(null);
      fetchData();
    } catch (err) {
      console.error(err);
      alert("Error uploading file.");
    }
    setUploading(false);
  };

  const verifyDocument = async (docId) => {
    try {
       const token = localStorage.getItem('token');
       await axios.post(`http://localhost:5000/api/documents/${docId}/verify`, {}, { headers: { Authorization: `Bearer ${token}` }});
       fetchData();
    } catch(err) {
       console.error(err);
    }
  };

  const handleReopenRequest = async () => {
    try {
       const token = localStorage.getItem('token');
       await axios.post(`http://localhost:5000/api/cases/${id}/request-reopen`, {}, { headers: { Authorization: `Bearer ${token}` }});
       fetchData();
    } catch(err){ console.error(err); }
  }

  const handleReopenApprove = async () => {
    try {
       const token = localStorage.getItem('token');
       await axios.post(`http://localhost:5000/api/cases/${id}/approve-reopen`, {}, { headers: { Authorization: `Bearer ${token}` }});
       fetchData();
    } catch(err){ console.error(err); }
  }

  if (!caseItem) return <div className="p-5 text-center text-muted">Loading case details...</div>;

  const canEdit = user.role === 'Judge' || user.role === 'Lawyer';

  return (
    <div className="d-flex h-100">
      <div className="col-2 p-0 h-100 border-end bg-white">
        <Sidebar role={user?.role} />
      </div>
      <div className="col-10 p-4 bg-sand-50" style={{ minHeight: 'calc(100vh - 56px)' }}>
        
        {/* Re-Open Request Banner */}
        {caseItem.status === 'Closed' && (
           <div className="alert alert-danger d-flex justify-content-between align-items-center rounded shadow-sm border-0 mb-4 p-4">
              <div>
                 <h5 className="fw-bold mb-1">Case is Closed</h5>
                 {caseItem.reopenRequest.status === 'None' && <p className="small mb-0">This case has been definitively closed. If you require it to be re-evaluated, you may file a request to reopen.</p>}
                 {caseItem.reopenRequest.status === 'Requested By User' && <p className="small mb-0">The citizen requested this case to be reopened. <strong>Pending Lawyer escalation.</strong></p>}
                 {caseItem.reopenRequest.status === 'Requested by Lawyer' && <p className="small mb-0">The lawyer escalated the reopen request. <strong>Pending Judge Approval.</strong></p>}
              </div>

              {/* Interaction Buttons based on role */}
              {caseItem.reopenRequest.status === 'None' && (user.role === 'Public' || user.role === 'Lawyer') && (
                 <button onClick={handleReopenRequest} className="btn btn-dark">Request Re-open</button>
              )}

              {caseItem.reopenRequest.status === 'Requested By User' && user.role === 'Lawyer' && (
                 <button onClick={handleReopenApprove} className="btn btn-warning">Escalate to Judge</button>
              )}

              {caseItem.reopenRequest.status === 'Requested by Lawyer' && user.role === 'Judge' && (
                 <button onClick={handleReopenApprove} className="btn btn-success">Approve Re-open</button>
              )}
              {caseItem.reopenRequest.status === 'None' && user.role === 'Judge' && (
                 <button disabled className="btn btn-secondary">Directly Change Status Below</button>
              )}
           </div>
        )}


        <div className="d-flex justify-content-between align-items-center mb-4 pb-2 border-bottom">
          <div>
            <Link to={user.role === 'Public' ? '/public' : '/dashboard'} className="btn btn-sm btn-light border mb-3">&larr; Back to Directory</Link>
            <h2 className="fw-bold mb-1">{caseItem.title}</h2>
          </div>
          <MomentumBadge lastActivityDate={caseItem.lastActivityDate} />
        </div>

        <div className="row g-4">
          <div className="col-md-8">
            <div className="card shadow-sm border-0 mb-4 rounded-4 overflow-hidden">
              <div className="card-header bg-white border-bottom p-4">
                 <div className="d-flex justify-content-between">
                    <span className="badge badge-soft-primary px-3 py-2 rounded-pill fs-6">{caseItem.caseType}</span>
                    <span className={`badge px-3 py-2 rounded-pill fs-6 ${caseItem.status === 'Closed' ? 'bg-secondary' : 'bg-dark'}`}>{caseItem.status}</span>
                 </div>
              </div>
              <div className="card-body p-4 bg-light">
                <p className="fs-5">{caseItem.description}</p>
                <div className="row small text-muted-custom mt-4 p-3 bg-white border rounded">
                  <div className="col-4 border-end"><strong>Filed By</strong><br/>{caseItem.filedBy?.name}</div>
                  <div className="col-4 border-end">
                     <strong>Assigned Lawyer</strong><br/>
                     {caseItem.assignedLawyer ? caseItem.assignedLawyer.name : <span className="text-danger fw-bold">Allocation Pending</span>}
                  </div>
                  <div className="col-4">
                     <strong>Assigned Judge</strong><br/>
                     {caseItem.assignedJudge ? caseItem.assignedJudge.name : <span className="text-danger fw-bold">Allocation Pending</span>}
                  </div>
                </div>
              </div>
            </div>

            <div className="card shadow-sm border-0 mb-4 rounded-4">
              <div className="card-body p-4">
                <div className="d-flex justify-content-between align-items-center mb-4">
                   <h5 className="fw-bold mb-0">Documents & Evidence</h5>
                   <span className={`badge ${caseItem.documentStatus === 'All Good' ? 'badge-soft-success' : 'badge-soft-warning'} py-2`}>
                      Meta-Status: {caseItem.documentStatus}
                   </span>
                </div>
                
                {documents.length === 0 ? <p className="text-muted small p-3 bg-light rounded text-center">No documents have been uploaded for this case yet.</p> : (
                  <ul className="list-group list-group-flush mb-4 border rounded">
                    {documents.map(doc => (
                      <li key={doc._id} className="list-group-item d-flex justify-content-between align-items-center p-3">
                        <div className="d-flex align-items-center gap-3">
                           <div className="p-3 bg-light rounded text-primary">📄</div>
                           <div>
                              <strong>{doc.fileName}</strong>
                              <div className="small text-muted">Uploaded by {doc.uploadedBy?.name} on {new Date(doc.createdAt).toLocaleDateString()}</div>
                              {doc.verificationStatus === 'Verified' && <span className="small text-success fw-medium">✓ Verified by {doc.verifiedBy?.name}</span>}
                              {doc.verificationStatus === 'Pending' && <span className="small text-warning fw-medium">⏳ Pending Lawyer Review</span>}
                           </div>
                        </div>
                        
                        <div className="d-flex gap-2">
                            <a href={doc.base64Data} download={doc.fileName} className="btn btn-sm btn-outline-primary shadow-sm">Download</a>
                            {user.role === 'Lawyer' && doc.verificationStatus === 'Pending' && caseItem.assignedLawyer?._id === user.id && (
                               <button onClick={() => verifyDocument(doc._id)} className="btn btn-sm btn-success shadow-sm">Verify</button>
                            )}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
                
                {caseItem.status !== 'Closed' && (
                  <form onSubmit={handleUpload} className="p-3 bg-light rounded border border-secondary border-opacity-10 mt-3 d-flex gap-3 align-items-center">
                    <input type="file" className="form-control" onChange={e => setSelectedFile(e.target.files[0])} required />
                    <button type="submit" className="btn btn-primary" disabled={uploading} style={{whiteSpace: 'nowrap'}}>
                      {uploading ? 'Encrypting...' : 'Upload File'}
                    </button>
                  </form>
                )}
              </div>
            </div>
            
            {(caseItem.assignedLawyer?._id === user.id || caseItem.assignedJudge?._id === user.id) && caseItem.status !== 'Closed' && (
              <div className="card shadow-sm border-0 mb-4 rounded-4" style={{ backgroundColor: '#fdfbf7', border: '1px solid #e8e3d3' }}>
                <div className="card-body p-4">
                  <h5 className="fw-bold mb-3 d-flex align-items-center gap-2"><span>🛠️</span> Update Case Logistics</h5>
                  <form onSubmit={handleUpdate}>
                    <div className="row g-3">
                       {user?.role === 'Judge' && (
                         <div className="col-md-5">
                            <label className="form-label small fw-medium">Official Status</label>
                            <select className="form-select" value={statusUpdate} onChange={e => setStatusUpdate(e.target.value)}>
                              <option value="Pending">Pending</option>
                              <option value="Filed">Filed</option>
                              <option value="In Progress">In Progress</option>
                              <option value="Evidence">Evidence Phase</option>
                              <option value="Document Needed">Hold: Document Needed</option>
                              <option value="Hearing Scheduled">Hearing Scheduled</option>
                              <option value="Closed">Close Case</option>
                            </select>
                            {caseItem.documentStatus === 'Pending Verification' && (
                               <p className="text-danger small mt-1">Cannot verify closure until lawyer validates all docs.</p>
                            )}
                         </div>
                       )}
                       <div className="col-md-7">
                          <label className="form-label small fw-medium">Add Permanent Remark</label>
                          <input type="text" className="form-control" value={remarkUpdate} onChange={e => setRemarkUpdate(e.target.value)} placeholder="Type official remark..." />
                       </div>
                    </div>
                    <button type="submit" className="btn btn-dark mt-3 px-4">Update Case</button>
                  </form>

                  {user?.role === 'Lawyer' && caseItem.status === 'Pending' && (
                     <div className="mt-4 pt-3 border-top">
                        <h6 className="fw-bold">Lawyer Action Required</h6>
                        <button onClick={handleApproveCase} className="btn btn-success mt-2">Approve Case & Set Evidence Deadline</button>
                     </div>
                  )}

                  {user?.role === 'Judge' && (
                     <div className="mt-4 pt-3 border-top">
                        <h6 className="fw-bold">Schedule Hearing</h6>
                        <div className="d-flex gap-2 align-items-center mt-2">
                           <input type="date" className="form-control w-auto" value={hearingDate} onChange={e => setHearingDate(e.target.value)} />
                           <button onClick={handleScheduleHearing} className="btn btn-primary">Schedule / Update Hearing</button>
                        </div>
                     </div>
                  )}
                </div>
              </div>
            )}

            {/* Permanent Remarks Display */}
            {caseItem.remarks && caseItem.remarks.length > 0 && (
               <div className="mt-5 border-top pt-4">
                  <h5 className="fw-bold mb-3 text-muted">Permanent Record Remarks</h5>
                  {caseItem.remarks.map((rem, idx) => (
                     <div key={idx} className="p-3 mb-2 bg-white border rounded shadow-sm">
                        <p className="mb-1">{rem.text}</p>
                        <small className="text-muted">— {rem.addedBy?.name} on {new Date(rem.addedAt).toLocaleString()}</small>
                     </div>
                  ))}
               </div>
            )}
          </div>
          
          <div className="col-md-4">
            
            {caseItem.deadlines && caseItem.deadlines.length > 0 && (
              <div className="mb-4">
                <h5 className="mb-3 text-muted">Upcoming Deadlines</h5>
                <ul className="list-group shadow-sm rounded-4 border-0">
                  {caseItem.deadlines.map(d => (
                    <li key={d._id} className="list-group-item p-3 border-bottom d-flex justify-content-between align-items-center">
                      <div>
                        <strong className={d.completed ? 'text-decoration-line-through text-muted' : ''}>{d.title}</strong>
                        <div className="small text-muted">{new Date(d.dueDate).toLocaleDateString()}</div>
                      </div>
                      {d.completed ? <span className="badge bg-success rounded-pill">Done</span> : <span className="badge bg-warning text-dark rounded-pill">Pending</span>}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <h5 className="mb-3 text-muted">Action Feed</h5>
            <div className="card shadow-sm border-0 rounded-4">
              <div className="card-body p-4 h-100 overflow-auto" style={{ maxHeight: '700px' }}>
                <ActivityFeed activities={activities} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CaseDetail;
