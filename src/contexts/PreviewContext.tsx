import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Route } from '../types';

interface PreviewContextValue {
  previewRoute: Route | null;
  setPreviewRoute: (route: Route | null) => void;
}

const PreviewContext = createContext<PreviewContextValue | undefined>(undefined);

export const PreviewProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [previewRoute, setPreviewRoute] = useState<Route | null>(null);

  return (
    <PreviewContext.Provider value={{ previewRoute, setPreviewRoute }}>
      {children}
    </PreviewContext.Provider>
  );
};

export const usePreview = () => {
  const context = useContext(PreviewContext);
  if (!context) {
    throw new Error('usePreview must be used within a PreviewProvider');
  }
  return context;
};