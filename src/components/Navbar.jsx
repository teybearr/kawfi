import homeIcon from '../assets/home.png';

export default function Navbar({ currentPage, setCurrentPage }) {
  return (
    <nav className="navbar">
      <button
        className={`nav-btn ${currentPage === 'home' ? 'active' : ''}`}
        onClick={() => setCurrentPage('home')}
      >
        <img
          src={homeIcon}
          alt="Home"
          style={{ width: '26px', height: '26px' }}
        />
      </button>

      <button
        className={`nav-btn ${currentPage === 'history' ? 'active' : ''}`}
        onClick={() => setCurrentPage('history')}
      >
        📜
      </button>

      <button
        className={`nav-btn ${currentPage === 'stats' ? 'active' : ''}`}
        onClick={() => setCurrentPage('stats')}
      >
        📊
      </button>

      <button
        className="fab-btn"
        onClick={() => setCurrentPage('add')}
        aria-label="Add coffee intake"
      >
        +
      </button>
    </nav>
  );
}