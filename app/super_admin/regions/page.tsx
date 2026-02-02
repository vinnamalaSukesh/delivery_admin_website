'use client'

import { useState } from 'react'
import { FormInput } from '@/components/formInput'
import { faMapMarkedAlt, faCode, faMapPin, faPlus, faTimes,faGlobeAmericas } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import api from '@/components/request'
import { toast } from 'sonner'
import { Region, AdminUser } from '../../../types/region'

export default function RegionsPage() {
  const [showAddRegionModal, setShowAddRegionModal] = useState(false)
  const queryClient = useQueryClient()
  const [formData, setFormData] = useState({
    name: 'Mumbai South',
    code: 'MUM-S',
    pincodes: '400001, 400005, 400021, 400025',
    admins: '',
    is_active: true
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const { data: admins, isLoading } = useQuery({
    queryKey: ['admins'],
    queryFn: async () => {
      const response = await api.get('/admin/admins')
      return response as unknown as AdminUser[]
    },
  })

  const { data: regions } = useQuery({
    queryKey: ['regions'],
    queryFn: async () => {
      const response = await api.get('/admin/regions')
      return response as unknown as Region[]
    },
  })

  const addRegionMutation = useMutation({
    mutationFn: async (newRegion: Region) => {
      const res = await api.post('/admin/region', newRegion)
      return res
    },
    onSuccess: (data) => {
      toast.success('Region added successfully!')
      queryClient.invalidateQueries({ queryKey: ['regions'] });
    }
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    const newRegion: Region = {
      name: formData.name,
      code: formData.code,
      pincodes: formData.pincodes.split(',').map(p => p.trim()).filter(p => p !== ''),
      admins: formData.admins.split(',').map(a => a.trim()).filter(a => a !== ''),
      is_active: formData.is_active
    }
    addRegionMutation.mutate(newRegion)
    setShowAddRegionModal(false)
    setFormData({ name: '', code: '', pincodes: '', admins: '', is_active: true })
  }

  return (
    <div className="min-h-screen p-6 bg-brand-50 dark:bg-gray-950/20 text-brand-900 dark:text-brand-50">
      
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Regions Management</h1>
          <p className="text-brand-600 dark:text-brand-400">Manage service areas, pincodes, and regional admins.</p>
        </div>
        
        <button 
          onClick={() => setShowAddRegionModal(true)}
          className="flex items-center justify-center gap-2 px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl shadow-lg transition-all active:scale-95"
        >
          <FontAwesomeIcon icon={faPlus} />
          <span>Add New Region</span>
        </button>
      </div>

      {/* Regions Grid / Empty State */}
      {regions?.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-brand-200 dark:border-brand-800 rounded-3xl">
          <div className="w-16 h-16 bg-brand-100 dark:bg-brand-900 flex items-center justify-center rounded-full mb-4">
            <FontAwesomeIcon icon={faGlobeAmericas} className="text-2xl text-brand-500" />
          </div>
          <h3 className="text-xl font-semibold">No Regions Found</h3>
          <p className="text-brand-500 mb-6">Start by creating your first operating region.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {regions?.map((region, idx) => (
            <div key={idx} className="p-5 bg-white dark:bg-brand-900/40 border border-brand-100 dark:border-brand-800 rounded-2xl shadow-sm">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-bold">{region.name}</h3>
                  <span className="text-xs font-mono bg-brand-100 dark:bg-brand-800 px-2 py-1 rounded text-brand-700 dark:text-brand-300">
                    {region.code}
                  </span>
                </div>
                <div className={`h-2.5 w-2.5 rounded-full ${region.is_active ? 'bg-green-500' : 'bg-red-500'}`} />
              </div>
              <div className="space-y-2 text-sm">
                <p className="text-brand-600 dark:text-brand-400">
                  <span className="font-medium">Pincodes:</span> {region.pincodes.length} areas
                </p>
                <p className="text-brand-600 dark:text-brand-400">
                  <span className="font-medium">Admins:</span> {region.admins.join(', ')}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Region Modal */}
      {showAddRegionModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-950/40 backdrop-blur-sm">
          <div className="relative w-full max-w-lg bg-white dark:bg-gray-900 rounded-2xl shadow-2xl overflow-hidden border border-brand-100 dark:border-brand-800 animate-in fade-in zoom-in duration-200">
            
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-brand-100 dark:border-brand-800 flex justify-between items-center bg-brand-50/50 dark:bg-brand-950/20">
              <h2 className="text-xl font-bold">Add New Region</h2>
              <button onClick={() => setShowAddRegionModal(false)} className="text-brand-400 hover:text-brand-600">
                <FontAwesomeIcon icon={faTimes} size="lg" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormInput 
                  label="Region Name"
                  name="name"
                  icon={faMapMarkedAlt}
                  placeholder="e.g. Mumbai North"
                  value={formData.name}
                  onChange={handleInputChange}
                />
                <FormInput 
                  label="Region Code"
                  name="code"
                  icon={faCode}
                  placeholder="e.g. MUM-N"
                  value={formData.code}
                  onChange={handleInputChange}
                />
              </div>

              <FormInput 
                label="Pincodes (Comma separated)"
                name="pincodes"
                icon={faMapPin}
                placeholder="400001, 400002..."
                value={formData.pincodes}
                onChange={handleInputChange}
              />

              <select
                name="admins"
                multiple
                value={formData.admins.split(',').map(a => a.trim())}
                onChange={(e) => {
                  const selectedOptions = Array.from(e.target.selectedOptions).map(option => option.value)
                  setFormData(prev => ({
                    ...prev,
                    admins: selectedOptions.join(', ')
                  }))
                }}
                className="w-full px-4 py-2.5 bg-white dark:bg-brand-900/50 border border-brand-200 dark:border-brand-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 text-brand-900 dark:text-brand-50"
              >
                <option value="" disabled>Select Admins</option>
                {admins?.map((admin) => (
                  <option key={admin.email} value={admin.id}>
                    {admin.name} ({admin.email})
                  </option>
                ))}
              </select>

              {/* Status Toggle */}
              <div className="flex items-center gap-3 py-2">
                <input 
                  type="checkbox" 
                  id="is_active"
                  name="is_active"
                  checked={formData.is_active}
                  onChange={handleInputChange}
                  className="w-5 h-5 accent-brand-600 rounded"
                />
                <label htmlFor="is_active" className="text-sm font-medium cursor-pointer">
                  Set Region as Active
                </label>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4">
                <button 
                  type="button"
                  onClick={() => setShowAddRegionModal(false)}
                  className="flex-1 px-4 py-2.5 border border-brand-200 dark:border-brand-700 rounded-xl hover:bg-brand-50 dark:hover:bg-brand-800 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 px-4 py-2.5 bg-brand-600 text-white rounded-xl hover:bg-brand-700 shadow-md transition-all font-semibold"
                >
                  Save Region
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}