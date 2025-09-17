import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export const Card: React.FC<CardProps> = ({ children, className = '' }) => {
  return (
    <div className={`bg-white dark:bg-slate-800 dark:border dark:border-slate-700 shadow-md rounded-lg p-4 sm:p-6 ${className}`}>
      {children}
    </div>
  );
};