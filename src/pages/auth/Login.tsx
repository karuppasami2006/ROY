import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { login } from '../../services/auth';
import { UserRole } from '../../types';

export const Login = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const user = login(email);
    if (user) {
      if (user.role === UserRole.ADMIN) navigate('/admin');
      else if (user.role === UserRole.MANAGER) navigate('/manager');
      else navigate('/');
    } else {
      setError('Invalid email address. Try admin@example.com or manager1@example.com');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-2">Email Address</label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
          placeholder="Enter your email"
        />
      </div>

      {error && <p className="text-red-500 text-sm">{error}</p>}

      <button
        type="submit"
        className="w-full bg-indigo-600 text-white py-3 rounded-xl font-semibold hover:bg-indigo-700 transition-all shadow-md"
      >
        Sign In
      </button>

      <div className="mt-8 p-4 bg-slate-50 rounded-xl text-xs text-slate-500 space-y-1">
        <p className="font-bold">Staff Demo Credentials:</p>
        <p>Admin: admin@example.com</p>
        <p>Manager: manager1@example.com</p>
      </div>

      <div className="mt-6 text-center">
        <Link to="/" className="text-sm font-semibold text-indigo-600 hover:text-indigo-800 transition-colors">
          &larr; Return to Main Page
        </Link>
      </div>
    </form>
  );
};
