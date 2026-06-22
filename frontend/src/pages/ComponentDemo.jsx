import React, { useState } from 'react';
// Adjust these import paths if your files are located elsewhere
import { Button, Input, Modal, Toast, Loader } from '../components/ui';
import { ThemeToggle } from '../components/ThemeToggle'; // Assuming this is where you put it

export const ComponentDemo = () => {
  // State for our interactive components
  const [inputValue, setInputValue] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Helper to trigger a fake loading state
  const handleLoadTest = () => {
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 2000); // Turns off after 2 seconds
  };

  // Helper to trigger the toast
  const handleToastTest = () => {
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000); // Hides after 3 seconds
  };

  return (
    <div className="min-h-screen p-8 bg-white text-gray-900 dark:bg-gray-900 dark:text-gray-100 transition-colors duration-200">
      
      {/* Header & Theme Toggle */}
      <div className="flex justify-between items-center mb-12 pb-4 border-b border-gray-200 dark:border-gray-700">
        <h1 className="text-3xl font-bold">UI Component Library</h1>
        <ThemeToggle />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        
        {/* BUTTON DEMO */}
        <section className="space-y-4">
          <h2 className="text-xl font-semibold border-b pb-2">1. Buttons</h2>
          <div className="flex flex-wrap gap-4 items-center">
            <Button variant="primary">Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="primary" size="sm">Small</Button>
            <Button variant="primary" disabled>Disabled</Button>
          </div>
        </section>

        {/* INPUT DEMO */}
        <section className="space-y-4">
          <h2 className="text-xl font-semibold border-b pb-2">2. Inputs</h2>
          <div className="max-w-sm space-y-4">
            <Input 
              label="Standard Input" 
              placeholder="Type here..." 
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
            />
            <Input 
              label="Error State Input" 
              placeholder="Invalid data..." 
              error="This field is required" 
            />
          </div>
        </section>

        {/* MODAL DEMO */}
        <section className="space-y-4">
          <h2 className="text-xl font-semibold border-b pb-2">3. Modal</h2>
          <Button variant="outline" onClick={() => setIsModalOpen(true)}>
            Open Modal
          </Button>
          
          <Modal 
            isOpen={isModalOpen} 
            onClose={() => setIsModalOpen(false)} 
            title="Demo Modal"
          >
            <p className="mb-4 text-gray-600 dark:text-gray-300">
              This is the modal content. It should trap focus and close when you click outside or press the Escape key.
            </p>
            <div className="flex justify-end">
              <Button onClick={() => setIsModalOpen(false)}>Close</Button>
            </div>
          </Modal>
        </section>

        {/* TOAST & LOADER DEMO */}
        <section className="space-y-4">
          <h2 className="text-xl font-semibold border-b pb-2">4. Toast & 5. Loader</h2>
          <div className="flex gap-4">
            <Button variant="secondary" onClick={handleToastTest}>
              Trigger Toast
            </Button>
            <Button variant="primary" onClick={handleLoadTest}>
              {isLoading ? 'Loading...' : 'Trigger Loader'}
            </Button>
          </div>

          {/* Loader renders conditionally based on state */}
          <div className="h-12 mt-4">
            {isLoading && <Loader />}
          </div>

          {/* Toast renders conditionally based on state */}
          {showToast && (
            <Toast 
              message="Action completed successfully!" 
              onClose={() => setShowToast(false)} 
            />
          )}
        </section>

      </div>
    </div>
  );
};