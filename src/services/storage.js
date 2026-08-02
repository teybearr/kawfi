import { supabase } from './supabaseClient';

const TABLE = 'coffee_logs';

// Keyword -> icon mapping for auto-personalization when logging a coffee
const ICON_KEYWORDS = [
  { keyword: 'cold brew', icon: 'cold-brew.png' },
  { keyword: 'iced', icon: 'iced-coffee.png' },
  { keyword: 'matcha', icon: 'matcha.png' },
  { keyword: 'cappuccino', icon: 'cappuccino.png' },
  { keyword: 'americano', icon: 'americano.png' },
  { keyword: 'mocha', icon: 'mocha.png' },
  { keyword: 'espresso', icon: 'espresso.png' },
  { keyword: 'latte', icon: 'latte.png' },
];
const DEFAULT_ICON = 'coffee-default.png';

function assignIcon(coffeeType = '') {
  const type = coffeeType.toLowerCase();
  const match = ICON_KEYWORDS.find(({ keyword }) => type.includes(keyword));
  return match ? match.icon : DEFAULT_ICON;
}

// Translates a Postgres row (snake_case) into the app's log shape (camelCase)
function mapRow(row) {
  return {
    id: row.id,
    date: row.log_date,
    coffeeType: row.coffee_type,
    shopName: row.shop_name,
    icon: row.icon,
    timestamp: new Date(row.created_at).getTime(),
  };
}

/**
 * Retrieves all logs from Supabase, sorted by created_at desc.
 * @returns {Promise<Array<Object>>}
 */
export async function getLogs() {
  const { data, error } = await supabase
    .from(TABLE)
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Failed to fetch coffee logs:', error);
    return [];
  }

  return data.map(mapRow);
}

/**
 * Inserts a new log, auto-assigning an icon, then returns the refreshed list.
 * @param {{date: string, coffeeType: string, shopName: string}} entry
 * @returns {Promise<Array<Object>>} the updated, sorted list of logs
 */
export async function addLog(entry) {
  const { error } = await supabase.from(TABLE).insert({
    log_date: entry.date,
    coffee_type: entry.coffeeType,
    shop_name: entry.shopName,
    icon: assignIcon(entry.coffeeType),
  });

  if (error) {
    console.error('Failed to save coffee log:', error);
    throw error;
  }

  return getLogs();
}

/**
 * Calculates consecutive days with at least 1 log, working back from today.
 * Today doesn't have to be logged yet for the streak to still be "alive" -
 * it only breaks once a full calendar day is skipped.
 * @returns {Promise<number>}
 */
export async function calculateStreak() {
  const logs = await getLogs();
  if (logs.length === 0) return 0;

  const uniqueDates = [...new Set(logs.map((log) => log.date))]
    .map((d) => new Date(`${d}T00:00:00`))
    .sort((a, b) => b - a);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  let expected = new Date(today);
  if (uniqueDates[0]?.getTime() !== today.getTime()) {
    // Today has no log yet - see if the streak is still alive as of yesterday
    expected.setDate(expected.getDate() - 1);
  }

  let streak = 0;
  for (const date of uniqueDates) {
    if (date.getTime() === expected.getTime()) {
      streak += 1;
      expected.setDate(expected.getDate() - 1);
    } else if (date.getTime() < expected.getTime()) {
      break;
    }
  }

  return streak;
}

/**
 * Updates an existing log's editable fields (date, coffeeType, shopName),
 * re-assigning the icon if coffeeType changes, then returns the refreshed list.
 * Only the fields present in `updates` are changed.
 * @param {string} id
 * @param {{date?: string, coffeeType?: string, shopName?: string}} updates
 * @returns {Promise<Array<Object>>} the updated, sorted list of logs
 */
export async function updateLog(id, updates) {
  const patch = {};
  if (updates.date !== undefined) patch.log_date = updates.date;
  if (updates.coffeeType !== undefined) {
    patch.coffee_type = updates.coffeeType;
    patch.icon = assignIcon(updates.coffeeType);
  }
  if (updates.shopName !== undefined) patch.shop_name = updates.shopName;

  const { error } = await supabase.from(TABLE).update(patch).eq('id', id);

  if (error) {
    console.error('Failed to update coffee log:', error);
    throw error;
  }

  return getLogs();
}

/**
 * Deletes a log by id, then returns the refreshed list.
 * @param {string} id
 * @returns {Promise<Array<Object>>} the updated, sorted list of logs
 */
export async function deleteLog(id) {
  const { error } = await supabase.from(TABLE).delete().eq('id', id);

  if (error) {
    console.error('Failed to delete coffee log:', error);
    throw error;
  }

  return getLogs();
}

/**
 * Returns sorted lists of unique coffee types and shops previously used,
 * for the Smart Autocomplete suggestion pills.
 * @returns {Promise<{types: string[], shops: string[]}>}
 */
export async function getAutocompleteData() {
  const logs = await getLogs();
  const types = [...new Set(logs.map((log) => log.coffeeType).filter(Boolean))].sort();
  const shops = [...new Set(logs.map((log) => log.shopName).filter(Boolean))].sort();
  return { types, shops };
}