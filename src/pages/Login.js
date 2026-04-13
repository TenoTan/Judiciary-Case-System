import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const Login = () => {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState(null);

  const onChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      await login(formData.email, formData.password);
      navigate('/dashboard');
    } catch (err) {
      setError('Invalid credentials or server error.');
    }
  };

  return (
    <div className="d-flex w-100 justify-content-center align-items-center" style={{ minHeight: 'calc(100vh - 70px)', backgroundColor: '#f8fafc' }}>
      
      <div className="card shadow-lg border-0" style={{ maxWidth: '450px', width: '100%', borderRadius: '16px' }}>
        <div className="card-body p-5">
          <div className="text-center mb-4">
             <div className="fs-1 mb-2">⚖️</div>
             <h3 className="fw-bold text-dark mb-1">Welcome Back</h3>
             <p className="text-muted small">Sign in to your dashboard to manage cases.</p>
          </div>

          {error && <div className="alert alert-danger p-2 small text-center">{error}</div>}
          
          <form onSubmit={onSubmit}>
            <div className="mb-3">
              <label className="form-label text-muted-custom fw-bold">Email</label>
              <input type="email" name="email" value={formData.email} onChange={onChange} className="form-control" placeholder="you@example.com" required/>
            </div>
            <div className="mb-4">
              <div className="d-flex justify-content-between align-items-center mb-2">
                 <label className="form-label mb-0 text-muted-custom fw-bold">Password</label>
                 <a href="#" className="text-decoration-none small text-muted">Forgot password?</a>
              </div>
              <input type="password" name="password" value={formData.password} onChange={onChange} className="form-control" placeholder="••••••••" required/>
              <div className="form-text mt-3 bg-light p-2 rounded small text-secondary">
                 <strong>Demo accounts (pass: 123456)</strong><br/>
                 - judge@test.com <br/>
                 - lawyer@test.com <br/>
                 - public@test.com
              </div>
            </div>
            <button type="submit" className="btn btn-primary w-100 py-2 fw-bold shadow-sm">Sign In</button>
          </form>

          <div className="text-center mt-4">
            <span className="text-muted small">Don't have an account? </span>
            <Link to="/register" className="text-decoration-none fw-bold small">Create one</Link>
          </div>

        </div>
      </div>

    </div>
  );
};

export default Login;
