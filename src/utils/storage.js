// ==========================================
// localStorage helpers (alle gegevens blijven in de browser)
// ==========================================

const KEYS = {
  TRIPS: 'rr_trips',
  SAVED_ROUTES: 'rr_saved_routes',
  SETTINGS: 'rr_settings',
  CUSTOM_LOCATIONS: 'rr_custom_locations',
  CUSTOM_DISTANCES: 'rr_custom_distances',
  GEO_CACHE: 'rr_geo_cache',
}

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch { return fallback }
}

function save(key, data) {
  localStorage.setItem(key, JSON.stringify(data))
}

// Trips (lokaal)
export function getTrips() { return load(KEYS.TRIPS, []) }
export function saveTrips(trips) { save(KEYS.TRIPS, trips) }
export function addTrip(trip) {
  const trips = getTrips()
  trip.id = Date.now().toString()
  trips.push(trip)
  saveTrips(trips)
  return trip
}
export function deleteTrip(id) {
  saveTrips(getTrips().filter(t => t.id !== id))
}

// Routes (lokaal)
export function getSavedRoutes() { return load(KEYS.SAVED_ROUTES, []) }
export function saveSavedRoutes(routes) { save(KEYS.SAVED_ROUTES, routes) }

// Settings (lokaal)
export function getSettings() {
  return load(KEYS.SETTINGS, { homeLocation: 'Keet', autoAddHome: true })
}
export function saveSettings(settings) { save(KEYS.SETTINGS, settings) }

// Geocache (lokaal)
export function getGeoCache() { return load(KEYS.GEO_CACHE, {}) }
export function saveGeoCache(cache) { save(KEYS.GEO_CACHE, cache) }

// ==========================================
// Eigen locaties en afstanden (localStorage)
// ==========================================

let _customLocations = []
let _customDistances = {}

export function getCustomLocations() { return _customLocations }
export function getCustomDistances() { return _customDistances }

// Laadt eigen locaties en afstanden uit localStorage.
// (Vroeger kwamen deze uit Supabase; dat is verwijderd.)
export async function initRemoteData() {
  _customLocations = load(KEYS.CUSTOM_LOCATIONS, [])
  _customDistances = load(KEYS.CUSTOM_DISTANCES, {})
}

export async function addCustomLocationRemote(loc) {
  _customLocations.push(loc)
  save(KEYS.CUSTOM_LOCATIONS, _customLocations)
}

export async function deleteLocationRemote(name) {
  _customLocations = _customLocations.filter(l => l.name !== name)
  save(KEYS.CUSTOM_LOCATIONS, _customLocations)
  // Verwijder ook alle bijbehorende eigen afstanden
  for (const k of Object.keys(_customDistances)) {
    const [from, to] = k.split('|')
    if (from === name || to === name) delete _customDistances[k]
  }
  save(KEYS.CUSTOM_DISTANCES, _customDistances)
}

export async function saveCustomDistanceRemote(from, to, km) {
  _customDistances[`${from}|${to}`] = km
  _customDistances[`${to}|${from}`] = km
  save(KEYS.CUSTOM_DISTANCES, _customDistances)
}
