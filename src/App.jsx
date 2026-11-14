import { useState } from 'react';
import Home from './pages/Home';
import Stats from './pages/Stats';
import AddCoffee from './pages/AddCoffee';
import Navbar from './components/Navbar';
import './index.css';

export default function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [prefill, setPrefill] = useState(null);

  // Normal navigation always clears any "log my usual" prefill.
  function goTo(page) {
    setPrefill(null);
    setCurrentPage(page);
  }

  function logUsual(coffeeType) {
    setPrefill({ coffeeType });
    setCurrentPage('add');
  }

  return (
    <div className="app-container">
      {/* Main Content Area */}
      <main className="content">
        {currentPage === 'home' && <Home onLogUsual={logUsual} />}
        {currentPage === 'stats' && <Stats />}
        {currentPage === 'add' && <AddCoffee navigate={goTo} prefill={prefill} />}
      </main>

      {/* Navigation Bar */}
      <Navbar currentPage={currentPage} setCurrentPage={goTo} />
    </div>
  );
}