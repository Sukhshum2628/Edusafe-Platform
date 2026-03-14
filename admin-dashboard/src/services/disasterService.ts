import axios from 'axios';

// --- Types ---
export type DisasterType = 'earthquake' | 'wildfire' | 'weather' | 'other';

export interface DisasterEvent {
  id: string;
  title: string;
  type: DisasterType;
  severity: string | number; // Magnitude for EQ, or 'High'/'Medium' etc.
  location: {
    lat: number;
    lng: number;
  };
  timestamp: string; // ISO date
  source: 'USGS' | 'NASA' | 'ReliefWeb' | 'OpenWeather';
  url?: string;
}

// --- API Configurations ---
// Create a separate client for external APIs to avoid sending Auth headers
const publicClient = axios.create();
delete publicClient.defaults.headers.common['Authorization'];

// --- Fetch Functions ---

// 1. USGS Earthquake API (MOCKED due to network blocks)
async function fetchUSGSEarthquakes(): Promise<DisasterEvent[]> {
  // Simulate delay
  await new Promise(r => setTimeout(r, 600));
  
  return [
    {
      id: 'usgs-mock-1',
      title: 'M 4.5 - 12km SSW of Ica, Peru',
      type: 'earthquake',
      severity: '4.5 Mag',
      location: { lat: -14.15, lng: -75.75 },
      timestamp: new Date().toISOString(),
      source: 'USGS',
      url: 'https://earthquake.usgs.gov/'
    },
    {
      id: 'usgs-mock-2',
      title: 'M 6.1 - Southern Sumatra, Indonesia',
      type: 'earthquake',
      severity: '6.1 Mag',
      location: { lat: -4.5, lng: 103.5 },
      timestamp: new Date().toISOString(),
      source: 'USGS',
      url: 'https://earthquake.usgs.gov/'
    },
     {
      id: 'usgs-mock-3',
      title: 'M 3.2 - Central California',
      type: 'earthquake',
      severity: '3.2 Mag',
      location: { lat: 36.5, lng: -121.0 },
      timestamp: new Date().toISOString(),
      source: 'USGS',
      url: 'https://earthquake.usgs.gov/'
    }
  ];
}

// 2. NASA EONET (MOCKED due to network blocks)
async function fetchNASAEonet(): Promise<DisasterEvent[]> {
  await new Promise(r => setTimeout(r, 700));
  
  return [
    {
      id: 'nasa-mock-1',
      title: 'Wildfire - California, USA',
      type: 'wildfire',
      severity: 'Active',
      location: { lat: 39.5, lng: -121.5 },
      timestamp: new Date().toISOString(),
      source: 'NASA',
      url: 'https://eonet.gsfc.nasa.gov/'
    },
     {
      id: 'nasa-mock-2',
      title: 'Tropical Cyclone - Indian Ocean',
      type: 'weather',
      severity: 'Storm',
      location: { lat: -15.0, lng: 75.0 },
      timestamp: new Date().toISOString(),
      source: 'NASA',
      url: 'https://eonet.gsfc.nasa.gov/'
    },
    {
      id: 'nasa-mock-3',
      title: 'Volcano Eruption - Iceland',
      type: 'other',
      severity: 'Eruption',
      location: { lat: 64.1, lng: -19.0 },
      timestamp: new Date().toISOString(),
      source: 'NASA',
      url: 'https://eonet.gsfc.nasa.gov/'
    }
  ];
}

// 3. ReliefWeb API
async function fetchReliefWeb(): Promise<DisasterEvent[]> {
  try {
    const response = await publicClient.get('https://api.reliefweb.int/v1/disasters', {
      params: {
        appname: 'edusafe',
        profile: 'list',
        preset: 'latest',
        limit: 10,
        fields: {
          include: ['name', 'primary_country', 'date', 'type', 'url']
        }
      }
    });

    return response.data.data.map((item: any) => {
      const lat = item.primary_country?.location?.lat || 0; 
      const lng = item.primary_country?.location?.lon || 0;
      
      return {
        id: item.id,
        title: item.fields.name,
        type: 'other', // ReliefWeb covers floods, epidemics, etc.
        severity: 'Unknown',
        location: { lat, lng },
        timestamp: item.fields.date.created,
        source: 'ReliefWeb',
        url: item.fields.url
      };
    }).filter((d: DisasterEvent) => d.location.lat !== 0 && d.location.lng !== 0);

  } catch (error) {
    console.warn('ReliefWeb fetch failed, using fallback data:', error);
    // Fallback Mock Data for Demo Stability
    return [
      {
        id: 'rw-mock-1',
        title: 'Floods in South Sudan',
        type: 'other',
        severity: 'Severe',
        location: { lat: 7.8627, lng: 29.6949 },
        timestamp: new Date().toISOString(),
        source: 'ReliefWeb',
        url: 'https://reliefweb.int'
      },
      {
        id: 'rw-mock-2',
        title: 'Earthquake Response in Turkey',
        type: 'other',
        severity: 'Ongoing',
        location: { lat: 37.0000, lng: 35.3213 },
        timestamp: new Date().toISOString(),
        source: 'ReliefWeb',
        url: 'https://reliefweb.int'
      }
    ];
  }
}

// 4. OpenWeather API (MOCKED)
// Since we lack a valid key, we will simulate 2-3 weather alerts to demonstrate the UI.
async function fetchOpenWeatherAlerts(): Promise<DisasterEvent[]> {
  // Simulate network delay
  await new Promise(r => setTimeout(r, 500));

  return [
    {
      id: 'ow-mock-1',
      title: 'Thunderstorm in Mumbai',
      type: 'weather',
      severity: 'Severe',
      location: { lat: 19.0760, lng: 72.8777 },
      timestamp: new Date().toISOString(),
      source: 'OpenWeather',
      url: 'https://openweathermap.org/'
    },
    {
      id: 'ow-mock-2',
      title: 'Heavy Rain in Tokyo',
      type: 'weather',
      severity: 'Moderate',
      location: { lat: 35.6762, lng: 139.6503 },
      timestamp: new Date().toISOString(),
      source: 'OpenWeather',
      url: 'https://openweathermap.org/'
    }
  ];
}

// --- Main Aggregator ---
export async function fetchAllDisasters(): Promise<DisasterEvent[]> {
  const [usgs, nasa, relief, weather] = await Promise.all([
    fetchUSGSEarthquakes(),
    fetchNASAEonet(),
    fetchReliefWeb(),
    fetchOpenWeatherAlerts()
  ]);

  return [...usgs, ...nasa, ...relief, ...weather];
}
