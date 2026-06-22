import React, { useState } from 'react';
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
// Ensure this path correctly points to your ui folder from the pages folder
import { Button, Input, Toast, Loader } from '../components/ui'; 

export default function Login() {
  // 1. Setup our form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  // 2. Handle the form submission
  const handleLogin = (e) => {
    e.preventDefault(); // Prevent page refresh
    setIsLoading(true);

    // Simulate an API call to your backend
    setTimeout(() => {
      setIsLoading(false);
      if (email && password) {
        setToastMessage('Successfully logged in!');
        // Future logic: Redirect to dashboard here
      } else {
        setToastMessage('Error: Please enter both email and password.');
      }
    }, 1500);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900 transition-colors">
      
      {/* Your existing Navbar */}
      <Navbar />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-10 sm:px-6">
        
        {/* Form Card */}
        <div className="w-full max-w-md p-8 bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700">
          
          {/* Your existing text, centered nicely above the form */}
          <h1 className="text-3xl font-semibold text-gray-900 dark:text-white mb-2 text-center">Login</h1>
          <p className="text-gray-600 dark:text-gray-300 text-center mb-8 text-sm">
            Enter your credentials to continue and access your personalized job recommendations.
          </p>
          
          <form onSubmit={handleLogin} className="space-y-4">
            {/* Custom Input Components */}
            <Input 
              label="Email Address" 
              placeholder="you@example.com" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Input 
              label="Password" 
              placeholder="••••••••" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            
            {/* Submit Button & Loader Wrapper */}
            <div className="pt-4 flex justify-center items-center min-h-[48px]">
              {isLoading ? (
                <Loader />
              ) : (
                // Note: I added 'w-full' to make the button span the input width
                <div className="w-full">
                  <Button onClick={handleLogin} variant="primary">
                    Sign In
                  </Button>
                </div>
              )}
            </div>
          </form>

        </div>
      </main>

      {/* Your existing Footer */}
      <Footer />

      {/* Custom Toast Component (renders on top of everything if a message exists) */}
      {toastMessage && (
        <Toast 
          message={toastMessage} 
          onClose={() => setToastMessage(null)} 
        />
      )}
    </div>
  );
}