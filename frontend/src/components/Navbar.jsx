import { Link } from "react-router-dom"

export default function Navbar() {
  return (
    <nav className="flex justify-between items-center px-6 py-4 shadow-md bg-white">
      
      <h1 className="text-xl font-bold text-blue-600">
        AI Job Platform
      </h1>

      <div className="flex gap-6 text-gray-700">
        <Link to="/">Home</Link>
        <Link to="/dashboard">Dashboard</Link>
        <Link to="/login">Login</Link>
        <Link to="/about">About</Link>
      </div>

    </nav>
  )
}

