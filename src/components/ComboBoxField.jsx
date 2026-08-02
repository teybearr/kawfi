import { useMemo, useRef, useState } from 'react';

/**
 * Text input with autocomplete: typing filters `options` into a dropdown,
 * and the first 4 options are surfaced as quick-tap chips underneath so
 * the whole list never has to be shown at once.
 */
export default function ComboBoxField({
  label,
  placeholder,
  value,
  onChange,
  options = [],
  chipLabel = 'Favorites',
}) {
  const [open, setOpen] = useState(false);
  const blurTimeout = useRef(null);

  const quickChips = options.slice(0, 4);

  const filtered = useMemo(() => {
    const query = value.trim().toLowerCase();
    if (!query) return options.slice(0, 6);
    return options.filter((opt) => opt.toLowerCase().includes(query)).slice(0, 6);
  }, [value, options]);

  function selectValue(opt) {
    onChange(opt);
    setOpen(false);
  }

  function handleBlur() {
    // Delay closing so a click on a dropdown option registers first.
    blurTimeout.current = setTimeout(() => setOpen(false), 120);
  }

  function handleFocus() {
    if (blurTimeout.current) clearTimeout(blurTimeout.current);
    setOpen(true);
  }

  return (
    <div>
      <label className="form-label">
        {label}
        <div className="combobox">
          <input
            type="text"
            placeholder={placeholder}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onFocus={handleFocus}
            onBlur={handleBlur}
            autoComplete="off"
          />
          {open && filtered.length > 0 && (
            <div className="combobox-dropdown">
              {filtered.map((opt) => (
                <button
                  type="button"
                  key={opt}
                  className="combobox-option"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => selectValue(opt)}
                >
                  {opt}
                </button>
              ))}
            </div>
          )}
        </div>
      </label>

      {quickChips.length > 0 && (
        <>
          <div className="chip-label">{chipLabel}</div>
          <div className="pill-row">
            {quickChips.map((opt) => (
              <button
                type="button"
                key={opt}
                className={`pill ${value === opt ? 'pill-active' : ''}`}
                onClick={() => selectValue(opt)}
              >
                {opt}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}