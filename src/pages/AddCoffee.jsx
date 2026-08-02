import { useEffect, useState } from 'react';
import { addLog, getAutocompleteData } from '../services/storage';
import ComboBoxField from '../components/ComboBoxField';

function getCurrentDate() {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60000);
  return local.toISOString().slice(0, 10);
}

export default function AddCoffee({ navigate }) {
  const [date, setDate] = useState('');
  const [coffeeType, setCoffeeType] = useState('');
  const [shopName, setShopName] = useState('');
  const [suggestions, setSuggestions] = useState({ types: [], shops: [] });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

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
      setError('Add a coffee type and shop name before logging.');
      return;
    }

    setSubmitting(true);
    try {
      await addLog({
        date,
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
      <h2>add kawfi</h2>

      <form onSubmit={handleSubmit} className="add-coffee-form">
        <label className="form-label">
          Date
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </label>

        <ComboBoxField
          label="Coffee type"
          placeholder="What'd u drink? e.g., Iced Spanish Latte"
          value={coffeeType}
          onChange={setCoffeeType}
          options={suggestions.types}
          chipLabel="Recent picks"
        />

        <ComboBoxField
          label="Shop name"
          placeholder="Where did u get it? e.g., Merrylane"
          value={shopName}
          onChange={setShopName}
          options={suggestions.shops}
          chipLabel="Recent spots"
        />

        {error && <p className="form-error">{error}</p>}

        <button type="submit" className="submit-btn" disabled={submitting}>
          {submitting ? 'Saving...' : 'Log it ☕'}
        </button>
      </form>
    </div>
  );
}