
import React from 'react';

interface HeaderProps {
  currentView?: 'new' | 'history';
  onViewChange?: (view: 'new' | 'history') => void;
}

const Header: React.FC<HeaderProps> = ({ currentView = 'new', onViewChange }) => {
  return (
    <header className="bg-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <div className="flex items-center">
            <div className="flex-shrink-0 cursor-pointer" onClick={() => onViewChange?.('new')}>
              <svg width="48" height="48" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                <rect width="100" height="100" rx="16" fill="#F8F8F8"/>
                <path d="M20 70 L30 30 L40 70 L35 50 Z" fill="#00AFC0" />
                <path d="M45 70 L55 30 L65 70 L60 50 Z" fill="#008BA3" />
                <path d="M70 70 L80 30 L90 70 L85 50 Z" fill="#025863" />
              </svg>
            </div>
            <h1 className="ml-4 text-2xl font-bold text-[#025863]">
              Check-in Audit Dashboard
            </h1>
          </div>
          
          {onViewChange && (
            <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
                <button
                    onClick={() => onViewChange('new')}
                    className={`px-4 py-2 rounded-md text-sm font-semibold transition-all ${
                        currentView === 'new' 
                        ? 'bg-white text-[#008BA3] shadow-sm' 
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                >
                    New Audit
                </button>
                <button
                    onClick={() => onViewChange('history')}
                    className={`px-4 py-2 rounded-md text-sm font-semibold transition-all ${
                        currentView === 'history' 
                        ? 'bg-white text-[#008BA3] shadow-sm' 
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                >
                    History & Reports
                </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
