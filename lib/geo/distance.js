/**
 * Geodesic Distance Engine using the Haversine Formula (CLEAN-02)
 * Computes great-circle distances between two geographic points on Earth.
 */

const EARTH_RADIUS_METERS = 6371000;

function degreesToRadians(degrees) {
  return (degrees * Math.PI) / 180;
}

/**
 * Calculates geodesic distance in meters between two lat/lng coordinates.
 * Supports: haversineDistanceMeters(lat1, lon1, lat2, lon2) OR haversineDistanceMeters(p1, p2)
 */
export function haversineDistanceMeters(a, b, c, d) {
  let lat1 = a,
    lon1 = b,
    lat2 = c,
    lon2 = d;
  if (typeof a === "object" && typeof b === "object") {
    lat1 = a.lat ?? a.latitude;
    lon1 = a.lng ?? a.lon ?? a.longitude;
    lat2 = b.lat ?? b.latitude;
    lon2 = b.lng ?? b.lon ?? b.longitude;
  }

  const dLat = degreesToRadians(lat2 - lat1);
  const dLon = degreesToRadians(lon2 - lon1);

  const radLat1 = degreesToRadians(lat1);
  const radLat2 = degreesToRadians(lat2);

  const haversineValue =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(radLat1) * Math.cos(radLat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);

  const centralAngle = 2 * Math.atan2(Math.sqrt(haversineValue), Math.sqrt(1 - haversineValue));

  return EARTH_RADIUS_METERS * centralAngle;
}

/**
 * Calculates geodesic distance in kilometers.
 */
export function haversineDistanceKm(a, b, c, d) {
  return haversineDistanceMeters(a, b, c, d) / 1000;
}

/**
 * Checks if a coordinate is within a given radius (meters) from a center point.
 * Supports both object coordinates: isWithinRadiusMeters({ lat, lng }, { lat, lng }, radiusMeters)
 * and individual numbers: isWithinRadiusMeters(lat1, lon1, lat2, lon2, radiusMeters)
 */
export function isWithinRadiusMeters(a, b, c, d, e) {
  if (typeof a === "object" && typeof b === "object") {
    const lat1 = a.lat ?? a.latitude;
    const lon1 = a.lng ?? a.lon ?? a.longitude;
    const lat2 = b.lat ?? b.latitude;
    const lon2 = b.lng ?? b.lon ?? b.longitude;
    const radiusMeters = c;
    return haversineDistanceMeters(lat1, lon1, lat2, lon2) <= radiusMeters;
  }
  return haversineDistanceMeters(a, b, c, d) <= e;
}

// Backward-compatible alias matching legacy lib/geo.js signature
export const dist = (lat1, lon1, lat2, lon2) => haversineDistanceMeters(lat1, lon1, lat2, lon2);

export default {
  haversineDistanceMeters,
  haversineDistanceKm,
  isWithinRadiusMeters,
  dist,
};
