import React from 'react';

export const AnalyticsPanel: React.FC = () => {
  return (
    <div className="w-80 h-full bg-gray-900 border-l border-gray-800 p-4 flex flex-col">
      <h2 className="text-lg font-bold text-white mb-4">Analytics</h2>
      <div className="space-y-4">
         <div className="h-24 bg-gray-800 rounded animate-pulse"></div>
         <div className="h-24 bg-gray-800 rounded animate-pulse"></div>
         <div className="h-24 bg-gray-800 rounded animate-pulse"></div>
      </div>
    </div>
  );
};