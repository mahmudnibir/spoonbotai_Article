
import React from 'react';
import Toast from './Toast';
import type { ToastData } from '../types';

interface ToastContainerProps {
  toasts: ToastData[];
  onClose: (id: number) => void;
}

const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onClose }) => {
  return (
    <div
      aria-live="assertive"
      className="fixed inset-0 flex items-start justify-center px-4 py-6 pointer-events-none z-50"
      style={{ paddingTop: '80px' }} // Position below the header
    >
      <div className="w-full max-w-md flex flex-col items-center space-y-4">
        {toasts.map((toast) => (
          <Toast key={toast.id} toast={toast} onClose={onClose} />
        ))}
      </div>
    </div>
  );
};

export default ToastContainer;
