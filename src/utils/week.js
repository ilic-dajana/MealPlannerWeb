// Returns the Monday of the week containing `date` as "YYYY-MM-DD"
export function getMondayOf(date = new Date()) {
  const d = new Date(date);
  const day = d.getDay(); // 0 = Sun, 1 = Mon, ...
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return toDateString(d);
}

export function toDateString(date) {
  return date.toISOString().slice(0, 10);
}

export function addDays(dateStr, n) {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + n);
  return toDateString(d);
}

export function formatDisplayDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

// .NET DayOfWeek: Sunday=0, Monday=1, ..., Saturday=6
// Given a weekStartDate (Monday) and a .NET dayOfWeek int, return the date string
export function dateForDow(weekStartDate, dotNetDow) {
  // Monday = 1 in .NET, so offset = dotNetDow - 1
  const offset = dotNetDow === 0 ? 6 : dotNetDow - 1;
  return addDays(weekStartDate, offset);
}

export const DOW_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
// Maps display index (0=Mon) to .NET DayOfWeek value (int)
export const DOW_NET = [1, 2, 3, 4, 5, 6, 0];

// .NET DayOfWeek string names indexed by their int value (Sunday=0 ... Saturday=6)
const DOW_NET_STRINGS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

// Convert a .NET DayOfWeek int to the string the API now expects
export function dowToString(dotNetDow) {
  return DOW_NET_STRINGS[dotNetDow];
}

// Convert a .NET DayOfWeek string back to its int (for comparisons)
export function dowFromString(str) {
  return DOW_NET_STRINGS.indexOf(str);
}

export const MEAL_TYPES = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];
