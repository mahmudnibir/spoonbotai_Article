
import React, { useEffect } from 'react';
import type { ToastData } from '../types';
import { InfoIcon } from './icons/InfoIcon';
import { CheckCircleIcon } from './icons/CheckCircleIcon';
import { AlertTriangleIcon } from './icons/AlertTriangleIcon';
import { XIcon } from './icons/XIcon';
import { LogInIcon } from './icons/LogInIcon';

interface ToastProps {
  toast: ToastData;
  onClose: (id: number) => void;
}

const icons = {
  info: <InfoIcon className="h-6 w-6 text-sky-600" />,
  success: <CheckCircleIcon className="h-6 w-6 text-emerald-600" />,
  error: <AlertTriangleIcon className="h-6 w-6 text-red-600" />,
  login: <LogInIcon className="h-6 w-6 text-emerald-600" />,
};

const bgColors = {
  info: 'bg-sky-50 border-sky-200',
  success: 'bg-emerald-50 border-emerald-200',
  error: 'bg-red-50 border-red-200',
  login: 'bg-emerald-50 border-emerald-200',
};

const textColors = {
  info: 'text-sky-800',
  success: 'text-emerald-800',
  error: 'text-red-800',
  login: 'text-emerald-800',
};

const Toast: React.FC<ToastProps> = ({ toast, onClose }) => {
  const { id, message, type, onAction, actionText, duration = 5000 } = toast;

  useEffect(() => {
    const timer = setTimeout(() => {
      onClose(id);
    }, duration);

    return () => {
      clearTimeout(timer);
    };
  }, [id, duration, onClose]);

  return (
    <div
      className={`max-w-md w-full ${bgColors[type]} shadow-lg rounded-2xl pointer-events-auto ring-1 ring-black ring-opacity-5 overflow-hidden border animate-fade-in-down`}
      role="alert"
    >
      <div className="p-4">
        <div className="flex items-start">
          <div className="flex-shrink-0 pt-0.5">
            {icons[type]}
          </div>
          <div className="ml-3 w-0 flex-1">
            <p className={`text-sm font-semibold ${textColors[type]}`}>{message}</p>
            {onAction && actionText && (
               <div className="mt-3">
                <button 
                  onClick={() => {
                    onAction();
                    onClose(id);
                  }}
                  className="bg-emerald-600/10 text-emerald-700 font-bold py-2 px-4 rounded-full text-sm hover:bg-emerald-600/20 transition-colors"
                >
                  {actionText}
                </button>
              </div>
            )}
          </div>
          <div className="ml-4 flex-shrink-0 flex">
            <button
              onClick={() => onClose(id)}
              className={`inline-flex rounded-full p-1.5 ${textColors[type]} opacity-60 hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-emerald-500`}
            >
              <span className="sr-only">Close</span>
              <XIcon className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Toast;
