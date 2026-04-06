'use client'

import { useState, useMemo } from 'react'
import { MapContainer, TileLayer, Polygon, useMapEvents } from 'react-leaflet'
import * as h3 from 'h3-js'
import { FormInput } from '@/components/formInput'
import { faMapMarkedAlt, faCode, faPlus, faTimes, faGlobeAmericas, faUserShield } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import api from '@/components/request'
import { toast } from 'sonner'
import 'leaflet/dist/leaflet.css'

// Configuration
const H3_RESOLUTION = 7; // Adjust zoom level (6-8 is usually best for regions)

export default function RegionsPage() {
  const [showAddRegionModal, setShowAddRegionModal] = useState(false)
  const [selectedHex, setSelectedHex] = useState<string | null>(null)
  const queryClient = useQueryClient()
  
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    admins: [] as string[],
    is_active: true
  });

  // Fetch Admins and Regions
  const { data: admins } = useQuery({ queryKey: ['admins'], queryFn: () => api.get('/admin/admins').then(res => res.data) })
  const { data: regions } = useQuery({ queryKey: ['regions'], queryFn: () => api.get('/admin/regions').then(res => res.data) })

  // Map Click Handler Component
  function MapClickHandler() {
    useMapEvents({
      click(e) {
        const hex = h3.latLngToCell(e.latlng.lat, e.latlng.lng, H3_RESOLUTION);
        setSelectedHex(hex);
        setShowAddRegionModal(true); // Open form when hex is clicked
      },
    });
    return null;
  }

  // Convert H3 Hex to Leaflet LatLngs for rendering
  const getVisualHex = (hexCode: string) => {
    return h3.cellToBoundary(hexCode).map(boundary => [boundary[0], boundary[1]] as [number, number]);
  };

  const addRegionMutation = useMutation({
    mutationFn: async (newRegion: any) => await api.post('/admin/region', newRegion),
    onSuccess: () => {
      toast.success('Region defined successfully!');
      queryClient.invalidateQueries({ queryKey: ['regions'] });
      setShowAddRegionModal(false);
      setSelectedHex(null);
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedHex) return;

    const payload = {
      ...formData,
      h3_indices: [selectedHex], // We store the H3 index here
      resolution: H3_RESOLUTION
    }
    addRegionMutation.mutate(payload);
  }

  return (
    <div className="flex flex-col h-screen bg-brand-50 dark:bg-gray-950 overflow-hidden">
      {/* Header */}
      <div className="p-4 bg-white dark:bg-gray-900 border-b flex justify-between items-center shadow-sm">
        <div>
          <h1 className="text-xl font-bold">Region Setup</h1>
          <p className="text-xs text-brand-500">Click on the map to define a new hexagonal service area (Res: {H3_RESOLUTION})</p>
        </div>
      </div>

      <div className="flex-1 relative">
        {/* Leaflet Map */}
        <MapContainer 
          center={[19.0760, 72.8777]} 
          zoom={11} 
          className="h-full w-full z-0"
        >
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          
          <MapClickHandler />

          {/* Render existing regions */}
          {regions?.map((region: any) => (
             region.h3_indices?.map((hex: string) => (
                <Polygon 
                    key={hex} 
                    positions={getVisualHex(hex)} 
                    pathOptions={{ color: region.is_active ? '#0ea5e9' : '#ef4444', fillOpacity: 0.4 }} 
                />
             ))
          ))}

          {/* Render current selection */}
          {selectedHex && (
            <Polygon 
              positions={getVisualHex(selectedHex)} 
              pathOptions={{ color: '#f59e0b', fillColor: '#f59e0b', fillOpacity: 0.6 }} 
            />
          )}
        </MapContainer>
      </div>

      {/* Add Region Modal */}
      {showAddRegionModal && (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white dark:bg-gray-900 rounded-2xl shadow-2xl overflow-hidden border border-brand-100">
            <div className="px-6 py-4 border-b flex justify-between items-center">
              <h2 className="font-bold">Configure Region: {selectedHex}</h2>
              <button onClick={() => setShowAddRegionModal(false)}><FontAwesomeIcon icon={faTimes} /></button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <FormInput 
                label="Region Name" 
                name="name" 
                icon={faMapMarkedAlt} 
                placeholder="e.g. Mumbai Hub"
                value={formData.name} 
                onChange={(e) => setFormData({...formData, name: e.target.value})}
              />
              
              <FormInput 
                label="Region Code" 
                name="code" 
                icon={faCode} 
                placeholder="MUM-01"
                value={formData.code} 
                onChange={(e) => setFormData({...formData, code: e.target.value})}
              />

              <div>
                <label className="block text-sm font-medium mb-2 flex items-center gap-2">
                  <FontAwesomeIcon icon={faUserShield} className="text-brand-500" />
                  Assign Admin
                </label>
                <select
                  className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-800 border rounded-xl"
                  onChange={(e) => setFormData({...formData, admins: [e.target.value]})}
                >
                  <option value="">Select an Admin</option>
                  {admins?.map((admin: any) => (
                    <option key={admin.id} value={admin.id}>{admin.name}</option>
                  ))}
                </select>
              </div>

              <div className="flex gap-3 pt-4">
                <button type="submit" className="flex-1 py-3 bg-brand-600 text-white rounded-xl font-bold hover:bg-brand-700">
                  Save Service Area
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}