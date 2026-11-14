import { HomeIcon, ChartIcon, PlusIcon } from './Icons';

export default function Navbar({ currentPage, setCurrentPage }) {
  return (
    <nav className="navbar">
      <button
        className={`nav-btn ${currentPage === 'home' ? 'active' : ''}`}
        onClick={() => setCurrentPage('home')}
        aria-label="Home"
      >
        <HomeIcon width={26} height={26} />
      </button>

      <button
        className={`nav-btn ${currentPage === 'stats' ? 'active' : ''}`}
        onClick={() => setCurrentPage('stats')}
        aria-label="Stats"
      >
        <ChartIcon width={26} height={26} />
      </button>

      {/* Positioned absolutely (see .fab-btn) so it stays centered */}
      <button
        className="fab-btn"
        onClick={() => setCurrentPage('add')}
        aria-label="Add coffee intake"
      >
        <PlusIcon width={28} height={28} />
      </button>
    </nav>
  );
}