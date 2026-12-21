const EARTH_RADIUS_KM = 6371;

function toRadians(degrees) {
  return (degrees * Math.PI) / 180;
}

/**
 * Returns the straight-line distance in kilometers between two { lat, lng } points.
 */
export function getDistanceKm(pointA, pointB) {
  const dLat = toRadians(pointB.lat - pointA.lat);
  const dLng = toRadians(pointB.lng - pointA.lng);

  const lat1 = toRadians(pointA.lat);
  const lat2 = toRadians(pointB.lat);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
}

/**
 * Returns demo homes within radiusKm of center, sorted closest-first.
 */
export function findNearbyHomes(homes, center, radiusKm = 25) {
  return homes
    .map((home) => ({
      ...home,
      distanceKm: getDistanceKm(center, { lat: home.lat, lng: home.lng }),
    }))
    .filter((home) => home.distanceKm <= radiusKm)
    .sort((a, b) => a.distanceKm - b.distanceKm);
}
