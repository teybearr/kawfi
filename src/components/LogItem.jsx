import { useState } from 'react';

/**
 * A single coffee log row. Renders as a compact line inside a shared
 * "log-card" list (see .log-card / .activity-feed), or flips into an
 * inline edit form when the pencil icon is tapped.
 */
export default function LogItem({ log, onDelete, onUpdate, deleting }) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [date, setDate] = useState(log.date);
  const [coffeeType, setCoffeeType] = useState(log.coffeeType);
  const [shopName, setShopName] = useState(log.shopName);

  function startEdit() {
    setDate(log.date);
    setCoffeeType(log.coffeeType);
    setShopName(log.shopName);
    setEditing(true);
  }

  async function handleSave() {
    if (!coffeeType.trim() || !shopName.trim()) return;
    setSaving(true);
    try {
      await onUpdate(log.id, {
        date,
        coffeeType: coffeeType.trim(),
        shopName: shopName.trim(),
      });
      setEditing(false);
    } catch (err) {
      console.error('Failed to update coffee log:', err);
    } finally {
      setSaving(false);
    }
  }

  if (editing) {
    return (
      <li className="activity-item log-edit-row">
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
        <input
          type="text"
          value={coffeeType}
          onChange={(e) => setCoffeeType(e.target.value)}
          placeholder="Coffee type"
        />
        <input
          type="text"
          value={shopName}
          onChange={(e) => setShopName(e.target.value)}
          placeholder="Shop name"
        />
        <div className="log-edit-actions">
          <button
            type="button"
            className="log-save-btn"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? 'Saving...' : 'Save'}
          </button>
          <button
            type="button"
            className="log-cancel-btn"
            onClick={() => setEditing(false)}
            disabled={saving}
          >
            Cancel
          </button>
        </div>
      </li>
    );
  }

  return (
    <li className="activity-item">
      <span className="activity-type">{log.coffeeType}</span>
      <span className="activity-shop">{log.shopName}</span>
      <button
        className="edit-btn"
        onClick={startEdit}
        aria-label="Edit this log"
      >
        ✎
      </button>
      <button
        className="delete-btn"
        onClick={() => onDelete(log.id)}
        disabled={deleting}
        aria-label="Delete this log"
      >
        {deleting ? '...' : '✕'}
      </button>
    </li>
  );
}