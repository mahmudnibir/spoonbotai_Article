
import React, { useState } from 'react';
import type { Page } from '../App';
import { authService } from '../services/authService';
import Spinner from './Spinner';

interface RegisterProps {
  onNavigate: (page: Page) => void;
}

const Register: React.FC<RegisterProps> = ({ onNavigate }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
     if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      await authService.register({ email, password });
      // onAuthStateChanged listener in App.tsx will handle the login state
      onNavigate('main');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6 md:p-8 border border-stone-200 animate-fade-in-up">
      <h2 className="text-3xl font-bold text-center text-emerald-800 mb-6">Create Account</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="email-register" className="block text-sm font-medium text-stone-700">Email Address</label>
          <input 
            type="email" 
            id="email-register"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 block w-full rounded-lg border-stone-300 shadow-sm focus:border-emerald-500 focus:ring-emerald-500"
            required
            autoComplete="email"
          />
        </div>
        <div>
          <label htmlFor="password-register" className="block text-sm font-medium text-stone-700">Password (min. 6 characters)</label>
          <input 
            type="password" 
            id="password-register"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 block w-full rounded-lg border-stone-300 shadow-sm focus:border-emerald-500 focus:ring-emerald-500"
            required
            autoComplete="new-password"
          />
        </div>
        <div>
          <label htmlFor="confirm-password-register" className="block text-sm font-medium text-stone-700">Confirm Password</label>
          <input 
            type="password" 
            id="confirm-password-register"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="mt-1 block w-full rounded-lg border-stone-300 shadow-sm focus:border-emerald-500 focus:ring-emerald-500"
            required
            autoComplete="new-password"
          />
        </div>
        {error && <p className="text-sm text-red-600 animate-fade-in">{error}</p>}
        <div className="pt-2">
          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full bg-emerald-600 text-white font-bold py-3 px-4 rounded-full hover:bg-emerald-700 transition-colors disabled:bg-stone-400 flex justify-center items-center"
          >
            {isLoading ? <Spinner className="h-6 w-6" /> : 'Create Account'}
          </button>
        </div>
        <p className="text-center text-sm text-stone-600">
          Already have an account?{' '}
          <button type="button" onClick={() => onNavigate('login')} className="font-medium text-emerald-600 hover:text-emerald-500">
            Log in
          </button>
        </p>
      </form>
    </div>
  );
};

export default Register;