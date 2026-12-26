/** Two-letter state codes for vendor ids such as PIQKL001 (Kerala, 1st vendor). */
const STATE_CODES = {
  'Andhra Pradesh': 'AP', 'Arunachal Pradesh': 'AR', Assam: 'AS', Bihar: 'BR', Chhattisgarh: 'CG', Goa: 'GA', Gujarat: 'GJ', Haryana: 'HR',
  'Himachal Pradesh': 'HP', Jharkhand: 'JH', Karnataka: 'KA', Kerala: 'KL', 'Madhya Pradesh': 'MP', Maharashtra: 'MH', Manipur: 'MN',
  Meghalaya: 'ML', Mizoram: 'MZ', Nagaland: 'NL', Odisha: 'OD', Punjab: 'PB', Rajasthan: 'RJ', Sikkim: 'SK', 'Tamil Nadu': 'TN',
  Telangana: 'TS', Tripura: 'TR', 'Uttar Pradesh': 'UP', Uttarakhand: 'UK', 'West Bengal': 'WB', 'Andaman & Nicobar Islands': 'AN',
  Chandigarh: 'CH', 'Dadra & Nagar Haveli and Daman & Diu': 'DD', Delhi: 'DL', 'Jammu & Kashmir': 'JK', Ladakh: 'LA', Lakshadweep: 'LD',
  Puducherry: 'PY',
};

/**
 * Next free id for a state: PIQ + state code + a 3-digit running number. No state → PIQXX001…
 * shortcut: counts from the vendors this browser has loaded, so two admins saving at the same
 * second could get the same number; upgrade to a Firestore counter transaction if that happens.
 */
export function nextVendorCode(state, vendors) {
  const prefix = `PIQ${STATE_CODES[state] ?? 'XX'}`;
  const used = vendors.map((v) => v.code?.startsWith(prefix) && Number(v.code.slice(prefix.length))).filter(Number.isFinite);
  return `${prefix}${String(Math.max(0, ...used) + 1).padStart(3, '0')}`;
}
