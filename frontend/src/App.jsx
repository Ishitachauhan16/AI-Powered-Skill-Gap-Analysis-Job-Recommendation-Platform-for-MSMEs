import { Routes, Route } from "react-router-dom";

// Import your existing pages
import Home from "./pages/Home";
import About from "./pages/About";
import Dashboard from "./pages/Dashboard";
import Login from "./pages/Login";
import ProtectedRoute from "./components/ProtectedRoute";
import { ErrorBoundary } from "./components/ErrorBoundary";

// Import your new component library demo
import { ComponentDemo } from './pages/ComponentDemo';

function App() {
  return (
    // This global wrapper ensures dark mode background colors 
    // apply smoothly across every single route in your app.
    <div className="min-h-screen bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 transition-colors duration-200">
      <ErrorBoundary>
        <Routes>
          {/* Your Original Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } 
          />
          <Route path="/login" element={<Login />} />

          {/* Your Deliverable 2 Sandbox Route */}
          <Route path="/demo" element={<ComponentDemo />} />
        </Routes>
      </ErrorBoundary>
    </div>
  );
}

export default App;