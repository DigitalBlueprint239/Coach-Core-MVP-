import React from 'react';

export const InstallManager: React.FC = () => {
  return (
    <div className="w-80 h-full bg-gray-900 border-l border-gray-800 p-4 flex flex-col">
      <h2 className="text-lg font-bold text-white mb-4">Install Manager</h2>
      <div className="p-4 bg-gray-800 rounded text-gray-300 text-sm">
        Drag and drop plays here to build install scripts.
      </div>
    </div>
  );
};