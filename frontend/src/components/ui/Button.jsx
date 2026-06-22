import React from 'react';

/**
 * @typedef {Object} ButtonProps
 * @property {'primary' | 'secondary' | 'outline'} variant - The visual style of the button.
 * @property {'sm' | 'md' | 'lg'} size - The size of the button.
 * @property {boolean} [disabled] - Whether the button is interactive.
 * @property {function} onClick - Click handler.
 * @property {React.ReactNode} children - Button text or content.
 */

export const Button = ({ variant = 'primary', size = 'md', disabled = false, onClick, children }) => {
  const baseStyles = "rounded font-medium transition-colors focus:outline-none focus:ring-2";
  
  const variants = {
    primary: "bg-blue-600 text-white hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600",
    secondary: "bg-gray-200 text-gray-900 hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-100",
    outline: "border-2 border-blue-600 text-blue-600 hover:bg-blue-50 dark:border-blue-400 dark:text-blue-400"
  };

  const sizes = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-4 py-2 text-base",
    lg: "px-6 py-3 text-lg"
  };

  return (
    <button
      disabled={disabled}
      onClick={onClick}
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      {children}
    </button>
  );
};