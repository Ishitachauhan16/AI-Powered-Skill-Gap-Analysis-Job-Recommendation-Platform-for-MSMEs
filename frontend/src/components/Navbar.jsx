import { Link } from "react-router-dom";
// Make sure this path points to where you created ThemeToggle.jsx
import { ThemeToggle } from './ThemeToggle'; 

export default function Navbar() {
  return (
    // Added dark mode background and smooth transition
    <nav className="flex justify-between items-center px-6 py-4 shadow-md bg-white dark:bg-gray-800 transition-colors duration-200">
      
      {/* Kept your brand text, added a dark mode color variant */}
      <h1 className="text-xl font-bold text-blue-600 dark:text-blue-400">
        AI Job Platform
      </h1>

      {/* Added items-center to align the toggle button with the text links */}
      <div className="flex items-center gap-6 text-gray-700 dark:text-gray-200">
        {/* Added hover states for better UI in both modes */}
        <Link to="/" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Home</Link>
        <Link to="/dashboard" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Dashboard</Link>
        <Link to="/login" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">Login</Link>
        <Link to="/about" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">About</Link>
        
        {/* --- YOUR WORKING TOGGLE --- */}
        <ThemeToggle />
      </div>

    </nav>
  )
}