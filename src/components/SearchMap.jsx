import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { searchPlacesWorldwide } from '../utils/placeSearch.js';

export default function SearchMap({
  defaultCenter,
  searchCenter,
  searchedLabel,
  nearbyHomes,
  selectedHomeId,
  onSelectHome,
  onLocationSelect,
  onResetSearch,
}) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const layerGroupRef = useRef(null);
  const onSelectHomeRef = useRef(onSelectHome);
  onSelectHomeRef.current = onSelectHome;

  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState('');

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [defaultCenter.lat, defaultCenter.lng],
      zoom: 11,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;
    layerGroupRef.current = layerGroup;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      layerGroupRef.current = null;
    };
  }, [defaultCenter.lat, defaultCenter.lng]);

  // Update map center and markers when searchCenter, searchedLabel, or nearbyHomes change
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layerGroup = layerGroupRef.current;
    if (!map || !layerGroup) return;

    layerGroup.clearLayers();

    if (searchedLabel) {
      map.setView([searchCenter.lat, searchCenter.lng], 12);
      L.circleMarker([searchCenter.lat, searchCenter.lng], {
        radius: 9,
        color: '#2B2B2B',
        weight: 2,
        fillColor: '#2B2B2B',
        fillOpacity: 0.9,
      })
        .bindTooltip(`Searched: ${searchedLabel}`, { direction: 'top' })
        .addTo(layerGroup);
    } else {
      map.setView([defaultCenter.lat, defaultCenter.lng], 11);
    }

    nearbyHomes.forEach((home) => {
      const isSelected = home.id === selectedHomeId;
      const marker = L.circleMarker([home.lat, home.lng], {
        radius: isSelected ? 10 : 8,
        color: '#2B2B2B',
        weight: isSelected ? 2.5 : 1.5,
        fillColor: isSelected ? '#6F8F72' : '#FFFFFF',
        fillOpacity: 1,
      });

      marker.bindTooltip(
        `${home.name} · ₹${home.rentMonthly.toLocaleString('en-IN')}/mo`,
        { direction: 'top' }
      );
      marker.on('click', () => onSelectHomeRef.current(home.id));
      marker.addTo(layerGroup);
    });
  }, [
    defaultCenter.lat,
    defaultCenter.lng,
    searchCenter.lat,
    searchCenter.lng,
    searchedLabel,
    nearbyHomes,
    selectedHomeId,
  ]);

  // Fetch worldwide autocomplete suggestions with debounce
  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      setIsDropdownOpen(false);
      setSearchError('');
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsSearching(true);
      setSearchError('');
      try {
        const results = await searchPlacesWorldwide(
          trimmed,
          controller.signal
        );
        setSuggestions(results);
        setIsDropdownOpen(results.length > 0);
        setActiveIndex(-1);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setSearchError('Could not fetch suggestions right now.');
          setSuggestions([]);
        }
      } finally {
        setIsSearching(false);
      }
    }, 280);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  function choosePlace(place) {
    setQuery(place.label);
    setSuggestions([]);
    setIsDropdownOpen(false);
    setActiveIndex(-1);
    onLocationSelect({ lat: place.lat, lng: place.lng }, place.label);
  }

  async function handleFormSubmit(event) {
    event.preventDefault();
    if (activeIndex >= 0 && suggestions[activeIndex]) {
      choosePlace(suggestions[activeIndex]);
      return;
    }
    if (suggestions.length > 0) {
      choosePlace(suggestions[0]);
      return;
    }

    const trimmed = query.trim();
    if (trimmed.length < 2) return;

    setIsSearching(true);
    setSearchError('');
    try {
      const results = await searchPlacesWorldwide(trimmed);
      if (results.length > 0) {
        choosePlace(results[0]);
      } else {
        setSearchError('No matching place found. Try another city or area.');
      }
    } catch {
      setSearchError('Location search failed. Please try again.');
    } finally {
      setIsSearching(false);
    }
  }

  function handleKeyDown(event) {
    if (!isDropdownOpen || suggestions.length === 0) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % suggestions.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) =>
        prev <= 0 ? suggestions.length - 1 : prev - 1
      );
    } else if (event.key === 'Escape') {
      setIsDropdownOpen(false);
      setActiveIndex(-1);
    }
  }

  function handleReset() {
    setQuery('');
    setSuggestions([]);
    setIsDropdownOpen(false);
    setSearchError('');
    onResetSearch();
  }

  return (
    <section className="card map-section" aria-label="Location search and map">
      <form className="map-toolbar" onSubmit={handleFormSubmit}>
        <div className="search-field-group">
          <label className="field-label" htmlFor="place-search-input">
            Search any location (worldwide)
          </label>
          <div className="autocomplete-wrap">
            <input
              id="place-search-input"
              type="text"
              className="text-input"
              placeholder="e.g., East Delhi, Mumbai, London, Tokyo..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              onFocus={() => {
                if (suggestions.length > 0) setIsDropdownOpen(true);
              }}
              role="combobox"
              aria-expanded={isDropdownOpen}
              aria-controls="place-suggestions-list"
              aria-autocomplete="list"
              autoComplete="off"
            />
            {isDropdownOpen && suggestions.length > 0 && (
              <ul
                id="place-suggestions-list"
                className="suggestions-list"
                role="listbox"
              >
                {suggestions.map((place, index) => (
                  <li key={place.id} role="option" aria-selected={index === activeIndex}>
                    <button
                      type="button"
                      className={`suggestion-item ${
                        index === activeIndex ? 'is-active' : ''
                      }`}
                      onClick={() => choosePlace(place)}
                    >
                      {place.label}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <button type="submit" className="btn btn-primary" disabled={isSearching}>
          {isSearching ? 'Searching...' : 'Search'}
        </button>

        {searchedLabel && (
          <button type="button" className="btn" onClick={handleReset}>
            Reset to Delhi
          </button>
        )}
      </form>

      {searchError && (
        <p className="muted-text search-error" role="status">
          {searchError}
        </p>
      )}

      <p className="muted-text search-status">
        {searchedLabel ? (
          <>
            Showing demo homes near <strong>{searchedLabel}</strong> (within
            25 km)
          </>
        ) : (
          <>
            Centered on <strong>{defaultCenter.name}</strong> · Showing all{' '}
            {nearbyHomes.length} demo homes (click a circle on the map to
            select)
          </>
        )}
      </p>

      <div
        ref={mapContainerRef}
        className="map-canvas"
        role="region"
        aria-label="OpenStreetMap of rental homes"
      />
    </section>
  );
}
