import React, { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import InvoiceDashboard from './pages/InvoiceDashboard';
import CxIssueDashboard from './pages/CxIssueDashboard';
import CustomerDashboard from './pages/CustomerDashboard';

function App() {
  const [activePage, setActivePage] = useState('invoice'); // 'invoice' | 'cxissue'
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen w-screen bg-[#0f1117] overflow-hidden font-inter text-gray-200">
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
      />
      <div className="flex-grow overflow-hidden relative bg-[#0b0c10]">
        {activePage === 'invoice' && <InvoiceDashboard onMenuClick={() => setIsSidebarOpen(prev => !prev)} />}
        {activePage === 'cxissue' && <CxIssueDashboard onMenuClick={() => setIsSidebarOpen(prev => !prev)} />}
        {activePage === 'customer' && <CustomerDashboard onMenuClick={() => setIsSidebarOpen(prev => !prev)} />}
      </div>
    </div>
  );
}

export default App;
