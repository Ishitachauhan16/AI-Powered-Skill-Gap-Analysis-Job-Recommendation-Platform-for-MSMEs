/**
 * @typedef {Object} InputProps
 * @property {string} [label] - Optional text label displayed above the input.
 * @property {string} [placeholder] - Placeholder text when the input is empty.
 * @property {string} value - The current value of the input field.
 * @property {function} onChange - Callback fired when the input value changes.
 * @property {string} [error] - Error message displayed below the input.
 */
import React from 'react';

export const Input = ({ label, placeholder, value, onChange, error }) => {
  return (
    <div className="flex flex-col gap-1 w-full">
      {label && <label className="text-sm font-medium">{label}</label>}
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        className={`border p-2 rounded bg-transparent focus:outline-none focus:ring-2 
          ${error ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-blue-500 dark:border-gray-600'}`}
      />
      {error && <span className="text-red-500 text-xs">{error}</span>}
    </div>
  );
};