/**
 * @typedef {Object} ModalProps
 * @property {boolean} isOpen - Determines if the modal is currently visible.
 * @property {function} onClose - Callback fired to close the modal.
 * @property {string} title - The text displayed in the modal header.
 * @property {React.ReactNode} children - The internal content of the modal.
 */
import React, { useEffect } from 'react';

export const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg max-w-md w-full shadow-xl">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold">{title}</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">&times;</button>
        </div>
        <div>{children}</div>
      </div>
    </div>
  );
};