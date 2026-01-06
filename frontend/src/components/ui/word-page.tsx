'use client';

import { ReactNode } from 'react';

interface WordPageProps {
  children: ReactNode;
  className?: string;
}

export function WordPage({ children, className = '' }: WordPageProps) {
  return (
    <div className={`min-h-screen bg-gray-50 ${className}`}>
      <div className="max-w-4xl mx-auto bg-white shadow-lg min-h-screen">
        <div className="p-8">
          {children}
        </div>
      </div>
    </div>
  );
}
