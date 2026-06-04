import { useState, useEffect } from 'react';
import { getSettings } from '../utils/settings';

// Top 20 languages for senior fullstack developers
const GITHUB_LANGUAGES = [
  'JavaScript',
  'TypeScript',
  'Python',
  'Java',
  'C#',
  'PHP',
  'Ruby',
  'Go',
  'Rust',
  'Swift',
  'Kotlin',
  'Dart',
  'HTML',
  'CSS',
  'SQL',
  'Shell',
  'Scala',
  'Elixir',
  'C++',
  'C'
].sort();

// US States
const US_STATES = [
  { name: 'Maine', code: 'ME' },
  { name: 'New Hampshire', code: 'NH' },
  { name: 'Massachusetts', code: 'MA' },
  { name: 'Rhode Island', code: 'RI' },
  { name: 'Connecticut', code: 'CT' },
  { name: 'New Jersey', code: 'NJ' },
  { name: 'Delaware', code: 'DE' },
  { name: 'New York', code: 'NY' },
  { name: 'Pennsylvania', code: 'PA' },
  { name: 'Vermont', code: 'VT' },
  { name: 'Maryland', code: 'MD' },
  { name: 'Virginia', code: 'VA' },
  { name: 'North Carolina', code: 'NC' },
  { name: 'South Carolina', code: 'SC' },
  { name: 'Georgia', code: 'GA' },
  { name: 'Florida', code: 'FL' },
  { name: 'West Virginia', code: 'WV' },
  { name: 'Ohio', code: 'OH' },
  { name: 'Kentucky', code: 'KY' },
  { name: 'Tennessee', code: 'TN' },
  { name: 'Indiana', code: 'IN' },
  { name: 'Michigan', code: 'MI' },
  { name: 'Alabama', code: 'AL' },
  { name: 'Mississippi', code: 'MS' },
  { name: 'Illinois', code: 'IL' },
  { name: 'Wisconsin', code: 'WI' },
  { name: 'Minnesota', code: 'MN' },
  { name: 'Iowa', code: 'IA' },
  { name: 'Missouri', code: 'MO' },
  { name: 'Arkansas', code: 'AR' },
  { name: 'Louisiana', code: 'LA' },
  { name: 'North Dakota', code: 'ND' },
  { name: 'South Dakota', code: 'SD' },
  { name: 'Nebraska', code: 'NE' },
  { name: 'Kansas', code: 'KS' },
  { name: 'Oklahoma', code: 'OK' },
  { name: 'Texas', code: 'TX' },
  { name: 'Montana', code: 'MT' },
  { name: 'Wyoming', code: 'WY' },
  { name: 'Colorado', code: 'CO' },
  { name: 'New Mexico', code: 'NM' },
  { name: 'Idaho', code: 'ID' },
  { name: 'Utah', code: 'UT' },
  { name: 'Arizona', code: 'AZ' },
  { name: 'Washington', code: 'WA' },
  { name: 'Oregon', code: 'OR' },
  { name: 'California', code: 'CA' },
  { name: 'Nevada', code: 'NV' },
  { name: 'Alaska', code: 'AK' },
  { name: 'Hawaii', code: 'HI' }
];

// Major US Cities (numbers shown for display only, not used in search)
const US_CITIES = [
  'New York',
  'Los Angeles',
  'Chicago',
  'Houston',
  'Phoenix',
  'San Antonio',
  'Philadelphia',
  'San Diego',
  'Dallas',
  'Fort Worth',
  'Jacksonville',
  'Columbus',
  'Charlotte',
  'Indianapolis',
  'San Francisco',
  'Seattle',
  'Denver',
  'Washington',
  'Nashville',
  'Oklahoma City',
  'Boston',
  'El Paso',
  'Detroit',
  'Las Vegas',
  'Memphis',
  'Portland',
  'Louisville',
  'Milwaukee',
  'Albuquerque',
  'Tucson',
  'Fresno',
  'Sacramento',
  'Mesa',
  'Kansas City',
  'Atlanta',
  'Colorado Springs',
  'Omaha',
  'Raleigh',
  'Long Beach',
  'Virginia Beach',
  'Miami',
  'Oakland',
  'Minneapolis',
  'Tulsa',
  'Wichita',
  'Arlington',
  'Bakersfield',
  'New Orleans',
  'Honolulu',
  'Anaheim',
  'Tampa',
  'Aurora',
  'Cleveland',
  'Anchorage',
  'Riverside',
  'Corpus Christi',
  'Lexington',
  'Stockton',
  'Henderson',
  'Greensboro',
  'St. Louis',
  'Plano',
  'Lincoln',
  'Orlando',
  'Irvine',
  'Newark',
  'Toledo',
  'St. Petersburg',
  'Lubbock',
  'Madison',
  'Chandler',
  'Durham',
  'Gilbert',
  'Reno',
  'Buffalo',
  'North Las Vegas',
  'Chula Vista',
  'Baton Rouge',
  'Norfolk',
  'Winston-Salem',
  'Chesapeake',
  'Scottsdale',
  'Fremont',
  'Garland',
  'Irving',
  'Hialeah',
  'Richmond',
  'Boise',
  'Spokane',
  'Tacoma',
  'San Bernardino',
  'Modesto',
  'Fontana',
  'Des Moines',
  'Fayetteville',
  'Moreno Valley',
  'Shreveport',
  'Montgomery',
  'Yonkers',
  'Akron'
];

const SearchBar = ({ onSearch, isLoading }) => {
  const [username, setUsername] = useState('');
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [language, setLanguage] = useState('');
  const [languageSearch, setLanguageSearch] = useState('');
  const [isLanguageDropdownOpen, setIsLanguageDropdownOpen] = useState(false);
  const [locationSearch, setLocationSearch] = useState('');
  const [isLocationDropdownOpen, setIsLocationDropdownOpen] = useState(false);
  const [city, setCity] = useState('');
  const [citySearch, setCitySearch] = useState('');
  const [isCityDropdownOpen, setIsCityDropdownOpen] = useState(false);
  const [useMultiPreset, setUseMultiPreset] = useState(false);

  // Load default values from settings
  useEffect(() => {
    const settings = getSettings();
    if (settings.defaultLocation) {
      setLocation(settings.defaultLocation);
    }
    if (settings.defaultLanguage) {
      setLanguage(settings.defaultLanguage);
      setLanguageSearch(settings.defaultLanguage);
    }
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Check if at least one field has a value
    const hasValue = (username && username.trim()) || 
                     (name && name.trim()) ||
                     (location && location.trim()) || 
                     (city && city.trim()) ||
                     (language && language.trim());
    
    if (!hasValue) {
      alert('Please enter at least one search parameter (username, name, location, city, or language)');
      return;
    }

    // For multi search, require a name (we search this name across the preset locations)
    if (useMultiPreset && !(name && name.trim())) {
      alert('For multi search, please enter a "Real Name" to search.');
      return;
    }
    
    // Send all fields, even if empty (backend will filter them)
    onSearch({ 
      username: username || '',
      name: name || '',
      location: location || '',
      city: city || '',
      language: language || '',
      // When enabled, tell backend to use the multi-location preset
      multi_preset: useMultiPreset ? 'us_hot_markets_10x7' : undefined
    });
  };

  const handleClear = () => {
    setUsername('');
    setName('');
    setLocation('');
    setLanguage('');
    setLanguageSearch('');
    setIsLanguageDropdownOpen(false);
    setLocationSearch('');
    setIsLocationDropdownOpen(false);
    setCity('');
    setCitySearch('');
    setIsCityDropdownOpen(false);
    setUseMultiPreset(false);
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      const languageDropdown = document.getElementById('language-dropdown');
      const languageInput = event.target.closest('.language-input-container');
      const locationDropdown = document.getElementById('location-dropdown');
      const locationInput = event.target.closest('.location-input-container');
      const cityDropdown = document.getElementById('city-dropdown');
      const cityInput = event.target.closest('.city-input-container');
      
      if (languageDropdown && !languageInput && !languageDropdown.contains(event.target)) {
        setIsLanguageDropdownOpen(false);
      }
      if (locationDropdown && !locationInput && !locationDropdown.contains(event.target)) {
        setIsLocationDropdownOpen(false);
      }
      if (cityDropdown && !cityInput && !cityDropdown.contains(event.target)) {
        setIsCityDropdownOpen(false);
      }
    };

    if (isLanguageDropdownOpen || isLocationDropdownOpen || isCityDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isLanguageDropdownOpen, isLocationDropdownOpen, isCityDropdownOpen]);

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-md p-4 sm:p-6 mb-6 sm:mb-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        {/* Username */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Username
          </label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="e.g., octocat"
            className="w-full px-3 sm:px-4 py-2.5 sm:py-2 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Name */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Real Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., John Doe"
            className="w-full px-3 sm:px-4 py-2.5 sm:py-2 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        {/* Location */}
        <div className="relative">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Location
          </label>
          <div className="relative location-input-container">
            <input
              type="text"
              value={locationSearch}
              onChange={(e) => {
                const searchValue = e.target.value;
                setLocationSearch(searchValue);
                setIsLocationDropdownOpen(true);
                // Auto-select if exact match
                const exactMatch = US_STATES.find(
                  state => state.name.toLowerCase() === searchValue.toLowerCase() || state.code.toLowerCase() === searchValue.toLowerCase()
                );
                if (exactMatch) {
                  // If user typed the code (2 chars), send the code; otherwise send the full name
                  if (searchValue.length === 2 && searchValue.toUpperCase() === exactMatch.code) {
                    setLocation(exactMatch.code);
                  } else {
                    setLocation(exactMatch.name);
                  }
                } else {
                  setLocation(searchValue);
                }
              }}
              onFocus={() => {
                setIsLocationDropdownOpen(true);
              }}
              onClick={() => {
                setIsLocationDropdownOpen(true);
              }}
              placeholder="Search or select state..."
              className="w-full px-3 sm:px-4 py-2.5 sm:py-2 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-10"
            />
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
            {/* Dropdown */}
            {isLocationDropdownOpen && (
              <div
                id="location-dropdown"
                className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-xl max-h-[500px] overflow-auto"
                onMouseDown={(e) => e.preventDefault()}
              >
                {US_STATES
                  .filter(state =>
                    !locationSearch || 
                    state.name.toLowerCase().includes(locationSearch.toLowerCase()) ||
                    state.code.toLowerCase().includes(locationSearch.toLowerCase())
                  )
                  .map((state, index) => (
                    <div
                      key={state.code}
                      onClick={() => {
                        // Send both state name and code separated by a pipe
                        // This allows backend to search for either one
                        setLocation(`${state.name}|${state.code}`);
                        setLocationSearch(`${state.name} (${state.code})`);
                        setIsLocationDropdownOpen(false);
                      }}
                      onMouseDown={(e) => e.preventDefault()}
                      className={`px-4 py-2 cursor-pointer hover:bg-blue-50 transition-colors text-sm ${
                        location === state.name || location === state.code ? 'bg-blue-100 font-semibold' : ''
                      }`}
                    >
                      {index + 1}. {state.name} ({state.code})
                    </div>
                  ))}
                {US_STATES.filter(state =>
                  !locationSearch || 
                  state.name.toLowerCase().includes(locationSearch.toLowerCase()) ||
                  state.code.toLowerCase().includes(locationSearch.toLowerCase())
                ).length === 0 && (
                  <div className="px-4 py-2 text-sm text-gray-500 text-center">
                    No states found
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* City */}
        <div className="relative">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            City
          </label>
          <div className="relative city-input-container">
            <input
              type="text"
              value={citySearch}
              onChange={(e) => {
                const searchValue = e.target.value;
                setCitySearch(searchValue);
                setIsCityDropdownOpen(true);
                // Auto-select if exact match
                const exactMatch = US_CITIES.find(
                  c => c.toLowerCase() === searchValue.toLowerCase()
                );
                if (exactMatch) {
                  setCity(exactMatch);
                } else {
                  setCity(searchValue);
                }
              }}
              onFocus={() => {
                setIsCityDropdownOpen(true);
              }}
              onClick={() => {
                setIsCityDropdownOpen(true);
              }}
              placeholder="Search or select city..."
              className="w-full px-3 sm:px-4 py-2.5 sm:py-2 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-10"
            />
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
            {/* Dropdown */}
            {isCityDropdownOpen && (
              <div
                id="city-dropdown"
                className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-xl max-h-[500px] overflow-auto"
                onMouseDown={(e) => e.preventDefault()}
              >
                {US_CITIES
                  .map((c, idx) => ({ city: c, num: idx + 1 }))
                  .filter(({ city }) =>
                    !citySearch || city.toLowerCase().includes(citySearch.toLowerCase())
                  )
                  .map(({ city: cityName, num }) => (
                    <div
                      key={cityName}
                      onClick={() => {
                        setCity(cityName);
                        setCitySearch(cityName);
                        setIsCityDropdownOpen(false);
                      }}
                      onMouseDown={(e) => e.preventDefault()}
                      className={`px-4 py-2 cursor-pointer hover:bg-blue-50 transition-colors text-sm ${
                        city === cityName ? 'bg-blue-100 font-semibold' : ''
                      }`}
                    >
                      {num}. {cityName}
                    </div>
                  ))}
                {US_CITIES.filter(c =>
                  !citySearch || c.toLowerCase().includes(citySearch.toLowerCase())
                ).length === 0 && (
                  <div className="px-4 py-2 text-sm text-gray-500 text-center">
                    No cities found
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Language */}
        <div className="relative">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Language
          </label>
          <div className="relative language-input-container">
            <input
              type="text"
              value={languageSearch}
              onChange={(e) => {
                const searchValue = e.target.value;
                setLanguageSearch(searchValue);
                setIsLanguageDropdownOpen(true);
                // Auto-select if exact match
                const exactMatch = GITHUB_LANGUAGES.find(
                  lang => lang.toLowerCase() === searchValue.toLowerCase()
                );
                if (exactMatch) {
                  setLanguage(exactMatch);
                } else {
                  setLanguage(searchValue);
                }
              }}
              onFocus={() => {
                setIsLanguageDropdownOpen(true);
              }}
              onClick={() => {
                setIsLanguageDropdownOpen(true);
              }}
              placeholder="Search or select language..."
              className="w-full px-3 sm:px-4 py-2.5 sm:py-2 text-base border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-10"
            />
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
              <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
            {/* Dropdown */}
            {isLanguageDropdownOpen && (
              <div
                id="language-dropdown"
                className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-xl max-h-[500px] overflow-auto"
                onMouseDown={(e) => e.preventDefault()}
              >
                {GITHUB_LANGUAGES
                  .filter(lang =>
                    !languageSearch || lang.toLowerCase().includes(languageSearch.toLowerCase())
                  )
                  .map((lang) => (
                    <div
                      key={lang}
                      onClick={() => {
                        setLanguage(lang);
                        setLanguageSearch(lang);
                        setIsLanguageDropdownOpen(false);
                      }}
                      className={`px-4 py-2 cursor-pointer hover:bg-blue-50 transition-colors text-sm ${
                        language === lang ? 'bg-blue-100 font-semibold' : ''
                      }`}
                    >
                      {lang}
                    </div>
                  ))}
                {GITHUB_LANGUAGES.filter(lang =>
                  !languageSearch || lang.toLowerCase().includes(languageSearch.toLowerCase())
                ).length === 0 && (
                  <div className="px-4 py-2 text-sm text-gray-500 text-center">
                    No languages found
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Multi-search preset toggle */}
      <div className="mt-4 mb-2">
        <label className="inline-flex items-center text-sm text-gray-700 cursor-pointer select-none">
          <input
            type="checkbox"
            className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            checked={useMultiPreset}
            onChange={(e) => setUseMultiPreset(e.target.checked)}
          />
          <span className="ml-2">
            Multi search: 10 states / 70 locations (use with <span className="font-semibold">Real Name</span>)
          </span>
        </label>
      </div>

      {/* Buttons */}
      <div className="flex flex-col sm:flex-row justify-end gap-2 sm:gap-3 mt-4 sm:mt-4">
        <button
          type="button"
          onClick={handleClear}
          className="w-full sm:w-auto px-6 py-3 sm:py-2 text-base sm:text-sm text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-colors touch-manipulation"
        >
          Clear
        </button>
        <button
          type="submit"
          disabled={isLoading}
          className="w-full sm:w-auto px-6 py-3 sm:py-2 text-base sm:text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed touch-manipulation"
        >
          {isLoading ? 'Searching...' : 'Search'}
        </button>
      </div>
    </form>
  );
};

export default SearchBar;

