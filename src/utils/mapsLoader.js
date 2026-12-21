let loadPromise = null;

/**
 * Loads Google Maps JavaScript API and Places API (New) using the key in .env.
 */
export function loadGoogleMaps() {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim();

  if (!apiKey || apiKey === 'your_google_maps_api_key_here') {
    return Promise.reject(
      new Error(
        'Missing VITE_GOOGLE_MAPS_API_KEY in .env. Add your key to enable the live map and place search.'
      )
    );
  }

  if (window.google?.maps?.importLibrary) {
    return Promise.all([
      window.google.maps.importLibrary('maps'),
      window.google.maps.importLibrary('places'),
    ]).then(([maps, places]) => ({ maps, places }));
  }

  if (loadPromise) {
    return loadPromise;
  }

  loadPromise = new Promise((resolve, reject) => {
    const callbackName = '__rentLensInitMaps';
    window[callbackName] = () => {
      delete window[callbackName];
      Promise.all([
        window.google.maps.importLibrary('maps'),
        window.google.maps.importLibrary('places'),
      ])
        .then(([maps, places]) => resolve({ maps, places }))
        .catch((err) => {
          loadPromise = null;
          reject(err);
        });
    };

    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(
      apiKey
    )}&v=weekly&libraries=places&callback=${callbackName}`;
    script.async = true;
    script.defer = true;
    script.onerror = () => {
      delete window[callbackName];
      loadPromise = null;
      reject(
        new Error(
          'Could not load Google Maps. Check your API key and enabled APIs (Maps JavaScript API & Places API (New)).'
        )
      );
    };

    document.head.appendChild(script);
  });

  return loadPromise;
}
