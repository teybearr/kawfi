import { useState } from 'react';
import Home from './pages/Home';
import Stats from './pages/Stats';
import AddCoffee from './pages/AddCoffee';
import History from './pages/History';
import Navbar from './components/Navbar';
import './index.css';

export default function App() {
  const [currentPage, setCurrentPage] = useState('home');

  return (
    <div className="app-container">
      {/* Main Content Area */}
      <main className="content">
        {currentPage === 'home' && <Home />}
        {currentPage === 'stats' && <Stats />}
        {currentPage === 'add' && <AddCoffee navigate={setCurrentPage} />}
        {currentPage === 'history' && <History />}
      </main>

      {/* Navigation Bar */}
      <Navbar currentPage={currentPage} setCurrentPage={setCurrentPage} />
    </div>
  );
}