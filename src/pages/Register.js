import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const Register = () => {
  const { register } = useContext(AuthContext);
  const navigate = useNavigate();
  
  const [role, setRole] = useState('Public');
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState(null);

  const onChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      await register(formData.name, formData.email, formData.password, role);
      navigate('/dashboard');
    } catch (err) {
      setError('Registration failed. Email may already be in use.');
    }
  };

  return (
    <div className="d-flex w-100" style={{ minHeight: 'calc(100vh - 70px)', backgroundColor: '#f8fafc' }}>
      
      {/* Left Branding Side */}
      <div className="col-md-5 d-none d-md-flex flex-column justify-content-center px-5 bg-white border-end">
        <h2 className="display-5 fw-bold mb-4" style={{ letterSpacing: '-0.03em' }}>Join the Future of Justice.</h2>
        <p className="fs-5 text-muted mb-5">Seamlessly file cases, track status securely, and communicate logically with courts using our unified portal.</p>
        <div className="d-flex align-items-center gap-3">
           <div className="px-3 py-2 bg-light rounded shadow-sm fw-medium text-dark">Faster Processing</div>
           <div className="px-3 py-2 bg-light rounded shadow-sm fw-medium text-dark">Transparent Data</div>
        </div>
      </div>

      {/* Right Form Side */}
      <div className="col-md-7 d-flex flex-column justify-content-center align-items-center py-5">
        <div className="w-100" style={{ maxWidth: '550px' }}>
          
          <div className="text-center mb-5">
            <h3 className="fw-bold fs-2 mb-2">Create Account</h3>
            <p className="text-muted">First, let us know how you will use the portal.</p>
          </div>

          <div className="d-flex gap-3 mb-5 justify-content-center">
            <div className={`card role-card text-center flex-fill py-4 shadow-sm ${role === 'Public' ? 'selected' : ''}`} onClick={() => setRole('Public')}>
              <div className="role-icon">👤</div>
              <h6 className="fw-bold mb-0">Citizen</h6>
            </div>
            <div className={`card role-card text-center flex-fill py-4 shadow-sm ${role === 'Lawyer' ? 'selected' : ''}`} onClick={() => setRole('Lawyer')}>
              <div className="role-icon">💼</div>
              <h6 className="fw-bold mb-0">Lawyer</h6>
            </div>
             <div className={`card role-card text-center flex-fill py-4 shadow-sm ${role === 'Judge' ? 'selected' : ''}`} onClick={() => setRole('Judge')}>
              <div className="role-icon">⚖️</div>
              <h6 className="fw-bold mb-0">Judge</h6>
            </div>
          </div>

          {error && <div className="alert alert-danger p-3 small rounded">{error}</div>}
          
          <form onSubmit={onSubmit} className="bg-white p-4 p-md-5 rounded border shadow-sm">
            <div className="mb-3">
              <label className="form-label">Full Name</label>
              <input type="text" name="name" value={formData.name} onChange={onChange} className="form-control" placeholder="Jane Doe" required/>
            </div>
            <div className="mb-3">
              <label className="form-label">Email Address</label>
              <input type="email" name="email" value={formData.email} onChange={onChange} className="form-control" placeholder="jane@example.com" required/>
            </div>
            <div className="mb-4">
              <label className="form-label">Secure Password</label>
              <input type="password" name="password" value={formData.password} onChange={onChange} className="form-control" placeholder="••••••••" required/>
            </div>
            
            <button type="submit" className="btn btn-primary w-100 py-2 fs-6">Sign Up as {role === 'Public' ? 'Citizen' : role}</button>
          </form>

          <p className="text-center mt-4 text-muted">Already have an account? <Link to="/login" className="text-decoration-none fw-bold">Sign in</Link></p>
        </div>
      </div>
      
    </div>
  );
};

export default Register;
