import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import AdminLayout from '../../components/AdminLayout';
import api from '../../lib/api';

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
        <div style="background-color: ${bgColor}; color: ${color}; width: 100%; height: 100%; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 2px solid white; box-shadow: 0 4px 10px rgba(0,0,0,0.2); transition: transform 0.2s;" class="relative z-10">
          <span class="material-symbols-outlined" style="font-size: 20px; font-variation-settings: 'FILL' 1;">${iconName}</span>
        </div>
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
const newMarkerIcon = createCustomIcon('add_location', 'white', '#ef4444');

const MapEvents = ({ onMapClick }) => {
  useMapEvents({
    click(e) {
      onMapClick(e.latlng);
    },
  });
  return null;
};

const DEFAULT_CENTER = [-3.9785, 122.5204];

const AdminLocations = () => {
  const [locations, setLocations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Form State
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    type: 'bank_sampah',
    address: '',
    latitude: '',
    longitude: '',
    operatingHours: 'Buka',
    capacity: 0,
    isActive: true
  });

  const [pickingLocation, setPickingLocation] = useState(false);
  const [pickedLatLng, setPickedLatLng] = useState(null);
  const [activeFilter, setActiveFilter] = useState('semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [isListOpen, setIsListOpen] = useState(true);
  const [toastMessage, setToastMessage] = useState(null);

  const showToast = (message, type = 'success') => {
    setToastMessage({ message, type });
    setTimeout(() => setToastMessage(null), 3000);
  };

  const fetchLocations = async () => {
    try {
      const res = await api.get('/admin/locations');
      const mapped = res.data.map(loc => ({
        ...loc,
        lat: parseFloat(loc.latitude),
        lng: parseFloat(loc.longitude),
        icon: loc.type === 'smart_bin' ? smartBinIcon : loc.type === 'bank_sampah' ? bankSampahIcon : tpsIcon
      }));
      setLocations(mapped);
    } catch (error) {
      console.error('Failed to fetch locations:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLocations();
  }, []);

  const handleOpenModal = (loc = null) => {
    if (loc) {
      setEditingId(loc.id);
      setFormData({
        name: loc.name,
        type: loc.type,
        address: loc.address,
        latitude: loc.latitude,
        longitude: loc.longitude,
        operatingHours: loc.operatingHours || '',
        capacity: loc.capacity || 0,
        isActive: loc.isActive
      });
      setPickedLatLng({ lat: loc.lat, lng: loc.lng });
    } else {
      setEditingId(null);
      setFormData({
        name: '',
        type: 'bank_sampah',
        address: '',
        latitude: '',
        longitude: '',
        operatingHours: '08:00 - 17:00',
        capacity: 0,
        isActive: true
      });
      setPickedLatLng(null);
    }
    setIsModalOpen(true);
    setPickingLocation(false);
  };

  const handleMapClick = (latlng) => {
    if (pickingLocation) {
      setPickedLatLng(latlng);
      setFormData(prev => ({
        ...prev,
        latitude: latlng.lat.toFixed(7),
        longitude: latlng.lng.toFixed(7)
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.latitude || !formData.longitude) {
      showToast("Pilih koordinat lokasi di peta terlebih dahulu!", "error");
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingId) {
        await api.put(`/admin/locations/${editingId}`, formData);
        showToast("Perubahan lokasi berhasil disimpan!");
      } else {
        await api.post('/admin/locations', formData);
        showToast("Lokasi baru berhasil ditambahkan!");
      }
      await fetchLocations();
      setIsModalOpen(false);
    } catch (error) {
      console.error('Failed to save location:', error);
      showToast("Gagal menyimpan lokasi", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (confirm('Apakah Anda yakin ingin menghapus lokasi ini?')) {
      try {
        await api.delete(`/admin/locations/${id}`);
        await fetchLocations();
        showToast('Lokasi berhasil dihapus!');
      } catch (error) {
        console.error('Failed to delete location:', error);
        showToast('Gagal menghapus lokasi', 'error');
      }
    }
  };

  const handleResetCapacity = async (loc) => {
    if (confirm(`Reset kapasitas "${loc.name}" ke 0%? (Smart Bin sudah dikosongkan petugas)`)) {
      try {
        await api.put(`/admin/locations/${loc.id}`, { ...loc, capacity: 0 });
        await fetchLocations();
        showToast(`Kapasitas ${loc.name} berhasil direset ke 0%!`);
      } catch (error) {
        console.error('Failed to reset capacity:', error);
        showToast('Gagal reset kapasitas', 'error');
      }
    }
  };

  const handleQuickUpdateCapacity = async (loc, increment) => {
    const currentCapacity = loc.capacity || 0;
    const newCapacity = Math.min(100, Math.max(0, currentCapacity + increment));
    if (newCapacity === currentCapacity) {
      showToast('Kapasitas sudah mencapai batas!', 'error');
      return;
    }
    try {
      await api.put(`/admin/locations/${loc.id}`, { ...loc, capacity: newCapacity });
      await fetchLocations();
      showToast(`Kapasitas ${loc.name}: ${currentCapacity}% → ${newCapacity}%`);
    } catch (error) {
      console.error('Failed to update capacity:', error);
      showToast('Gagal update kapasitas', 'error');
    }
  };

  if (isLoading) {
    return (
      <AdminLayout activePage="locations">
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#064E3B]"></div>
        </div>
      </AdminLayout>
    );
  }

  const filteredLocations = locations.filter(loc => {
    const matchesFilter = activeFilter === 'semua' || loc.type === activeFilter;
    const matchesSearch = loc.name.toLowerCase().includes(searchQuery.toLowerCase()) || loc.address.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <AdminLayout activePage="locations">
      <main className="flex-1 w-full relative overflow-hidden flex bg-slate-50">
        
        {/* Toast Notification */}
        <AnimatePresence>
          {toastMessage && (
            <motion.div 
              initial={{ opacity: 0, y: -50, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9, y: -20 }}
              className={`absolute top-6 left-1/2 -translate-x-1/2 z-[1000] px-6 py-3 rounded-full flex items-center gap-3 shadow-lg border backdrop-blur-md ${
                toastMessage.type === 'error' 
                  ? 'bg-red-500/90 text-white border-red-400' 
                  : 'bg-[#064E3B]/90 text-white border-[#064E3B]/50'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">
                {toastMessage.type === 'error' ? 'error' : 'check_circle'}
              </span>
              <span className="font-bold text-[14px]">{toastMessage.message}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Floating Left Panel: List & Form */}
        <aside className={`absolute z-[400] top-4 md:top-8 left-4 md:left-8 w-[calc(100%-32px)] md:w-[420px] bg-white/95 backdrop-blur-xl rounded-[32px] shadow-2xl border border-white/60 flex flex-col pointer-events-auto transition-all duration-300 ${isListOpen ? 'bottom-24 lg:bottom-8' : 'h-auto lg:bottom-8'}`}>
          {!isModalOpen ? (
            <>
              {/* Header & Search */}
              <div className="p-6 border-b border-slate-200/50 bg-white/50 rounded-t-[32px]">
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <h1 className="text-[22px] font-bold text-slate-900 tracking-tight">Manajemen Lokasi</h1>
                    <p className="text-[13px] text-slate-500">Kelola titik Peta untuk Warga.</p>
                  </div>
                  <button 
                    onClick={() => handleOpenModal()}
                    className="w-10 h-10 bg-[#064E3B] text-white rounded-xl flex items-center justify-center hover:bg-[#004d22] transition-colors shadow-sm"
                    title="Tambah Lokasi Baru"
                  >
                    <span className="material-symbols-outlined">add</span>
                  </button>
                </div>

                <div className="relative mb-5 group">
                  <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-[#064E3B] transition-colors text-[20px] pointer-events-none">search</span>
                  <input 
                    className="w-full bg-slate-50 border-2 border-slate-100 hover:border-[#064E3B]/50 focus:outline-none focus:border-[#064E3B] focus:ring-4 focus:ring-[#064E3B]/10 text-slate-800 rounded-[20px] py-3.5 pl-12 pr-4 text-[14px] font-medium transition-all placeholder:text-slate-400 focus:bg-white" 
                    placeholder="Cari nama atau alamat lokasi..." 
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>

                {/* Filter Chips */}
                <div className="flex gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: 'none' }}>
                  <button 
                    onClick={() => setActiveFilter('semua')}
                    className={`whitespace-nowrap px-4 py-1.5 rounded-full text-[13px] font-bold transition-transform active:scale-95 ${activeFilter === 'semua' ? 'bg-[#064E3B] text-white shadow-sm' : 'bg-slate-100 border border-slate-200 text-slate-600 hover:bg-slate-200'}`}
                  >
                    Semua
                  </button>
                  <button 
                    onClick={() => setActiveFilter('smart_bin')}
                    className={`whitespace-nowrap px-4 py-1.5 rounded-full text-[13px] font-bold transition-transform active:scale-95 flex items-center gap-1.5 ${activeFilter === 'smart_bin' ? 'bg-[#064E3B] text-white shadow-sm' : 'bg-slate-100 border border-slate-200 text-slate-600 hover:bg-slate-200'}`}
                  >
                    <span className={`w-2 h-2 rounded-full inline-block ${activeFilter === 'smart_bin' ? 'bg-white' : 'bg-[#064E3B]'}`}></span>
                    Smart Bin
                  </button>
                  <button 
                    onClick={() => setActiveFilter('bank_sampah')}
                    className={`whitespace-nowrap px-4 py-1.5 rounded-full text-[13px] font-bold transition-transform active:scale-95 flex items-center gap-1.5 ${activeFilter === 'bank_sampah' ? 'bg-[#064E3B] text-white shadow-sm' : 'bg-slate-100 border border-slate-200 text-slate-600 hover:bg-slate-200'}`}
                  >
                    <span className={`w-2 h-2 rounded-full inline-block ${activeFilter === 'bank_sampah' ? 'bg-white' : 'bg-blue-500'}`}></span>
                    Bank Sampah
                  </button>
                </div>
              </div>

              {/* Location List */}
              <div className={`flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50 ${isListOpen ? 'block' : 'hidden lg:block'}`} style={{ scrollbarWidth: 'none' }}>
                {filteredLocations.map(loc => (
                  <div key={loc.id} className="bg-white rounded-[24px] p-5 shadow-sm border border-slate-200/80 hover:shadow-md transition-shadow group relative overflow-hidden">
                    <div className={`absolute left-0 top-0 bottom-0 w-1 ${loc.type === 'smart_bin' ? 'bg-[#064E3B]' : loc.type === 'bank_sampah' ? 'bg-blue-500' : 'bg-[#fea619]'}`}></div>
                    
                    <div className="flex justify-between items-start mb-3 pl-2">
                      <div>
                        <h3 className="text-[16px] font-bold text-slate-900 leading-tight">{loc.name}</h3>
                        <p className="text-[12px] text-slate-500 mt-0.5">{loc.address}</p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0 ml-2">
                        <button onClick={() => handleOpenModal(loc)} className="w-8 h-8 rounded-lg hover:bg-slate-100 text-slate-500 flex items-center justify-center transition-colors">
                          <span className="material-symbols-outlined text-[18px]">edit</span>
                        </button>
                        <button onClick={() => handleDelete(loc.id)} className="w-8 h-8 rounded-lg hover:bg-red-50 text-red-500 flex items-center justify-center transition-colors">
                          <span className="material-symbols-outlined text-[18px]">delete</span>
                        </button>
                      </div>
                    </div>

                    <div className="mb-4 pl-2">
                      {loc.type === 'bank_sampah' ? (
                        <div className="flex items-center gap-2">
                          <span className="material-symbols-outlined text-[#064E3B] text-[18px]">check_circle</span>
                          <span className="text-[13px] text-slate-600 font-medium">{loc.operatingHours || 'Buka'}</span>
                        </div>
                      ) : (
                        <>
                          <div className="flex justify-between items-end mb-1">
                            <span className="text-[11px] text-slate-500 uppercase tracking-wider font-bold">Kapasitas</span>
                            <span className={`text-[13px] font-bold ${loc.capacity > 80 ? 'text-red-500' : 'text-[#064E3B]'}`}>{loc.capacity || 0}%</span>
                          </div>
                          <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden mb-2">
                            <div 
                              className={`h-full rounded-full transition-all duration-1000 ${loc.capacity > 80 ? 'bg-red-500' : loc.type === 'smart_bin' ? 'bg-[#064E3B]' : 'bg-[#fea619]'}`} 
                              style={{ width: `${loc.capacity || 0}%` }}
                            ></div>
                          </div>
                          {loc.type === 'smart_bin' && (
                            <div className="mt-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-1">
                                <span className="material-symbols-outlined text-[13px]">sensors</span>
                                Simulasi Input Sensor IoT
                              </p>
                              <div className="flex gap-1.5 mb-2">
                                {[5, 10, 20].map(inc => (
                                  <button
                                    key={inc}
                                    onClick={() => handleQuickUpdateCapacity(loc, inc)}
                                    disabled={loc.capacity >= 100}
                                    className="flex-1 py-1.5 rounded-lg text-[12px] font-bold bg-[#064E3B]/10 text-[#064E3B] hover:bg-[#064E3B]/20 disabled:opacity-40 disabled:cursor-not-allowed transition-colors border border-[#064E3B]/20"
                                  >
                                    +{inc}%
                                  </button>
                                ))}
                              </div>
                              <button
                                onClick={() => handleResetCapacity(loc)}
                                disabled={!loc.capacity || loc.capacity === 0}
                                className={`w-full py-1.5 rounded-lg text-[12px] font-bold flex items-center justify-center gap-1.5 transition-colors ${
                                  loc.capacity > 0
                                    ? 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-200'
                                    : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
                                }`}
                              >
                                <span className="material-symbols-outlined text-[14px]">restart_alt</span>
                                Reset ke 0% (Bin Dikosongkan Petugas)
                              </button>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                ))}
                {filteredLocations.length === 0 && (
                  <div className="text-center py-8 text-slate-400 font-medium">
                    Tidak ada lokasi yang cocok.
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col h-full bg-white">
              <div className="p-6 border-b border-slate-200 flex justify-between items-center bg-slate-50">
                <h2 className="text-[18px] font-bold text-slate-900">
                  {editingId ? 'Edit Lokasi' : 'Tambah Lokasi Baru'}
                </h2>
                <button onClick={() => setIsModalOpen(false)} className="w-8 h-8 rounded-full hover:bg-slate-200 flex items-center justify-center">
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>
              <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
                <div>
                  <label className="block text-[13px] font-bold text-slate-700 mb-1">Nama Lokasi</label>
                  <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-[14px] focus:outline-none focus:border-[#064E3B]" placeholder="Cth: Bank Sampah Maju Bersama" />
                </div>
                <div>
                  <label className="block text-[13px] font-bold text-slate-700 mb-1">Jenis Lokasi</label>
                  <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-[14px] focus:outline-none focus:border-[#064E3B]">
                    <option value="bank_sampah">Bank Sampah</option>
                    <option value="smart_bin">Smart Bin</option>
                    <option value="tps">TPS (Tempat Pembuangan Sementara)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[13px] font-bold text-slate-700 mb-1">Alamat Lengkap</label>
                  <textarea required value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-[14px] focus:outline-none focus:border-[#064E3B] resize-none" rows="2" placeholder="Nama jalan, kelurahan..."></textarea>
                </div>
                
                {/* Coordinate Picker UI */}
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <label className="block text-[13px] font-bold text-slate-700 mb-2">Titik Koordinat Peta</label>
                  <div className="flex items-center gap-2 mb-3">
                    <input readOnly type="text" value={formData.latitude} placeholder="Latitude" className="w-1/2 bg-white border border-slate-200 rounded-md p-2 text-[12px]" />
                    <input readOnly type="text" value={formData.longitude} placeholder="Longitude" className="w-1/2 bg-white border border-slate-200 rounded-md p-2 text-[12px]" />
                  </div>
                  <button 
                    type="button"
                    onClick={() => setPickingLocation(!pickingLocation)}
                    className={`w-full py-2.5 rounded-lg text-[13px] font-bold flex items-center justify-center gap-2 transition-colors ${pickingLocation ? 'bg-red-100 text-red-600 border border-red-200' : 'bg-slate-800 text-white hover:bg-slate-700'}`}
                  >
                    <span className="material-symbols-outlined text-[18px]">location_on</span>
                    {pickingLocation ? 'Batal Memilih (Sedang Aktif)' : 'Pilih Titik di Peta Sekarang'}
                  </button>
                  {pickingLocation && (
                    <p className="text-[11px] text-slate-500 mt-2 text-center">Klik sembarang tempat di area peta sebelah kanan.</p>
                  )}
                </div>

                {formData.type === 'smart_bin' ? (
                  <div>
                    <label className="block text-[13px] font-bold text-slate-700 mb-1">Kapasitas Saat Ini (%)</label>
                    <input type="number" min="0" max="100" value={formData.capacity} onChange={e => setFormData({...formData, capacity: parseInt(e.target.value)})} className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-[14px] focus:outline-none focus:border-[#064E3B]" />
                  </div>
                ) : (
                  <div>
                    <label className="block text-[13px] font-bold text-slate-700 mb-1">Status / Jam Operasional</label>
                    <input type="text" value={formData.operatingHours} onChange={e => setFormData({...formData, operatingHours: e.target.value})} className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-[14px] focus:outline-none focus:border-[#064E3B]" placeholder="Cth: Buka, Tutup Sementara, 08:00 - 16:00" />
                  </div>
                )}
                
                <button type="submit" disabled={isSubmitting} className="w-full py-4 bg-[#064E3B] hover:bg-[#004d22] text-white rounded-xl font-bold text-[14px] shadow-md transition-colors mt-4">
                  {isSubmitting ? 'Menyimpan...' : 'Simpan Lokasi'}
                </button>
              </form>
            </div>
          )}
        </aside>

        {/* Full-Screen Map Container */}
        <div className="flex-1 relative z-0">
          <MapContainer 
            center={DEFAULT_CENTER} 
            zoom={14} 
            zoomControl={false}
            style={{ width: '100%', height: '100%', zIndex: 0 }}
          >
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            
            {pickingLocation && <MapEvents onMapClick={handleMapClick} />}
            
            {/* Draw existing locations */}
            {locations.map((loc) => (
              <Marker key={loc.id} position={[loc.lat, loc.lng]} icon={loc.icon}>
                <Popup>
                  <div className="font-bold">{loc.name}</div>
                  <div className="text-xs">{loc.type}</div>
                </Popup>
              </Marker>
            ))}

            {/* Draw newly picked location while picking */}
            {pickedLatLng && pickingLocation && (
              <Marker position={[pickedLatLng.lat, pickedLatLng.lng]} icon={newMarkerIcon}>
                <Popup>Lokasi Baru Terpilih</Popup>
              </Marker>
            )}
          </MapContainer>

          {pickingLocation && (
            <div className="absolute top-6 right-6 z-[400] bg-white/90 backdrop-blur border-2 border-[#064E3B] text-[#064E3B] px-6 py-3 rounded-full font-bold shadow-xl flex items-center gap-3 pointer-events-none animate-pulse">
              <span className="material-symbols-outlined">ads_click</span>
              Klik area peta untuk menentukan lokasi!
            </div>
          )}
        </div>

      </main>
    </AdminLayout>
  );
};

export default AdminLocations;
