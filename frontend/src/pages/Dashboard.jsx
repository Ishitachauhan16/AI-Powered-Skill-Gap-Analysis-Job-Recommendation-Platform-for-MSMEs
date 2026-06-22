import React, { useState } from 'react';
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
// Ensure this path correctly points to your ui folder
import { Button, Modal } from '../components/ui';

export default function Dashboard() {
  // State to control the visibility of our modal
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Function to handle the confirmation action inside the modal
  const handleConfirm = () => {
    // Future logic: Trigger API call to reset profile, show toast, etc.
    setIsModalOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-900 transition-colors">
      
      <Navbar />
      
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-10 sm:px-6">
        
        {/* Your existing header text, now with dark mode support */}
        <h1 className="text-3xl font-semibold text-gray-900 dark:text-white mb-4">
          Dashboard
        </h1>
        <p className="text-gray-600 dark:text-gray-300 max-w-3xl mb-8">
          View your job matches, skill gaps, and recommended career growth paths in one place.
        </p>

        {/* --- NEW CONTENT: A sample dashboard card using your Button --- */}
        <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 max-w-md">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            Skill Profile Assessment
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6 text-sm">
            Your current skill profile is based on your previous test. Would you like to reset it and start over to get new job matches?
          </p>
          
          <Button variant="outline" onClick={() => setIsModalOpen(true)}>
            Reset Profile
          </Button>
        </div>

        {/* --- NEW CONTENT: Your custom Modal component --- */}
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title="Reset Skill Profile?"
        >
          <p className="mb-6 text-gray-600 dark:text-gray-300 text-sm">
            Are you sure you want to reset your skill profile? This will clear your current job matches and require you to retake the assessment. This action cannot be undone.
          </p>
          <div className="flex justify-end gap-3">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleConfirm}>
              Yes, Reset
            </Button>
          </div>
        </Modal>

      </main>

      <Footer />
      
    </div>
  )
}