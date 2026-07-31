import { useEffect, useState } from 'react';
import { addLog, getAutocompleteData } from '../services/storage';

function getCurrentDateTime() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60000);
  return {
    date: local.toISOString().slice(0, 10),
    time: local.toISOString().slice(11, 16),
  };
}

export default function AddCoffee({ navigate }) {
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [coffeeType, setCoffeeType] = useState('');
  const [shopName, setShopName] = useState('');
  const [suggestions, setSuggestions] = useState({ types: [], shops: [] });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const { date: d, time: t } = getCurrentDateTime();
    setDate(d);
    setTime(t);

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
      setError('Add a coffee type and shop name before logging.');
      return;
    }

    setSubmitting(true);
    try {
      await addLog({
        date,
        time,
        coffeeType: coffeeType.trim(),
        shopName: shopName.trim(),
      });
      navigate?.('home');
    } catch (err) {
      console.error('Failed to save coffee log:', err);
      setError('Something went wrong saving that — try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page">
      <h2>add coffee</h2>

      <form onSubmit={handleSubmit} className="add-coffee-form">
        <div className="form-row">
          <label className="form-label">
            Date
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </label>

          <label className="form-label">
            Time
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              required
            />
          </label>
        </div>

        <label className="form-label">
          Coffee type
          <input
            type="text"
            placeholder="e.g. Iced Spanish Latte"
            value={coffeeType}
            onChange={(e) => setCoffeeType(e.target.value)}
          />
        </label>

        {suggestions.types.length > 0 && (
          <div className="pill-row">
            {suggestions.types.map((type) => (
              <button
                type="button"
                key={type}
                className={`pill ${coffeeType === type ? 'pill-active' : ''}`}
                onClick={() => setCoffeeType(type)}
              >
                {type}
              </button>
            ))}
          </div>
        )}

        <label className="form-label">
          Shop name
          <input
            type="text"
            placeholder="e.g. Percent Coffee"
            value={shopName}
            onChange={(e) => setShopName(e.target.value)}
          />
        </label>

        {suggestions.shops.length > 0 && (
          <div className="pill-row">
            {suggestions.shops.map((shop) => (
              <button
                type="button"
                key={shop}
                className={`pill ${shopName === shop ? 'pill-active' : ''}`}
                onClick={() => setShopName(shop)}
              >
                {shop}
              </button>
            ))}
          </div>
        )}

        {error && <p className="form-error">{error}</p>}

        <button type="submit" className="submit-btn" disabled={submitting}>
          {submitting ? 'Saving...' : 'Log it ☕'}
        </button>
      </form>
    </div>
  );
}