'use client'

import React, { useState, useEffect, useRef } from 'react'
import { MapContainer, TileLayer, Polygon, Marker, CircleMarker, Tooltip, useMapEvents, Rectangle, useMap } from 'react-leaflet'
import * as h3 from 'h3-js'
import { FormInput } from '@/components/formInput'
import { faMapMarkedAlt, faCode, faTimes, faTrash } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import api from '@/components/request'
import { toast } from 'sonner'
import L from 'leaflet' 
import 'leaflet/dist/leaflet.css'
import { Region } from '@/types/region'
import { RestaurantMapPoint } from '@/types/restaurant'


const resolutionDetails: Record<number, { label: string, radius: string }> = {
  5: { label: "City Wide", radius: "8.5 km" },
  6: { label: "District", radius: "3.2 km" },
  7: { label: "Large Neighborhood", radius: "1.2 km" }
};

// Screen-scale reference: at 96 DPI, 1cm ≈ 37.795px. We reveal restaurant
// name tooltips once the map is zoomed in enough that scale reads ~1cm = 500m.
const PIXELS_PER_CM = 96 / 2.54;
const TARGET_METERS_PER_CM = 500;
const getZoomForNameLabels = (lat: number) => {
  const metersPerPixelTarget = TARGET_METERS_PER_CM / PIXELS_PER_CM;
  return Math.log2((156543.03392 * Math.cos(lat * Math.PI / 180)) / metersPerPixelTarget);
};

export default function RegionsPage() {
  const queryClient = useQueryClient()
  const [showAddRegionModal, setShowAddRegionModal] = useState(false)
  const [tempHexes, setTempHexes] = useState<string[]>([]) // Store blue hexes locally
  const [selectedHex, setSelectedHex] = useState<string | null>(null) // Hex currently in modal
  const [editingRegion, setEditingRegion] = useState<any | null>(null) // The region object if editing red
  const [activeResolution, setActiveResolution] = useState(6); // Fixed to Resolution 6 (District ~3.2 km)
  const [selectedH9Indices, setSelectedH9Indices] = useState<string[]>([]); // Track selected H9 indices from all regions (existing + draft)
  const [selectionSource, setSelectionSource] = useState<'temp' | 'regions'>('temp'); // Track if selections are from temp or existing regions
  const [showUpdateModal, setShowUpdateModal] = useState(false); // Modal for updating existing region selections
  const [targetRegionId, setTargetRegionId] = useState<string>(''); // Region to move indices to
  const [neighboringRegions, setNeighboringRegions] = useState<any[]>([]); // Regions that share border with selected indices
  const [creationMode, setCreationMode] = useState<'new' | 'existing'>('new'); // Whether to create new region or add to existing
  const [hasNeighbors, setHasNeighbors] = useState(false); // Whether temp indices have neighboring regions
  
  // Rectangle selection states
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<[number, number] | null>(null);
  const [dragEnd, setDragEnd] = useState<[number, number] | null>(null);
  const [selectionMode, setSelectionMode] = useState<'add' | 'remove'>('add');
  const mapRef = useRef<L.Map | null>(null);
  const [formData, setFormData] = useState({ name: '', code: '', description: '', admins: [] as string[], is_active: true });
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [mapZoom, setMapZoom] = useState(9);
  const [mapCenterLat, setMapCenterLat] = useState(13);

  // -- API DATA --
  const { data: admins } = useQuery({ queryKey: ['admins'], queryFn: () => api.get('/admin/admins').then(res => res.data) })
  const { data: regions } = useQuery({ queryKey: ['regions'], queryFn: () => api.get('/admin/regions').then(res => res.data) })
  const { data: restaurants } = useQuery<RestaurantMapPoint[]>({
    queryKey: ['super-admin-restaurants'],
    queryFn: () => api.post('/food/restaurants/super_admin', {}).then(res => res.data)
  })

  const showRestaurantNames = mapZoom >= getZoomForNameLabels(mapCenterLat);

  useEffect(() => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation([position.coords.latitude, position.coords.longitude]);
        },
        (error) => {
          console.error("Error getting user location:", error);
        }
      );
    }
  }, []);

  function MapClickHandler() {
    const map = useMap();
    
    useEffect(() => {
      if (!mapRef.current) {
        mapRef.current = map;
      }
      setMapZoom(map.getZoom());
      setMapCenterLat(map.getCenter().lat);
    }, [map]);

    useMapEvents({
      zoomend() {
        setMapZoom(map.getZoom());
      },

      moveend() {
        setMapCenterLat(map.getCenter().lat);
      },

      mousedown(e) {
        const isAdd = e.originalEvent.shiftKey;
        const isRemove = e.originalEvent.altKey || e.originalEvent.metaKey || e.originalEvent.ctrlKey;

        if (isAdd || isRemove) {
          map.dragging.disable();
          e.originalEvent.preventDefault();
        }

        // Default to 'add' if no modifier key, otherwise respect the modifier
        const mode = isRemove ? 'remove' : 'add';
        setSelectionMode(mode);
        setIsDragging(true);
        setDragStart([e.latlng.lat, e.latlng.lng]);
        setDragEnd([e.latlng.lat, e.latlng.lng]);
      },

      mousemove(e) {
        if (isDragging && dragStart) {
          setDragEnd([e.latlng.lat, e.latlng.lng]);
        }
      },

      mouseup(e) {
        if (isDragging && dragStart && dragEnd) {
          completeRectangleSelection();
        }
        
        // 3. IMPORTANT: Re-enable map dragging
        map.dragging.enable();
        
        setIsDragging(false);
        setDragStart(null);
        setDragEnd(null);
      },

      click(e) {
        // Logic for single click adding parent hexes
        if (isDragging) return;
        const hex = h3.latLngToCell(e.latlng.lat, e.latlng.lng, activeResolution);
        const clickedR9Hex = h3.latLngToCell(e.latlng.lat, e.latlng.lng, 9);
        const existsInBackend = regions?.some((r: any) => r.h3_indices?.includes(clickedR9Hex));
        const existsInTemp = tempHexes.includes(hex);

        if (!existsInBackend && !existsInTemp) {
          setTempHexes(prev => [...prev, hex]);
        }
      },
    });
    return null;
  }

  // Helper function to check if a point is inside rectangle bounds
  const isPointInBounds = (lat: number, lng: number, bounds: [[number, number], [number, number]]) => {
    const [[minLat, minLng], [maxLat, maxLng]] = bounds;
    return lat >= minLat && lat <= maxLat && lng >= minLng && lng <= maxLng;
  };

  // Complete rectangle selection and update selected hexes
  const completeRectangleSelection = () => {
    if (!dragStart || !dragEnd) return;

    const minLat = Math.min(dragStart[0], dragEnd[0]);
    const maxLat = Math.max(dragStart[0], dragEnd[0]);
    const minLng = Math.min(dragStart[1], dragEnd[1]);
    const maxLng = Math.max(dragStart[1], dragEnd[1]);
    const bounds: [[number, number], [number, number]] = [[minLat, minLng], [maxLat, maxLng]];

    // Collect all H9 hexes from existing regions
    const allH9FromRegions: string[] = [];
    regions?.forEach((region: any) => {
      region.h3_indices?.forEach((hex: string) => {
        allH9FromRegions.push(hex);
      });
    });

    // Collect all H9 hexes from temp/draft regions
    const allH9FromDraft: string[] = [];
    tempHexes.forEach((parentHex) => {
      const children = h3.cellToChildren(parentHex, 9);
      allH9FromDraft.push(...children);
    });

    // Find hexes within bounds
    const hexesInBoundsExisting = allH9FromRegions.filter((hex) => {
      const [lat, lng] = h3.cellToLatLng(hex);
      return isPointInBounds(lat, lng, bounds);
    });

    const hexesInBoundsDraft = allH9FromDraft.filter((hex) => {
      const [lat, lng] = h3.cellToLatLng(hex);
      return isPointInBounds(lat, lng, bounds);
    });

    // Update selections based on mode
    if (selectionMode === 'add') {
      // Determine which type has more hexes in bounds to decide which type to keep
      if (hexesInBoundsExisting.length > 0 && hexesInBoundsDraft.length === 0) {
        // Only existing hexes selected - clear draft and add existing
        const onlyExisting = selectedH9Indices.filter(h => allH9FromRegions.includes(h));
        const newSelection = [...new Set([...onlyExisting, ...hexesInBoundsExisting])];
        
        // Validate contiguity
        if (!isContiguousGroup(newSelection)) {
          toast.error('Selection must form a single contiguous group');
          return;
        }
        
        setSelectedH9Indices(newSelection);
        setSelectionSource('regions');
      } else if (hexesInBoundsDraft.length > 0 && hexesInBoundsExisting.length === 0) {
        // Only draft hexes selected - clear existing and add draft
        const onlyDraft = selectedH9Indices.filter(h => allH9FromDraft.includes(h));
        const newSelection = [...new Set([...onlyDraft, ...hexesInBoundsDraft])];
        
        // Validate contiguity
        if (!isContiguousGroup(newSelection)) {
          toast.error('Selection must form a single contiguous group');
          return;
        }
        
        setSelectedH9Indices(newSelection);
        setSelectionSource('temp');
      } else if (hexesInBoundsExisting.length > 0 && hexesInBoundsDraft.length > 0) {
        // Both types in selection - prioritize the type with more hexes
        if (hexesInBoundsExisting.length >= hexesInBoundsDraft.length) {
          const onlyExisting = selectedH9Indices.filter(h => allH9FromRegions.includes(h));
          const newSelection = [...new Set([...onlyExisting, ...hexesInBoundsExisting])];
          
          // Validate contiguity
          if (!isContiguousGroup(newSelection)) {
            toast.error('Selection must form a single contiguous group');
            return;
          }
          
          setSelectedH9Indices(newSelection);
          setSelectionSource('regions');
        } else {
          const onlyDraft = selectedH9Indices.filter(h => allH9FromDraft.includes(h));
          const newSelection = [...new Set([...onlyDraft, ...hexesInBoundsDraft])];
          
          // Validate contiguity
          if (!isContiguousGroup(newSelection)) {
            toast.error('Selection must form a single contiguous group');
            return;
          }
          
          setSelectedH9Indices(newSelection);
          setSelectionSource('temp');
        }
      }
    } else if (selectionMode === 'remove') {
      const allHexesInBounds = [...hexesInBoundsExisting, ...hexesInBoundsDraft];
      setSelectedH9Indices(prev => prev.filter(h => !allHexesInBounds.includes(h)));
    }

    const totalSelected = hexesInBoundsExisting.length + hexesInBoundsDraft.length;
    if (totalSelected > 0) {
      toast.success(`${totalSelected} hexagon${totalSelected > 1 ? 's' : ''} ${selectionMode === 'remove' ? 'deselected' : 'selected'}`);
    }
  };

  const handleOpenModal = (hex: string, regionData: any | null) => {
    setSelectedHex(hex);
    if (regionData) {
      // It's a RED region (Existing)
      setEditingRegion(regionData);
      setFormData({
        name: regionData.name,
        code: regionData.code,
        description: regionData.description || '',
        admins: regionData.admins || [],
        is_active: regionData.is_active
      });
      setHasNeighbors(false);
      setCreationMode('new');
    } else {
      // It's a BLUE region (New) - check for neighboring regions
      setEditingRegion(null);
      setFormData({ name: '', code: '', description: '', admins: [], is_active: true });
      
      // Find neighboring regions for temp/draft hexes
      const neighbors = findNeighboringRegions(false); // Don't exclude source regions for temp hexes
      setNeighboringRegions(neighbors);
      setHasNeighbors(neighbors.length > 0);
      setCreationMode('new'); // Default to creating new region
      setTargetRegionId(''); // Reset target region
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
      setTempHexes([])
      setSelectedH9Indices([]);
      closeModal();
    }
  });

  const addToExistingRegionMutation = useMutation({
    mutationFn: async ({ regionId, h3_indices }: { regionId: string, h3_indices: string[] }) => {
      return api.put(`/admin/region/${regionId}/update-indices`, {
        h3_indices,
        mode: 'add'
      });
    },
    onSuccess: () => {
      toast.success('Indices added to existing region!');
      queryClient.invalidateQueries({ queryKey: ['regions'] });
      setTempHexes([]);
      setSelectedH9Indices([]);
      closeModal();
    },
    onError: () => {
      toast.error('Failed to add indices to region');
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

  const updateRegionIndicesMutation = useMutation({
    mutationFn: async ({ regionIds, h3_indices, mode, targetRegionId }: { 
      regionIds: string[], 
      h3_indices: string[], 
      mode: 'remove' | 'add',
      targetRegionId?: string 
    }) => {
      if (mode === 'remove') {
        // Remove indices from source regions
        const promises = regionIds.map(regionId => 
          api.put(`/admin/region/${regionId}/update-indices`, {
            h3_indices,
            mode: 'remove'
          })
        );
        await Promise.all(promises);
        
        // If target region specified, add indices to it
        if (targetRegionId) {
          await api.put(`/admin/region/${targetRegionId}/update-indices`, {
            h3_indices,
            mode: 'add'
          });
        }
      }
    },
    onSuccess: (_, variables) => {
      if (variables.targetRegionId) {
        toast.success('Region indices moved successfully!');
      } else {
        toast.success('Region indices removed successfully!');
      }
      queryClient.invalidateQueries({ queryKey: ['regions'] });
      setSelectedH9Indices([]);
      setTargetRegionId('');
      setShowUpdateModal(false);
    },
    onError: () => {
      toast.error('Failed to update region indices');
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // If creating new region or editing existing region
    if (creationMode === 'new' || editingRegion) {
      const payload = { ...formData, h3_indices: selectedH9Indices, resolution: activeResolution };
      addRegionMutation.mutate(payload);
    } else {
      // Adding to existing region
      if (!targetRegionId) {
        toast.error('Please select a region to add indices to');
        return;
      }
      addToExistingRegionMutation.mutate({
        regionId: targetRegionId,
        h3_indices: selectedH9Indices
      });
    }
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

  const handleConfirmUpdate = () => {
    // Get all affected region IDs (source regions to remove from)
    const affectedRegionIds = regions
      ?.filter((region: any) => 
        selectedH9Indices.some(hex => region.h3_indices?.includes(hex))
      )
      .map((region: any) => region.id) || [];
    
    if (affectedRegionIds.length > 0) {
      updateRegionIndicesMutation.mutate({
        regionIds: affectedRegionIds,
        h3_indices: selectedH9Indices,
        mode: 'remove',
        targetRegionId: targetRegionId || undefined
      });
    }
  };

  const findNeighboringRegions = (excludeSourceRegions: boolean = true) => {
    if (!regions || selectedH9Indices.length === 0) return [];
    
    const neighborHexes = new Set<string>();
    selectedH9Indices.forEach(hex => {
      const neighbors = h3.gridDisk(hex, 1);
      neighbors.forEach(n => {
        if (!selectedH9Indices.includes(n)) {
          neighborHexes.add(n);
        }
      });
    });
    
    // Find regions that contain any of these neighbor hexes
    const neighborRegions = regions.filter((region: any) => 
      region.h3_indices?.some((hex: string) => neighborHexes.has(hex))
    );
    
    // Optionally exclude regions that we're removing from (for update scenarios)
    if (excludeSourceRegions) {
      const sourceRegionIds = regions
        .filter((region: any) => 
          selectedH9Indices.some(hex => region.h3_indices?.includes(hex))
        )
        .map((region: any) => region.id);
      
      return neighborRegions.filter((region: any) => 
        !sourceRegionIds.includes(region.id)
      );
    }
    
    return neighborRegions;
  };

  // Check if selected hexagons form a single contiguous group
  const isContiguousGroup = (hexes: string[]): boolean => {
    if (hexes.length === 0) return false;
    if (hexes.length === 1) return true;
    
    // BFS to check connectivity
    const visited = new Set<string>();
    const queue = [hexes[0]];
    visited.add(hexes[0]);
    
    while (queue.length > 0) {
      const current = queue.shift()!;
      const neighbors = h3.gridDisk(current, 1);
      
      neighbors.forEach(neighbor => {
        if (hexes.includes(neighbor) && !visited.has(neighbor)) {
          visited.add(neighbor);
          queue.push(neighbor);
        }
      });
    }
    
    return visited.size === hexes.length;
  };

  const getVisualHex = (hexCode: string) => {
    return h3.cellToBoundary(hexCode).map(boundary => [boundary[0], boundary[1]] as [number, number]);
  };

  const getRegionBoundary = (indices: string[]) => {
    if (!indices || indices.length === 0) return [];
    // h3.cellsToMultiPolygon returns [Polygon][Ring][Lng, Lat]
    const clusters = h3.cellsToMultiPolygon(indices);
    
    // Convert [Lng, Lat] to [Lat, Lng] for Leaflet
    return clusters.map(polygon => 
      polygon.map(ring => 
        ring.map(coord => [coord[0], coord[1]] as [number, number])
      )
    );
  };

  const getRegionCenter = (indices: string[]) => {
    if (!indices || indices.length === 0) return [0, 0];
    // Calculate average lat/lng from all hex indices
    let totalLat = 0;
    let totalLng = 0;
    indices.forEach((hex: string) => {
      const [lat, lng] = h3.cellToLatLng(hex);
      totalLat += lat;
      totalLng += lng;
    });
    return [totalLat / indices.length, totalLng / indices.length];
  };

  const createLabelIcon = (code: string) => {
    return L.divIcon({
      className: 'region-label',
      html: `<div style="
        color: black;
        padding: 4px 12px;
        border-radius: 12px;
        font-weight: bold;
        font-size: 14px;
        white-space: nowrap;
        border: 2px solid white;
        box-shadow: 0 2px 8px rgba(0,0,0,0.3);
      ">${code}</div>`,
      iconSize: [0, 0],
      iconAnchor: [0, 0]
    });
  };

  const currentLocationIcon = L.divIcon({
    className: 'current-location-icon',
    html: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#ef4444" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width: 32px; height: 32px; transform: translate(-16px, -32px); filter: drop-shadow(0px 2px 4px rgba(0,0,0,0.4));">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
      <circle cx="12" cy="10" r="3"></circle>
    </svg>`,
    iconSize: [0, 0],
    iconAnchor: [0, 0]
  });

  return (
    <div className="flex flex-col h-screen bg-brand-50 dark:bg-gray-950 overflow-hidden">
      <div className="p-4 bg-white dark:bg-gray-900 border-b flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold">Region Setup</h1>
          <p className="text-xs text-gray-500">
            Click map to add zones • Click hexagons to select • <strong>Drag to add</strong> (Cmd/Alt=Remove)
          </p>
        </div>
      </div>

      {/* Resolution Selector - Currently disabled, fixed to Resolution 6 (District ~3.2 km) */}
      <div className="flex items-center gap-6 bg-white dark:bg-gray-800 p-3 rounded-2xl shadow-sm border border-brand-100">
        <div className="flex flex-col">
          <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Hex Scale</span>
          <span className="text-sm font-bold text-brand-600">
            ~{resolutionDetails[activeResolution].radius} <span className="text-gray-400 font-normal">radius</span>
          </span>
        </div>

        <div className="h-8 w-px bg-gray-200"></div>

        <div className="flex gap-2 w-full">
          {[5, 6, 7].map((res) => (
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
          <button 
            onClick={() => {
              // Validate contiguity before proceeding
              if (!isContiguousGroup(selectedH9Indices)) {
                toast.error('Selected hexagons must form a single contiguous group. Please ensure all hexagons are connected.');
                return;
              }
              
              if (selectionSource === 'temp') {
                handleOpenModal('', null);
              } else {
                // Find neighboring regions before showing modal
                const neighbors = findNeighboringRegions();
                setNeighboringRegions(neighbors);
                setShowUpdateModal(true);
              }
            }}
            disabled={selectedH9Indices.length === 0}
            className={`px-4 py-2 rounded-xl font-bold transition-colors ml-auto ${
              selectedH9Indices.length === 0
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-brand-600 hover:bg-brand-700 text-white'
            }`}
          >
            {selectionSource === 'temp' 
              ? `Save selected indices (${selectedH9Indices.length})`
              : `Update selected indices (${selectedH9Indices.length})`
            }
          </button>
        </div>
      </div> 

      <div className="flex-1 relative">
        <MapContainer center={[13, 78]} zoom={9} className="h-full w-full z-0">
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <MapClickHandler />

          {regions?.map((region: any) => (
            region.h3_indices?.map((hex: string) => {
              const isSelected = selectedH9Indices.includes(hex);
              return (
                <Polygon 
                  key={`${region.code}-${hex}`} 
                  positions={getVisualHex(hex)} 
                  pathOptions={{ 
                    color: '#ffffff', 
                    weight: 0.8, 
                    fillColor: isSelected ? '#22c55e' : '#ef4444', // Green if selected, red otherwise
                    fillOpacity: isSelected ? 0.7 : 0.4 
                  }}
                  eventHandlers={{
                    click: (e) => {
                      if (isDragging) return; // Ignore clicks during drag
                      L.DomEvent.stopPropagation(e);
                      
                      // Calculate new selection
                      const newSelection = (() => {
                        const existingOnly = selectedH9Indices.filter(h => 
                          regions?.some((r: any) => r.h3_indices?.includes(h))
                        );
                        return existingOnly.includes(hex)
                          ? existingOnly.filter(h => h !== hex)
                          : [...existingOnly, hex];
                      })();
                      
                      // Validate contiguity if adding (not removing)
                      if (newSelection.length > selectedH9Indices.length || newSelection.length > 1) {
                        if (!isContiguousGroup(newSelection)) {
                          toast.error('Selection must form a single contiguous group');
                          return;
                        }
                      }
                      
                      // Clear draft selections and toggle existing region selection
                      setSelectedH9Indices(newSelection);
                      setSelectionSource('regions');
                    }
                  }}
                />
              );
            })
          ))}

          {regions?.map((region: Region) => 
            getRegionBoundary(region.h3_indices).map((polygonRings, idx) => (
              <Polygon 
                key={`black-border-${region.code}-${idx}`}
                positions={polygonRings}
                pathOptions={{ color: '#000000', weight: 8, fillOpacity: 0, interactive: false }} 
              />
            ))
          )}

          {regions?.map((region: Region) => 
            getRegionBoundary(region.h3_indices).map((polygonRings, idx) => (
              <Polygon 
                key={`color-border-${region.code}-${idx}`}
                positions={polygonRings}
                pathOptions={{ 
                  color: `yellow`,
                  weight: 4, 
                  fillOpacity: 0, 
                  interactive: false 
                }} 
              />
            ))
          )}

          {regions?.map((region: Region) => (
            <Marker 
              key={`label-${region.code}`}
              position={getRegionCenter(region.h3_indices) as [number, number]}
              icon={createLabelIcon(region.code)}
              interactive={false}
            />
          ))}

        {userLocation && (
          <Marker
            position={userLocation}
            icon={currentLocationIcon}
            interactive={false}
          />
        )}

        {restaurants?.map((restaurant) => (
          <CircleMarker
            key={restaurant.id}
            center={[restaurant.location_coordinates.lat, restaurant.location_coordinates.long]}
            radius={4}
            pathOptions={{ color: '#1d4ed8', weight: 1, fillColor: '#3b82f6', fillOpacity: 0.9 }}
          >
            <Tooltip direction="top" offset={[0, -4]} permanent={showRestaurantNames} opacity={1}>
              {restaurant.name}
            </Tooltip>
          </CircleMarker>
        ))}

          {tempHexes.map((hex) => {
            const childrenH9 = h3.cellToChildren(hex, 9);

            return (
              <React.Fragment key={hex}>
                <Polygon 
                  key={`temp-${hex}`}
                  positions={getVisualHex(hex)} 
                  pathOptions={{ color: '#3b82f6', weight: 3, fillOpacity: 0, interactive: false }}
                />
                {childrenH9.map((childHex) => {
                  const isChosen = selectedH9Indices.includes(childHex);
                  return (
                    <Polygon 
                      key={`draft-${childHex}`}
                      positions={getVisualHex(childHex)} 
                      pathOptions={{ color: '#ffffff', weight: 0.8, fillColor: isChosen ? 'yellow' : 'blue', fillOpacity: 0.4 }}
                      eventHandlers={{
                        click: (e) => {
                          if (isDragging) return; // Ignore clicks during drag
                          L.DomEvent.stopPropagation(e);
                          
                          // Calculate new selection
                          const allDraftH9: string[] = [];
                          tempHexes.forEach((parentHex) => {
                            const children = h3.cellToChildren(parentHex, 9);
                            allDraftH9.push(...children);
                          });
                          const draftOnly = selectedH9Indices.filter(h => allDraftH9.includes(h));
                          const newSelection = draftOnly.includes(childHex)
                            ? draftOnly.filter(h => h !== childHex)
                            : [...draftOnly, childHex];
                          
                          // Validate contiguity if adding (not removing)
                          if (newSelection.length > selectedH9Indices.length || newSelection.length > 1) {
                            if (!isContiguousGroup(newSelection)) {
                              toast.error('Selection must form a single contiguous group');
                              return;
                            }
                          }
                          
                          // Clear existing region selections and toggle draft selection
                          setSelectedH9Indices(newSelection);
                          setSelectionSource('temp');
                        }
                      }}
                    />
                  );
                })}
              </React.Fragment>
            );
          })}

          {isDragging && dragStart && dragEnd && (
            <Rectangle 
              bounds={[
                [Math.min(dragStart[0], dragEnd[0]), Math.min(dragStart[1], dragEnd[1])],
                [Math.max(dragStart[0], dragEnd[0]), Math.max(dragStart[1], dragEnd[1])]
              ]}
              pathOptions={{
                color: selectionMode === 'remove' ? '#ef4444' : '#3b82f6',
                weight: 2,
                fillColor: selectionMode === 'remove' ? '#ef4444' : '#3b82f6',
                fillOpacity: 0.1,
                dashArray: '5, 5'
              }}
            />
          )}
        </MapContainer>
      </div>

      {showUpdateModal && (
        <div className="fixed inset-0 z-1000 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-brand-100">
            <div className="px-6 py-4 border-b flex justify-between items-center">
              <h2 className="font-bold">Update Region Selections</h2>
              <button onClick={() => setShowUpdateModal(false)}>
                <FontAwesomeIcon icon={faTimes} />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-3">
                <p className="text-xs text-green-700 dark:text-green-300 font-medium">
                  ✓ Selected hexagons form a single contiguous group
                </p>
              </div>

              <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-4">
                <p className="text-sm text-gray-700 dark:text-gray-300">
                  You are removing <strong>{selectedH9Indices.length}</strong> hexagon{selectedH9Indices.length > 1 ? 's' : ''} from:
                </p>
                <ul className="mt-2 space-y-1">
                  {regions?.map((region: any) => {
                    const removedCount = selectedH9Indices.filter(hex => 
                      region.h3_indices?.includes(hex)
                    ).length;
                    if (removedCount === 0) return null;
                    return (
                      <li key={region.id} className="text-sm font-medium text-gray-900 dark:text-gray-100">
                        • {region.name} ({region.code}): {removedCount} hexagon{removedCount > 1 ? 's' : ''}
                      </li>
                    );
                  })}
                </ul>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Move to Region (Optional)</label>
                <select
                  className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 border rounded-xl"
                  value={targetRegionId}
                  onChange={(e) => setTargetRegionId(e.target.value)}
                >
                  <option value="">-- Delete without moving --</option>
                  {neighboringRegions.length > 0 ? (
                    neighboringRegions.map((region: any) => (
                      <option key={region.id} value={region.id}>
                        {region.name} ({region.code})
                      </option>
                    ))
                  ) : (
                    <option disabled>No neighboring regions found</option>
                  )}
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  {neighboringRegions.length > 0 
                    ? `Showing ${neighboringRegions.length} region${neighboringRegions.length > 1 ? 's' : ''} that share a border with selected hexagons`
                    : 'Selected hexagons do not share borders with any other regions'
                  }
                </p>
              </div>

              <div className="flex gap-3">
                <button 
                  type="button" 
                  onClick={() => setShowUpdateModal(false)}
                  className="flex-1 py-3 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-900 dark:text-gray-100 rounded-xl font-bold transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="button"
                  onClick={handleConfirmUpdate}
                  disabled={updateRegionIndicesMutation.isPending}
                  className="flex-1 py-3 bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {updateRegionIndicesMutation.isPending ? 'Updating...' : (targetRegionId ? 'Move Indices' : 'Remove Indices')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showAddRegionModal && (
        <div className="fixed inset-0 z-1000 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-brand-100">
            <div className="px-6 py-4 border-b flex justify-between items-center">
              <h2 className="font-bold">
                {editingRegion ? `Edit ${editingRegion.name}` : "New Area Configuration"}
              </h2>
              <button onClick={closeModal}><FontAwesomeIcon icon={faTimes} /></button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {/* Show mode selector only for new regions with neighbors */}
              {!editingRegion && hasNeighbors && (
                <div>
                  <label className="block text-sm font-medium mb-2">Action</label>
                  <select
                    className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 border rounded-xl"
                    value={creationMode}
                    onChange={(e) => {
                      setCreationMode(e.target.value as 'new' | 'existing');
                      if (e.target.value === 'new') {
                        setTargetRegionId('');
                      }
                    }}
                  >
                    <option value="new">Add New Region</option>
                    <option value="existing">Add to Existing Region</option>
                  </select>
                </div>
              )}

              {/* Show form fields only when creating new region or editing */}
              {(creationMode === 'new' || editingRegion) ? (
                <>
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

                  <FormInput 
                    label="Areas covered (shown to riders)" 
                    name="description" 
                    icon={faMapMarkedAlt} 
                    value={formData.description} 
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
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
                </>
              ) : (
                /* Show region selector when adding to existing region */
                <div>
                  <label className="block text-sm font-medium mb-2">Select Region</label>
                  <select
                    className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 border rounded-xl"
                    value={targetRegionId}
                    onChange={(e) => setTargetRegionId(e.target.value)}
                    required
                  >
                    <option value="">-- Select a neighboring region --</option>
                    {neighboringRegions.map((region: any) => (
                      <option key={region.id} value={region.id}>
                        {region.name} ({region.code})
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-gray-500 mt-1">
                    Selected hexagons will be added to this region
                  </p>
                </div>
              )}

              <div className="flex gap-3">
                {editingRegion && (
                  <button 
                    type="button" 
                    onClick={handleDelete}
                    className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-colors"
                  >
                    <FontAwesomeIcon icon={faTrash} />
                    Delete
                  </button>
                )}
                <button 
                  type="submit" 
                  disabled={addRegionMutation.isPending || addToExistingRegionMutation.isPending}
                  className="flex-1 py-3 bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {(addRegionMutation.isPending || addToExistingRegionMutation.isPending) 
                    ? 'Saving...' 
                    : editingRegion 
                      ? 'Update' 
                      : creationMode === 'existing' 
                        ? 'Add to Region' 
                        : 'Save'
                  }
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}