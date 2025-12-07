import React from 'react';

export const DesignPanel: React.FC = () => {
  return (
    <div className="w-80 h-full bg-gray-900 border-l border-gray-800 p-4 flex flex-col">
      <h2 className="text-lg font-bold text-white mb-4">Design Tools</h2>
      <div className="flex-1 border-dashed border-2 border-gray-800 rounded-lg flex items-center justify-center text-gray-600">
        Tool Palette Skeleton
      </div>
    </div>
  );
};