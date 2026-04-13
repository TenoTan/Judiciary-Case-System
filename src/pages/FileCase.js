import React, { useState, useContext } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';

const FileCase = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ title: '', description: '', caseType: 'Civil', assignedLawyer: '' });
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [lawyers, setLawyers] = useState([]);

  React.useEffect(() => {
    const fetchLawyers = async () => {
       try {
         const token = localStorage.getItem('token');
         const res = await axios.get('http://localhost:5000/api/users/role/Lawyer', { headers: { Authorization: `Bearer ${token}` } });
         setLawyers(res.data);
       } catch (err) { console.error('Failed to fetch lawyers', err); }
    };
    fetchLawyers();
  }, []);

  const onChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  // Convert File to Base64
  const toBase64 = file => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = error => reject(error);
  });

  const onSubmit = async (e) => {
    e.preventDefault();
    setUploading(true);
    try {
      const token = localStorage.getItem('token');
      const headers = { Authorization: `Bearer ${token}` };
      
      const res = await axios.post('http://localhost:5000/api/cases', formData, { headers });
      
      if (selectedFile) {
        const base64Data = await toBase64(selectedFile);
        await axios.post('http://localhost:5000/api/documents', {
          caseId: res.data._id,
          fileName: selectedFile.name,
          fileType: selectedFile.type,
          base64Data
        }, { headers });
      }

      navigate(`/case/${res.data._id}`);
    } catch (err) {
      console.error(err);
      alert("Submission Error");
    }
    setUploading(false);
  };

  return (
    <div className="d-flex h-100">
      <div className="col-2 p-0 h-100">
        <Sidebar role={user?.role} />
      </div>
      <div className="col-10 p-5 bg-sand-50" style={{ minHeight: 'calc(100vh - 56px)' }}>
        <h3 className="mb-4 text-earth fw-bold">File a New Case</h3>
        <div className="card shadow-sm border-0 col-md-8 rounded-4 overflow-hidden">
          <div className="card-body p-5">
            <form onSubmit={onSubmit}>
              <div className="mb-3">
                <label className="form-label text-muted-custom fw-bold">Official Case Title</label>
                <input type="text" name="title" value={formData.title} onChange={onChange} className="form-control bg-light" required/>
              </div>
              <div className="mb-3">
                <label className="form-label text-muted-custom fw-bold">Jurisdiction / Case Type</label>
                <select name="caseType" value={formData.caseType} onChange={onChange} className="form-select bg-light">
                  <option value="Civil Dispute">Civil Dispute</option>
                  <option value="Criminal Offense">Criminal Offense</option>
                  <option value="Cyber Crime">Cyber Crime</option>
                </select>
              </div>
              <div className="mb-3">
                <label className="form-label text-muted-custom fw-bold">Select Prefered Lawyer</label>
                <select name="assignedLawyer" value={formData.assignedLawyer} onChange={onChange} className="form-select bg-light" required>
                  <option value="">-- Choose a Lawyer --</option>
                  {lawyers.map(l => (
                     <option key={l._id} value={l._id}>{l.name}</option>
                  ))}
                </select>
              </div>
              <div className="mb-3">
                <label className="form-label text-muted-custom fw-bold">Detailed Circumstance Description</label>
                <textarea name="description" value={formData.description} onChange={onChange} className="form-control bg-light" rows="5" required></textarea>
              </div>
              
              <div className="mb-5 mt-4 p-4 bg-white rounded border">
                <label className="form-label fw-bold text-dark d-flex align-items-center gap-2"><span>📎</span> Initial Evidence Document</label>
                <p className="small text-muted mb-3">Upload structural proof to pass the Lawyer Verification stage immediately.</p>
                <input type="file" onChange={(e) => setSelectedFile(e.target.files[0])} className="form-control" />
              </div>
              
              <button type="submit" disabled={uploading} className="btn btn-primary px-5 py-2 fw-medium shadow-sm w-100">
                {uploading ? 'Encrypting & Submitting...' : 'File Case Officially'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FileCase;
