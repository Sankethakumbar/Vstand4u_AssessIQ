import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import Input from '../../components/Input';
import Button from '../../components/Button';

const Login = () => {
  const [formData, setFormData] = useState({
    name: '',
    batch: '',
    vsn: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await axios.post('/api/auth/login', {
        name: formData.name,
        batch: formData.batch,
        vsn: formData.vsn,
        email: formData.vsn // Keep for backward compatibility if needed
      });

      localStorage.setItem("user", JSON.stringify(response.data));
      navigate('/dashboard');
    } catch (err) {
      console.error('Login error:', err);
      if (!err.response) {
        setError('Network error: Could not connect to the server. Please ensure the backend is running.');
      } else {
        setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 px-4 font-sans relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-600/10 blur-[120px] rounded-full"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-600/10 blur-[120px] rounded-full"></div>
      </div>

      <div className="w-full max-w-md bg-slate-900/50 backdrop-blur-xl rounded-3xl shadow-2xl p-8 border border-slate-800/50 relative z-10">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600/10 rounded-2xl mb-4 border border-blue-500/20">
            <svg className="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"></path>
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-white tracking-tight">AssessIQ</h1>
          <p className="text-slate-400 mt-2">Student Coding Platform</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <Input
            label="Name"
            name="name"
            required
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter your full name"
          />

          <Input
            label="Batch"
            name="batch"
            required
            value={formData.batch}
            onChange={handleChange}
            placeholder="e.g. 2024-B1"
          />

          <Input
            label="VSN"
            name="vsn"
            required
            value={formData.vsn}
            onChange={handleChange}
            placeholder="Enter your unique VSN"
          />

          {error && (
            <div className="flex items-start gap-2 text-red-400 text-sm bg-red-400/10 py-3 px-4 rounded-xl border border-red-400/20 animate-in fade-in slide-in-from-top-1 duration-300">
              <svg className="w-4 h-4 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
              <span>{error}</span>
            </div>
          )}

          <Button type="submit" loading={loading} className="mt-4">
            Start Practicing
            <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 7l5 5m0 0l-5 5m5-5H6"></path>
            </svg>
          </Button>
        </form>

        <p className="text-center text-slate-500 text-sm mt-8">
          &copy; 2026 AssessIQ Coding Platform. All rights reserved.
        </p>
        
        <div className="mt-4 pt-4 border-t border-slate-800/50 text-center">
          <a 
            href="/admin-login" 
            className="text-xs text-slate-600 hover:text-indigo-400 transition-colors uppercase tracking-widest font-semibold"
          >
            Admin Portal Access
          </a>
        </div>
      </div>
    </div>
  );
};

export default Login;
