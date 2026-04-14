'use client'

import { useState, useEffect } from 'react'
import { MapContainer, TileLayer, Polygon, Marker, useMapEvents } from 'react-leaflet'
import * as h3 from 'h3-js'
import { FormInput } from '@/components/formInput'
import { faMapMarkedAlt, faCode, faTimes, faTrash } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import api from '@/components/request'
import { toast } from 'sonner'
import L from 'leaflet' // Import Leaflet for event propagation control
import 'leaflet/dist/leaflet.css'

// Create a red pin icon for user location
const redPinIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
})

const resolutionDetails: Record<number, { label: string, radius: string }> = {
  5: { label: "City Wide", radius: "8.5 km" },
  6: { label: "District", radius: "3.2 km" },
  7: { label: "Large Neighborhood", radius: "1.2 km" },
  8: { label: "Neighborhood", radius: "460 m" },
  9: { label: "Local Blocks", radius: "170 m" },
};

export default function RegionsPage() {
  const queryClient = useQueryClient()
  
  // -- STATES --
  const [showAddRegionModal, setShowAddRegionModal] = useState(false)
  const [tempHexes, setTempHexes] = useState<string[]>([]) // Store blue hexes locally
  const [selectedHex, setSelectedHex] = useState<string | null>(null) // Hex currently in modal
  const [editingRegion, setEditingRegion] = useState<any | null>(null) // The region object if editing red
  const [activeResolution, setActiveResolution] = useState(6); // Fixed to Resolution 6 (District ~3.2 km)
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null); // User's current location

  const [formData, setFormData] = useState({
    name: '',
    code: '',
    admins: [] as string[],
    is_active: true
  });

  // Get user's current location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setUserLocation([latitude, longitude]);
          toast.success('Your location has been found!');
        },
        (error) => {
          console.error('Error getting location:', error);
          toast.error('Unable to get your location. Please enable location permissions.');
        }
      );
    } else {
      toast.error('Geolocation is not supported by your browser.');
    }
  }, []);

  // -- API DATA --
  const { data: admins } = useQuery({ queryKey: ['admins'], queryFn: () => api.get('/admin/admins').then(res => res.data) })
  const { data: regions } = useQuery({ queryKey: ['regions'], queryFn: () => api.get('/admin/regions').then(res => res.data) })

  // -- HANDLERS --
  
  // 1. Map Click: Only creates a BLUE hex, does NOT open modal
  function MapClickHandler() {
    useMapEvents({
      click(e) {
        const hex = h3.latLngToCell(e.latlng.lat, e.latlng.lng, activeResolution);
        
        // Check if hex is already in backend or temp list to avoid duplicates
        const existsInBackend = regions?.some((r: any) => r.h3_indices.includes(hex));
        const existsInTemp = tempHexes.includes(hex);

        if (!existsInBackend && !existsInTemp) {
          setTempHexes(prev => [...prev, hex]);
          toast.info("Temporary area added. Click the blue hexagon to configure it.");
        }
      },
    });
    return null;
  }

  const handleOpenModal = (hex: string, regionData: any | null) => {
    setSelectedHex(hex);
    if (regionData) {
      // It's a RED region (Existing)
      setEditingRegion(regionData);
      setFormData({
        name: regionData.name,
        code: regionData.code,
        admins: regionData.admins || [],
        is_active: regionData.is_active
      });
    } else {
      // It's a BLUE region (New)
      setEditingRegion(null);
      setFormData({ name: '', code: '', admins: [], is_active: true });
    }
    setShowAddRegionModal(true);
  };

  const closeModal = () => {
    setShowAddRegionModal(false);
    setEditingRegion(null);
    setSelectedHex(null);
  };

  const addRegionMutation = useMutation({
    mutationFn: async (newRegion: any) => await api.post('/admin/region', newRegion),
    onSuccess: (_, variables) => {
      toast.success('Region saved!');
      queryClient.invalidateQueries({ queryKey: ['regions'] });
      // Remove the hex from temp list since it's now in backend
      setTempHexes(prev => prev.filter(h => h !== variables.h3_indices[0]));
      closeModal();
    }
  });

  const deleteRegionMutation = useMutation({
    mutationFn: async (regionId: string) => await api.delete(`/admin/region/${regionId}`),
    onSuccess: () => {
      toast.success('Region deleted!');
      queryClient.invalidateQueries({ queryKey: ['regions'] });
      closeModal();
    },
    onError: () => {
      toast.error('Failed to delete region');
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { ...formData, h3_indices: [selectedHex], resolution: activeResolution };
    addRegionMutation.mutate(payload);
  };

  const handleDelete = () => {
    if (editingRegion) {
      // It's a saved region (RED) - call delete API
      deleteRegionMutation.mutate(editingRegion.id);
    } else {
      // It's a temporary region (BLUE) - remove from tempHexes
      setTempHexes(prev => prev.filter(h => h !== selectedHex));
      toast.success('Temporary region removed!');
      closeModal();
    }
  };

  const getVisualHex = (hexCode: string) => {
    return h3.cellToBoundary(hexCode).map(boundary => [boundary[0], boundary[1]] as [number, number]);
  };

  return (
    <div className="flex flex-col h-screen bg-brand-50 dark:bg-gray-950 overflow-hidden">
      <div className="p-4 bg-white dark:bg-gray-900 border-b flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold">Region Setup</h1>
          <p className="text-xs text-gray-500">Click map to add blue zones. Click zones to configure.</p>
        </div>
      </div>

      {/* Resolution Selector - Currently disabled, fixed to Resolution 6 (District ~3.2 km) */}
      {/* <div className="flex items-center gap-6 bg-white dark:bg-gray-800 p-3 rounded-2xl shadow-sm border border-brand-100">
        <div className="flex flex-col">
          <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Hex Scale</span>
          <span className="text-sm font-bold text-brand-600">
            ~{resolutionDetails[activeResolution].radius} <span className="text-gray-400 font-normal">radius</span>
          </span>
        </div>

        <div className="h-8 w-[1px] bg-gray-200"></div>

        <div className="flex gap-2">
          {[5, 6, 7, 8, 9].map((res) => (
            <button
              key={res}
              onClick={() => setActiveResolution(res)}
              className={`group relative flex flex-col items-center justify-center w-14 py-2 rounded-xl transition-all ${
                activeResolution === res 
                  ? 'bg-brand-600 text-white shadow-lg shadow-brand-200' 
                  : 'bg-gray-50 text-gray-600 hover:bg-brand-50 hover:text-brand-600'
              }`}
            >
              <span className="text-xs font-black">R{res}</span>
              <span className={`text-[9px] ${activeResolution === res ? 'text-brand-100' : 'text-gray-400'}`}>
                {res === 8 || res === 9 ? resolutionDetails[res].radius : resolutionDetails[res].radius.split(' ')[0]}
                {res < 8 ? 'km' : ''}
              </span>
              
              <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[10px] py-1 px-2 rounded opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap">
                {resolutionDetails[res].label}
              </div>
            </button>
          ))}
        </div>
      </div> */}

      <div className="flex-1 relative">
        <MapContainer center={[19.0760, 72.8777]} zoom={11} className="h-full w-full z-0">
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <MapClickHandler />

          {/* RENDER RED REGIONS (BACKEND) */}
          {regions?.map((region: any) => (
             region.h3_indices?.map((hex: string) => (
                <Polygon 
                    key={hex} 
                    positions={getVisualHex(hex)} 
                    pathOptions={{ color: '#ef4444', fillOpacity: 0.5 }} // RED
                    eventHandlers={{
                        click: (e) => {
                            L.DomEvent.stopPropagation(e); // Prevent map click
                            handleOpenModal(hex, region);
                        }
                    }}
                />
             ))
          ))}

          {/* RENDER BLUE REGIONS (FRONTEND TEMP) */}
          {tempHexes.map((hex) => (
            <Polygon 
              key={hex}
              positions={getVisualHex(hex)} 
              pathOptions={{ color: '#0ea5e9', fillOpacity: 0.4 }} // BLUE
              eventHandlers={{
                click: (e) => {
                    L.DomEvent.stopPropagation(e); // Prevent map click
                    handleOpenModal(hex, null);
                }
              }}
            />
          ))}

          {/* RENDER USER'S CURRENT LOCATION WITH RED PIN */}
          {userLocation && (
            <Marker position={userLocation} icon={redPinIcon}>
            </Marker>
          )}
        </MapContainer>
      </div>

      {/* Modal remains the same but UI labels change based on editingRegion */}
      {showAddRegionModal && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-brand-100">
            <div className="px-6 py-4 border-b flex justify-between items-center">
              <h2 className="font-bold">
                {editingRegion ? `Edit ${editingRegion.name}` : "New Area Configuration"}
              </h2>
              <button onClick={closeModal}><FontAwesomeIcon icon={faTimes} /></button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <FormInput 
                label="Region Name" 
                name="name" 
                icon={faMapMarkedAlt} 
                value={formData.name} 
                onChange={(e) => setFormData({...formData, name: e.target.value})}
              />
              
              <FormInput 
                label="Region Code" 
                name="code" 
                icon={faCode} 
                value={formData.code} 
                onChange={(e) => setFormData({...formData, code: e.target.value})}
              />

              <div>
                <label className="block text-sm font-medium mb-2">Assign Admin</label>
                <select
                  className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 border rounded-xl"
                  value={formData.admins[0] || ''}
                  onChange={(e) => setFormData({...formData, admins: [e.target.value]})}
                >
                  <option value="">Select an Admin</option>
                  {admins?.map((admin: any) => (
                    <option key={admin.id} value={admin.id}>{admin.name}</option>
                  ))}
                </select>
              </div>

              <div className="flex gap-3">
                <button 
                  type="button" 
                  onClick={handleDelete}
                  className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-colors"
                >
                  <FontAwesomeIcon icon={faTrash} />
                  Delete
                </button>
                <button type="submit" className="flex-1 py-3 bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-bold transition-colors">
                  {editingRegion ? 'Update' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}