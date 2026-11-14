import { addLog, getAutocompleteData } from '../services/storage';
import ComboBoxField from '../components/ComboBoxField';
import { useEffect, useRef, useState } from 'react';
import { CheckIcon } from '../components/Icons';

function getCurrentDate() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60000);
  return local.toISOString().slice(0, 10);
}

function formatTicketDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(`${dateStr}T00:00:00`);
  const weekday = d.toLocaleDateString(undefined, { weekday: 'short' });
  const md = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  return `${weekday}, ${md}`;
}

export default function AddCoffee({ navigate, prefill }) {
  const [date, setDate] = useState('');
  const [coffeeType, setCoffeeType] = useState(prefill?.coffeeType ?? '');
  const [shopName, setShopName] = useState('');
  const [suggestions, setSuggestions] = useState({ types: [], shops: [] });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const redirectTimer = useRef(null);

useEffect(() => () => clearTimeout(redirectTimer.current), []);

  useEffect(() => {
    setDate(getCurrentDate());

    // Wrapped in an async loader so this keeps working unchanged once
    // getAutocompleteData() is backed by a real Supabase query.
    async function loadSuggestions() {
      const data = await getAutocompleteData();
      setSuggestions(data);
    }
    loadSuggestions();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!coffeeType.trim() || !shopName.trim()) {
      setError('add a coffee type and shop name before logging.');
      return;
    }

    setSubmitting(true);
      try {
        await addLog({
          date,
          coffeeType: coffeeType.trim(),
          shopName: shopName.trim(),
        });
        setDone(true);
        navigator.vibrate?.(20);
        redirectTimer.current = setTimeout(() => navigate?.('home'), 1100);
      } catch (err) {
        console.error('Failed to save coffee log:', err);
        setError('Something went wrong saving that — try again.');
        setSubmitting(false);
      }
}

  return (
    <div className="page">
      <h2>add a kawfi</h2>

      <form onSubmit={handleSubmit} className="add-coffee-form">
        <label className="form-label">
          date
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </label>

        <ComboBoxField
          label="coffee type"
          placeholder="What'd u drink? e.g., Iced Spanish Latte"
          value={coffeeType}
          onChange={setCoffeeType}
          options={suggestions.types}
          chipLabel=""
        />

        <ComboBoxField
          label="shop name"
          placeholder="Where did u get it? e.g., Merrylane"
          value={shopName}
          onChange={setShopName}
          options={suggestions.shops}
          chipLabel=""
        />

        {error && <p className="form-error">{error}</p>}

        <div>
        <div className="chip-label">preview</div>
          <div className="ticket-wrap ticket-wrap--mini">
            <section className="ticket" aria-label="Preview of your kawfi">
              <header className="ticket-head">
                <span className="ticket-title">your kawfi</span>
                <span className="ticket-date">{formatTicketDate(date)}</span>
              </header>
              <div className="ticket-body">
                <div className="ticket-item">
                  <span className={`ticket-item-type ${coffeeType.trim() ? '' : 'is-placeholder'}`}>
                    {coffeeType.trim() || 'your coffee'}
                  </span>
                  <span className={`ticket-item-shop ${shopName.trim() ? '' : 'is-placeholder'}`}>
                    {shopName.trim() || 'your shop'}
                  </span>
                </div>
              </div>
              <footer className="ticket-foot">thank u, come again ♡</footer>
            </section>
            {done && <div className="ticket-stamp" aria-hidden="true">logged ♡</div>}
          </div>
      </div>

      <button
        type="submit"
        className={`submit-btn ${done ? 'submit-btn--done' : ''}`}
        disabled={submitting}
        aria-live="polite"
      >
        {done ? (
          <>
            <CheckIcon width={18} height={18} /> logged!
          </>
        ) : submitting ? (
          'saving...'
        ) : (
          'log it ☕'
        )}
      </button>
      </form>
    </div>
  );
}