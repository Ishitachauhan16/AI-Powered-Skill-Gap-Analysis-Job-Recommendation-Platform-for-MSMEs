/**
 * @typedef {Object} ToastProps
 * @property {string} message - The notification text to display.
 * @property {function} onClose - Callback fired when the dismiss button is clicked.
 */
import React from 'react';

export const Toast = ({ message, onClose }) => {
  return (
    <div className="fixed bottom-4 right-4 bg-green-600 text-white px-4 py-3 rounded shadow-lg flex items-center gap-4 z-50 animate-bounce">
      <span className="font-medium">{message}</span>
      <button onClick={onClose} className="font-bold opacity-80 hover:opacity-100">X</button>
    </div>
  );
};
