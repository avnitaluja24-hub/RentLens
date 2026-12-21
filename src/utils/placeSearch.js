function formatPhotonLabel(props) {
  const parts = [
    props.name,
    props.city || props.town || props.village,
    props.state,
    props.country,
  ].filter(Boolean);

  // Remove adjacent duplicates (e.g., Delhi, Delhi, India)
  return parts.filter((part, i) => part !== parts[i - 1]).join(', ');
}

/**
 * Searches any location worldwide using OpenStreetMap's free Photon API,
 * falling back to Nominatim if needed. No API key required.
 */
export async function searchPlacesWorldwide(query, signal) {
  const trimmed = query.trim();
  if (trimmed.length < 2) return [];

  try {
    const photonUrl = `https://photon.komoot.io/api/?q=${encodeURIComponent(
      trimmed
    )}&limit=5`;
    const res = await fetch(photonUrl, { signal });
    if (res.ok) {
      const data = await res.json();
      const features = Array.isArray(data.features) ? data.features : [];
      if (features.length > 0) {
        return features.map((feature, index) => {
          const [lng, lat] = feature.geometry.coordinates;
          return {
            id: `${lat}-${lng}-${index}`,
            label:
              formatPhotonLabel(feature.properties || {}) ||
              trimmed,
            lat,
            lng,
          };
        });
      }
    }
  } catch (err) {
    if (err.name === 'AbortError') throw err;
  }

  // Fallback to Nominatim if Photon returns nothing or is unreachable
  const nominatimUrl = `https://nominatim.openstreetmap.org/search?format=json&limit=5&q=${encodeURIComponent(
    trimmed
  )}`;
  const res = await fetch(nominatimUrl, { signal });
  if (!res.ok) {
    throw new Error('Could not reach location search service.');
  }
  const items = await res.json();
  return items.map((item) => ({
    id: String(item.place_id),
    label: item.display_name,
    lat: Number(item.lat),
    lng: Number(item.lon),
  }));
}
