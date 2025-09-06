
import React, { useState } from 'react';
import type { User } from '../types';
import { authService } from '../services/authService';
import Spinner from './Spinner';

interface AccountProps {
  onNavigateBack: () => void;
  user: User;
}

const Account: React.FC<AccountProps> = ({ onNavigateBack, user }) => {
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handlePasswordChangeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (newPassword.length < 6) {
      setError('New password must be at least 6 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.');
      return;
    }
    
    setIsLoading(true);
    try {
      await authService.changePassword(currentPassword, newPassword);
      setSuccess('Password changed successfully!');
      setIsChangingPassword(false);
      // Reset fields
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    setIsChangingPassword(false);
    setError(null);
    setSuccess(null);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  return (
    <div className="max-w-3xl mx-auto bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-6 md:p-8 border border-stone-200 animate-fade-in-up">
      <div className="flex justify-between items-center mb-6 border-b border-stone-200 pb-4">
        <h2 className="text-3xl font-bold text-emerald-800">Account</h2>
        <button
          onClick={onNavigateBack}
          className="text-sm text-emerald-600 font-semibold hover:text-emerald-800 transition-colors"
        >
          &larr; Back to Generator
        </button>
      </div>
      
      <div className="space-y-6">
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-stone-700 mb-1">Email Address</label>
          <input type="email" id="email" value={user.email} disabled className="w-full p-2 bg-stone-100 border border-stone-300 rounded-lg text-stone-500 cursor-not-allowed" />
        </div>
        
        {success && <p className="text-sm text-emerald-600 bg-emerald-50 p-3 rounded-lg animate-fade-in">{success}</p>}
        
        {!isChangingPassword ? (
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">Password</label>
            <button 
              onClick={() => {
                setSuccess(null);
                setIsChangingPassword(true);
              }}
              className="w-full text-left p-2 bg-white border border-stone-300 rounded-lg text-stone-800 hover:bg-stone-50 transition-colors"
            >
              Change Password
            </button>
          </div>
        ) : (
          <form onSubmit={handlePasswordChangeSubmit} className="space-y-4 border border-stone-200 p-4 rounded-lg bg-stone-50/50 animate-fade-in">
            <h3 className="font-semibold text-stone-800">Change Your Password</h3>
            <div>
              <label htmlFor="current-password" className="block text-sm font-medium text-stone-700">Current Password</label>
              <input 
                type="password" 
                id="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="mt-1 block w-full rounded-lg border-stone-300 shadow-sm focus:border-emerald-500 focus:ring-emerald-500"
                required
                autoComplete="current-password"
              />
            </div>
            <div>
              <label htmlFor="new-password" className="block text-sm font-medium text-stone-700">New Password</label>
              <input 
                type="password" 
                id="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="mt-1 block w-full rounded-lg border-stone-300 shadow-sm focus:border-emerald-500 focus:ring-emerald-500"
                required
                autoComplete="new-password"
              />
            </div>
            <div>
              <label htmlFor="confirm-new-password" className="block text-sm font-medium text-stone-700">Confirm New Password</label>
              <input 
                type="password" 
                id="confirm-new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="mt-1 block w-full rounded-lg border-stone-300 shadow-sm focus:border-emerald-500 focus:ring-emerald-500"
                required
                autoComplete="new-password"
              />
            </div>
            {error && <p className="text-sm text-red-600 animate-fade-in">{error}</p>}
            <div className="flex justify-end items-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleCancel}
                className="font-semibold py-2 px-4 rounded-full text-sm text-stone-600 hover:bg-stone-200 transition-all"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                disabled={isLoading}
                className="bg-emerald-600 text-white font-bold py-2 px-4 rounded-full hover:bg-emerald-700 transition-colors disabled:bg-stone-400 flex justify-center items-center w-36"
              >
                {isLoading ? <Spinner className="h-5 w-5" /> : 'Save Changes'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default Account;