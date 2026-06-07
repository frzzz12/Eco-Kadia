import { motion } from 'framer-motion';
import { MapContainer, TileLayer, Marker, Popup, Polygon } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icon in Leaflet with bundlers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom Trash Can Icon using a div icon and Material Symbols
const trashIcon = new L.DivIcon({
  html: `<div style="background-color: #004d22; color: white; width: 44px; height: 44px; border-radius: 50%; display: flex; align-items: center; justify-content: center; border: 3px solid white; box-shadow: 0 4px 10px rgba(0,0,0,0.3);">
           <span class="material-symbols-outlined" style="font-size: 24px;">delete</span>
         </div>`,
  className: 'custom-trash-icon',
  iconSize: [44, 44],
  iconAnchor: [22, 22],
  popupAnchor: [0, -22]
});

// Coordinates for Kecamatan Kadia, Kendari
const center = [-3.9785, 122.5204];

// Dummy trash locations around Kadia
const trashLocations = [
  { id: 1, position: [-3.9750, 122.5180], name: "Tempat Pembuangan Sampah Pasar Kadia", address: "Jl. MT Haryono, Kadia" },
  { id: 2, position: [-3.9800, 122.5220], name: "Titik Tong Sampah Unit Kadia", address: "Jl. Kolonel Abdul Hamid" },
  { id: 3, position: [-3.9820, 122.5150], name: "Tempat Pembuangan RW 03", address: "Kawasan Pemukiman Bende" },
  { id: 4, position: [-3.9720, 122.5250], name: "Fasilitas Pembuangan Sampah", address: "Pondambea, Kadia" },
];

// Approximate polygon for Kecamatan Kadia boundary
const kadiaBoundary = [
  [-3.9680, 122.5150],
  [-3.9710, 122.5280],
  [-3.9800, 122.5300],
  [-3.9860, 122.5220],
  [-3.9840, 122.5120],
  [-3.9760, 122.5100],
];

const MapLocation = () => {
  return (
    <section className="py-3xl px-margin-mobile md:px-margin-desktop bg-surface relative z-0">
      <div className="max-w-7xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          viewport={{ once: true }}
          className="text-center mb-xl"
        >
          <h2 className="text-display-sm md:text-display-md font-display-sm md:font-display-md font-bold text-on-surface mb-sm">
            Titik Tempat Sampah di Kadia
          </h2>
          <p className="text-body-lg text-on-surface-variant max-w-2xl mx-auto">
            Temukan lokasi tempat pembuangan sampah dan titik tong sampah terdekat di wilayah Kecamatan Kadia untuk memastikan lingkungan kita tetap bersih.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          viewport={{ once: true }}
          className="max-w-5xl mx-auto h-[350px] md:h-[400px] rounded-3xl overflow-hidden shadow-2xl border-4 border-surface-container relative z-0"
        >
          <MapContainer 
            center={center} 
            zoom={14} 
            style={{ width: '100%', height: '100%', zIndex: 0 }}
            scrollWheelZoom={false}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            
            <Polygon 
              positions={kadiaBoundary} 
              pathOptions={{ 
                color: '#004d22', 
                fillColor: '#10b981', 
                fillOpacity: 0.2, 
                weight: 3,
                dashArray: '5, 10' 
              }} 
            />

            {trashLocations.map((loc) => (
              <Marker key={loc.id} position={loc.position} icon={trashIcon}>
                <Popup>
                  <div className="text-center p-1">
                    <h3 className="font-bold text-primary mb-1 text-base">{loc.name}</h3>
                    <p className="text-sm text-gray-600 mb-2">{loc.address}</p>
                    <a 
                      href={`https://www.google.com/maps/dir/?api=1&destination=${loc.position[0]},${loc.position[1]}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block bg-primary text-white text-xs px-3 py-1.5 rounded-full hover:bg-[#004d22] transition-colors"
                    >
                      Petunjuk Arah
                    </a>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </motion.div>
      </div>
    </section>
  );
};

export default MapLocation;
