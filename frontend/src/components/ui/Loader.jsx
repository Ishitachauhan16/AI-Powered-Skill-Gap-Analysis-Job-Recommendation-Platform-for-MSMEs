/**
 * Loader component that displays a spinning indicator.
 * Currently accepts no props.
 */
import React from 'react';

export const Loader = () => {
  return (
    <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
  );
};