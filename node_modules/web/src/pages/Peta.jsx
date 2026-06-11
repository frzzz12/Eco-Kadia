import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import DashboardLayout from '../components/DashboardLayout';
import api from '../lib/api';

// Fix for default marker icon in Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom Icons
const createCustomIcon = (iconName, color, bgColor) => {
  return new L.DivIcon({
    html: `
      <div class="group cursor-pointer relative flex items-center justify-center w-[40px] h-[40px]">
        <div style="background-color: ${bgColor}; color: ${color}; width: 100%; height: 100%; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 2px solid white; box-shadow: 0 4px 10px rgba(0,0,0,0.2); transition: transform 0.2s;" class="group-hover:scale-110 relative z-10">
          <span class="material-symbols-outlined" style="font-size: 20px; font-variation-settings: 'FILL' 1;">${iconName}</span>
        </div>
        <div style="background-color: ${bgColor}; position: absolute; top: 0; left: 0; width: 100%; height: 100%; border-radius: 50%; opacity: 0.3; animation: ping 2s cubic-bezier(0, 0, 0.2, 1) infinite; z-index: 0;"></div>
      </div>
    `,
    className: 'custom-map-icon bg-transparent border-0',
    iconSize: [40, 40],
    iconAnchor: [20, 20],
    popupAnchor: [0, -20]
  });
};

const smartBinIcon = createCustomIcon('recycling', 'white', '#006b2c');
const bankSampahIcon = createCustomIcon('storefront', 'white', '#3b82f6');
const tpsIcon = createCustomIcon('domain', 'white', '#fea619');

// Map Controller to handle flyTo
const MapController = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.flyTo(center, 16, { duration: 1.5 });
    }
  }, [center, map]);
  return null;
};

const DEFAULT_CENTER = [-3.9785, 122.5204];

const Peta = () => {
  const [locations, setLocations] = useState([]);
  const [activeFilter, setActiveFilter] = useState('semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [mapCenter, setMapCenter] = useState(DEFAULT_CENTER);
  const [isListOpen, setIsListOpen] = useState(false);

  useEffect(() => {
    api.get('/locations')
      .then(res => {
        const mapped = res.data.map(loc => ({
          ...loc,
          lat: parseFloat(loc.latitude),
          lng: parseFloat(loc.longitude),
          distance: '2km', // Mock distance since we don't have user geo right now
          status: loc.operatingHours || 'Buka',
          icon: loc.type === 'smart_bin' ? smartBinIcon : loc.type === 'bank_sampah' ? bankSampahIcon : tpsIcon
        }));
        setLocations(mapped);
      })
      .catch(err => console.error("Gagal load lokasi:", err));
  }, []);

  const filteredLocations = locations.filter(loc => {
    const matchesFilter = activeFilter === 'semua' || loc.type === activeFilter;
    const matchesSearch = loc.name.toLowerCase().includes(searchQuery.toLowerCase()) || loc.address.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const handleNavigate = (loc) => {
    setMapCenter([loc.lat, loc.lng]);
  };

  return (
    <DashboardLayout activePage="peta">
      <main className="h-screen w-full relative overflow-hidden flex bg-surface-container-low">
        
        {/* Floating Side Panel */}
        <aside className={`absolute z-[400] top-4 md:top-8 left-4 md:left-8 w-[calc(100%-32px)] md:w-[380px] bg-surface/95 backdrop-blur-xl rounded-2xl shadow-[0_4px_20px_-2px_rgba(22,163,74,0.15)] border border-white/40 flex flex-col pointer-events-auto transition-all duration-300 ${isListOpen ? 'bottom-24 lg:bottom-8' : 'h-auto lg:bottom-8'}`}>
          {/* Search & Filters */}
          <div className={`p-4 md:p-6 bg-surface-lowest/50 rounded-t-2xl ${isListOpen ? 'border-b border-outline-variant/20' : 'rounded-b-2xl'}`}>
            <div className="relative mb-5 group">
              <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant group-focus-within:text-primary transition-colors text-[22px] pointer-events-none">search</span>
              <input 
                className="w-full bg-white border-2 border-outline-variant/40 hover:border-primary/50 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 text-on-surface rounded-2xl py-3.5 pl-12 pr-4 text-[15px] font-bold transition-all shadow-[0_4px_15px_rgba(0,0,0,0.05)] placeholder:text-on-surface-variant/60" 
                placeholder="Cari lokasi terdekat..." 
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            {/* Filter Chips */}
            <div className="flex gap-2 overflow-x-auto pb-2" style={{ scrollbarWidth: 'none' }}>
              <button 
                onClick={() => setActiveFilter('semua')}
                className={`whitespace-nowrap px-4 py-2 rounded-full font-label-md text-[14px] font-bold shadow-sm transition-transform active:scale-95 ${activeFilter === 'semua' ? 'bg-primary text-on-primary' : 'bg-surface-container border border-outline-variant/30 text-on-surface-variant hover:bg-surface-container-high'}`}
              >
                Semua
              </button>
              <button 
                onClick={() => setActiveFilter('smart_bin')}
                className={`whitespace-nowrap px-4 py-2 rounded-full font-label-md text-[14px] font-bold shadow-sm transition-transform active:scale-95 flex items-center gap-1.5 ${activeFilter === 'smart_bin' ? 'bg-primary text-on-primary' : 'bg-surface-container border border-outline-variant/30 text-on-surface-variant hover:bg-surface-container-high'}`}
              >
                <span className={`w-2 h-2 rounded-full inline-block ${activeFilter === 'smart_bin' ? 'bg-white' : 'bg-primary'}`}></span>
                Smart Bin
              </button>
              <button 
                onClick={() => setActiveFilter('bank_sampah')}
                className={`whitespace-nowrap px-4 py-2 rounded-full font-label-md text-[14px] font-bold shadow-sm transition-transform active:scale-95 flex items-center gap-1.5 ${activeFilter === 'bank_sampah' ? 'bg-primary text-on-primary' : 'bg-surface-container border border-outline-variant/30 text-on-surface-variant hover:bg-surface-container-high'}`}
              >
                <span className={`w-2 h-2 rounded-full inline-block ${activeFilter === 'bank_sampah' ? 'bg-white' : 'bg-blue-500'}`}></span>
                Bank Sampah
              </button>
            </div>
            
            {/* Mobile Toggle Button */}
            <button 
              onClick={() => setIsListOpen(!isListOpen)}
              className="lg:hidden w-full mt-3 py-2 flex items-center justify-center bg-surface-container hover:bg-surface-container-high text-primary font-bold rounded-xl transition-colors"
            >
              {isListOpen ? 'Sembunyikan Daftar Lokasi' : 'Lihat Daftar Lokasi'}
              <span className="material-symbols-outlined ml-1">{isListOpen ? 'expand_less' : 'expand_more'}</span>
            </button>
          </div>

          {/* Location List */}
          <div className={`flex-1 overflow-y-auto p-4 space-y-4 ${isListOpen ? 'block' : 'hidden lg:block'}`} style={{ scrollbarWidth: 'none' }}>
            <AnimatePresence>
              {filteredLocations.map((loc) => (
                <motion.div 
                  key={loc.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-surface-container-lowest rounded-xl p-4 shadow-sm border border-outline-variant/10 hover:shadow-md transition-shadow group relative overflow-hidden"
                >
                  <div className={`absolute left-0 top-0 bottom-0 w-1 ${loc.type === 'smart_bin' ? 'bg-primary' : loc.type === 'bank_sampah' ? 'bg-blue-500' : 'bg-secondary-container'}`}></div>
                  
                  <div className="flex justify-between items-start mb-3 pl-2">
                    <div>
                      <h3 className="font-headline-sm text-[16px] font-bold text-on-surface leading-tight">{loc.name}</h3>
                      <p className="font-body-md text-sm text-on-surface-variant mt-0.5">{loc.address}</p>
                    </div>
                    <div className={`${loc.type === 'smart_bin' ? 'bg-primary/10 text-primary' : loc.type === 'bank_sampah' ? 'bg-surface-container-high text-on-surface-variant' : 'bg-surface-container-high text-on-surface-variant'} px-2 py-1 rounded-md flex items-center gap-1 shrink-0 ml-2`}>
                      <span className="material-symbols-outlined text-[16px]">near_me</span>
                      <span className="font-label-sm text-[12px]">{loc.distance}</span>
                    </div>
                  </div>

                  <div className="mb-4 pl-2">
                    {loc.type === 'bank_sampah' ? (
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-outlined text-green-600 text-[20px]">check_circle</span>
                        <span className="font-body-md text-sm text-on-surface-variant">{loc.status}</span>
                      </div>
                    ) : (
                      <>
                        <div className="flex justify-between items-end mb-1">
                          <span className="font-label-sm text-[11px] text-on-surface-variant uppercase tracking-wider">Kapasitas</span>
                          <span className={`font-label-md text-[14px] font-bold ${loc.capacity > 80 ? 'text-error' : 'text-primary'}`}>{loc.capacity}%</span>
                        </div>
                        <div className="w-full h-2 bg-surface-container rounded-full overflow-hidden">
                          <div className={`h-full rounded-full transition-all duration-1000 ${loc.capacity > 80 ? 'bg-error' : loc.type === 'smart_bin' ? 'bg-primary' : 'bg-secondary-container'}`} style={{ width: `${loc.capacity}%` }}></div>
                        </div>
                      </>
                    )}
                  </div>

                  <a 
                    href={`https://www.google.com/maps/dir/?api=1&destination=${loc.lat},${loc.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      setIsListOpen(false); // Close list on mobile after selecting
                    }}
                    className="w-full bg-surface-container border border-outline-variant/30 text-on-surface font-bold hover:bg-surface-container-high py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2"
                  >
                    <span className="material-symbols-outlined text-[18px]">directions</span>
                    Navigasi
                  </a>
                </motion.div>
              ))}
            </AnimatePresence>
            {filteredLocations.length === 0 && (
              <div className="text-center py-8 text-on-surface-variant font-bold">
                Tidak ada lokasi yang cocok.
              </div>
            )}
          </div>
        </aside>

        {/* Map Container */}
        <div className="absolute inset-0 z-0">
          <MapContainer 
            center={DEFAULT_CENTER} 
            zoom={14} 
            zoomControl={false}
            style={{ width: '100%', height: '100%', zIndex: 0 }}
          >
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <MapController center={mapCenter} />
            
            {/* User Location Marker (Simulated) */}
            <Marker position={[-3.9850, 122.5204]} icon={
              new L.DivIcon({
                html: `<div class="relative flex items-center justify-center w-[24px] h-[24px]"><div class="w-6 h-6 bg-blue-600 border-4 border-white rounded-full shadow-md relative z-10"></div><div class="absolute inset-0 bg-blue-400 rounded-full animate-ping opacity-50 z-0 scale-150"></div></div>`,
                className: 'user-location-marker bg-transparent border-0',
                iconSize: [24, 24],
                iconAnchor: [12, 12]
              })
            }>
              <Popup>Lokasi Anda Saat Ini</Popup>
            </Marker>

            {locations.map((loc) => (
              <Marker key={loc.id} position={[loc.lat, loc.lng]} icon={loc.icon}>
                <Popup>
                  <div className="text-center p-1 min-w-[150px]">
                    <h3 className={`font-bold mb-1 text-base ${loc.type === 'smart_bin' ? 'text-primary' : loc.type === 'bank_sampah' ? 'text-blue-500' : 'text-secondary-container'}`}>{loc.name}</h3>
                    <p className="text-sm text-gray-600 mb-2">{loc.address}</p>
                    <a 
                      href={`https://www.google.com/maps/dir/?api=1&destination=${loc.lat},${loc.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-block text-white text-xs px-4 py-2 rounded-full transition-colors font-bold ${loc.type === 'smart_bin' ? 'bg-primary hover:bg-[#004d22]' : loc.type === 'bank_sampah' ? 'bg-blue-500 hover:bg-blue-600' : 'bg-secondary-container hover:bg-secondary'}`}
                    >
                      Buka Google Maps
                    </a>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      </main>
    </DashboardLayout>
  );
};

export default Peta;
