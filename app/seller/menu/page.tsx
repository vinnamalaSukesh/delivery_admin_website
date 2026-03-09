'use client'

import api from "@/components/request"
import { useState, useRef, useCallback } from 'react'
import { useQuery, useMutation, useInfiniteQuery, useQueryClient } from '@tanstack/react-query'
import { uploadFile } from "@/lib/uploadFile"

interface MenuCategory {
  id: string
  collection: string
  name?: string
}

interface GlobalMenuItem {
  _id: string
  name: string
  description?: string
  category?: MenuCategory | string
  is_veg: boolean
  is_contains_egg: boolean
  spice_level: string
  images?: string[]
  tax_rate: number
  owner?: any
}

interface CatalogItem extends GlobalMenuItem {
  type: string
}

 function Page() {
  const queryClient = useQueryClient()
  
  // Import Modal State
  const [showImportModal, setShowImportModal] = useState(false)
  const [selectedCatalogIds, setSelectedCatalogIds] = useState<Set<string>>(new Set())
  const [editingItem, setEditingItem] = useState<GlobalMenuItem | null>(null)
  const [deletingItem, setDeletingItem] = useState<GlobalMenuItem | null>(null)
  const observer = useRef<IntersectionObserver | null>(null)

  const { data: menuItems = [], isLoading: loading } = useQuery({
    queryKey: ['seller-global-menu'],
    queryFn: async () => {
      const res = await api.get('/food/menu/global-menu')
      return Array.isArray(res) ? res : (res as any).data || []
    }
  })

  const {
    data: catalogData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading: isCatalogLoading
  } = useInfiniteQuery({
    queryKey: ['global-catalog'],
    queryFn: async ({ pageParam = 1 }) => {
      const res = await api.get(`/global-catalog/food`, { params: { page: pageParam, limit: 20 } })
      const data = (res as any).data || res
      return data as { items: CatalogItem[], total_count: number }
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      const loadedItems = allPages.reduce((acc, page) => acc + (page.items?.length || 0), 0)
      if (loadedItems < lastPage.total_count) {
        return allPages.length + 1
      }
      return undefined
    },
    enabled: showImportModal
  })

  const catalogItems = catalogData?.pages.flatMap(page => page.items || []) || []

  const importMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      await api.post('/food/menu/global-menu/bulk-add', ids)
    },
    onSuccess: () => {
      setShowImportModal(false)
      queryClient.invalidateQueries({ queryKey: ['seller-global-menu'] })
      setSelectedCatalogIds(new Set())
    }
  })

  const createMutation = useMutation({
    mutationFn: async (payload: any) => {
      await api.post('/food/menu/global-menu/new-item', payload)
    },
    onSuccess: () => {
      setEditingItem(null)
      queryClient.invalidateQueries({ queryKey: ['seller-global-menu'] })
    }
  })

  const updateMutation = useMutation({
    mutationFn: async (data: { id: string, payload: any }) => {
      await api.put(`/food/menu/global-menu/${data.id}`, data.payload)
    },
    onSuccess: () => {
      setEditingItem(null)
      queryClient.invalidateQueries({ queryKey: ['seller-global-menu'] })
    }
  })

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await api.delete(`/food/menu/global-menu/${id}`)
    },
    onSuccess: () => {
      setDeletingItem(null)
      queryClient.invalidateQueries({ queryKey: ['seller-global-menu'] })
    }
  })

  const openImportModal = () => {
    setSelectedCatalogIds(new Set())
    setShowImportModal(true)
  }

  const lastCatalogItemRef = useCallback((node: HTMLDivElement) => {
    if (isCatalogLoading || isFetchingNextPage) return
    if (observer.current) observer.current.disconnect()
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasNextPage) {
        fetchNextPage()
      }
    })
    if (node) observer.current.observe(node)
  }, [isCatalogLoading, isFetchingNextPage, hasNextPage, fetchNextPage])

  const handleImport = () => {
    importMutation.mutate(Array.from(selectedCatalogIds))
  }

  const toggleSelection = (id: string) => {
    const newSet = new Set(selectedCatalogIds)
    if (newSet.has(id)) {
      newSet.delete(id)
    } else {
      newSet.add(id)
    }
    setSelectedCatalogIds(newSet)
  }

  const handleAddNew = () => {
    setEditingItem({
      _id: 'new',
      name: '',
      description: '',
      category: '',
      is_veg: true,
      is_contains_egg: false,
      spice_level: 'medium',
      images: [],
      tax_rate: 0
    } as GlobalMenuItem)
  }

   return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Global Menu</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Manage your restaurant's global menu items</p>
        </div>
        <div className="flex gap-3">
        <button 
          onClick={handleAddNew}
          className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 px-4 py-2 rounded-lg shadow-sm transition-colors flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
          Add New Item
        </button>
        <button 
          onClick={openImportModal}
          className="bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-lg shadow-sm transition-colors flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
          Import from Catalog
        </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {menuItems.map((item: GlobalMenuItem, index: number) => (
            <MenuCard key={item._id} item={item} onEdit={setEditingItem} onDelete={setDeletingItem} />
          ))}
          {menuItems.length === 0 && (
            <div className="col-span-full text-center py-16 bg-slate-50 dark:bg-slate-800/50 rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-700">
              <p className="text-slate-500 dark:text-slate-400 text-lg">No items in your menu yet.</p>
              <button onClick={openImportModal} className="text-brand-600 dark:text-brand-400 font-medium mt-2 hover:underline">
                Import items from the global catalog
              </button>
            </div>
          )}
        </div>
      )}

      {showImportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-4xl max-h-[85vh] flex flex-col overflow-hidden border border-slate-200 dark:border-slate-700">
            <div className="p-5 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-900">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">Import from Global Catalog</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">Select items to add to your menu</p>
              </div>
              <button onClick={() => setShowImportModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-1 rounded-full hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-5 bg-slate-50/50 dark:bg-slate-900/50">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {catalogItems.map((item, index) => {
                    const isLast = index === catalogItems.length - 1
                    const isSelected = selectedCatalogIds.has(item._id)
                    return (
                        <div 
                            key={item._id} 
                            ref={isLast ? lastCatalogItemRef : null}
                            onClick={() => toggleSelection(item._id)}
                            className={`
                              relative border rounded-xl p-4 flex gap-4 cursor-pointer transition-all duration-200
                              ${isSelected 
                                ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20 ring-1 ring-brand-500 dark:ring-brand-400' 
                                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-brand-300 dark:hover:border-brand-700 hover:shadow-sm'}
                            `}
                        >
                            <div className="pt-1">
                                <div className={`w-5 h-5 rounded border flex items-center justify-center transition-colors ${isSelected ? 'bg-brand-600 border-brand-600' : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700'}`}>
                                  {isSelected && <svg className="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                                </div>
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex justify-between items-start gap-2">
                                    <h3 className="font-semibold text-slate-900 dark:text-white truncate">{item.name}</h3>
                                    <Badge type={item.is_veg ? 'veg' : item.is_contains_egg ? 'egg' : 'non-veg'} />
                                </div>
                                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 h-10">{item.description}</p>
                                <div className="mt-3 flex items-center gap-3 text-xs font-medium text-slate-600 dark:text-slate-300">
                                    <span className="flex items-center gap-1 bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded">
                                      🌶️ {item.spice_level || 'None'}
                                    </span>
                                    <span className="flex items-center gap-1 bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded">
                                      Tax: {item.tax_rate}%
                                    </span>
                                </div>
                            </div>
                        </div>
                    )
                })}
              </div>
              {(isCatalogLoading || isFetchingNextPage) && (
                <div className="text-center py-6">
                  <div className="inline-block animate-spin rounded-full h-6 w-6 border-b-2 border-brand-600"></div>
                </div>
              )}
              {!hasNextPage && catalogItems.length > 0 && (
                <div className="text-center py-6 text-slate-400 text-sm">End of catalog</div>
              )}
            </div>

            <div className="p-5 border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 flex justify-between items-center">
              <div className="text-sm text-slate-600 dark:text-slate-300">
                {selectedCatalogIds.size} items selected
              </div>
              <div className="flex gap-3">
                <button 
                  onClick={() => setShowImportModal(false)}
                  className="px-5 py-2.5 text-slate-700 dark:text-slate-200 font-medium hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleImport}
                  disabled={selectedCatalogIds.size === 0 || importMutation.isPending}
                  className="px-5 py-2.5 bg-brand-600 text-white font-medium rounded-lg hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
                >
                  {importMutation.isPending ? 'Importing...' : 'Add Selected Items'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {editingItem && (
        <EditModal 
          item={editingItem} 
          onClose={() => setEditingItem(null)} 
          onSave={(id, payload) => {
            if (id === 'new') {
              createMutation.mutate(payload)
            } else {
              updateMutation.mutate({ id, payload })
            }
          }}
          isSaving={editingItem._id === 'new' ? createMutation.isPending : updateMutation.isPending}
        />
      )}

      {deletingItem && (
        <DeleteConfirmationModal
          item={deletingItem}
          onClose={() => setDeletingItem(null)}
          onConfirm={() => deleteMutation.mutate(deletingItem._id)}
          isDeleting={deleteMutation.isPending}
        />
      )}
    </div>
  )
}

function MenuCard({ item, onEdit, onDelete }: { item: GlobalMenuItem, onEdit: (item: GlobalMenuItem) => void, onDelete: (item: GlobalMenuItem) => void }) {
  return (
    <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-all duration-200 group">
      <div className="h-48 bg-slate-100 dark:bg-slate-900 relative overflow-hidden">
        {item.images && item.images.length > 0 ? (
          <img src={item.images[0]} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-300 dark:text-slate-600">
            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
          </div>
        )}
        <div className="absolute top-3 left-3 flex gap-2">
          <button 
            onClick={(e) => {
              e.stopPropagation()
              onEdit(item)
            }}
            className="p-2 bg-white/90 dark:bg-slate-800/90 rounded-full shadow-sm hover:bg-white dark:hover:bg-slate-700 transition-colors text-slate-700 dark:text-slate-200"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
          </button>
          <button 
            onClick={(e) => {
              e.stopPropagation()
              onDelete(item)
            }}
            className="p-2 bg-white/90 dark:bg-slate-800/90 rounded-full shadow-sm hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors text-red-600 dark:text-red-400"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
          </button>
        </div>
        <div className="absolute top-3 right-3">
             <Badge type={item.is_veg ? 'veg' : item.is_contains_egg ? 'egg' : 'non-veg'} />
        </div>
      </div>
      <div className="p-5">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white line-clamp-1 mb-1">{item.name}</h3>
        <p className="text-slate-500 dark:text-slate-400 text-sm mb-4 line-clamp-2 h-10">{item.description}</p>
        
        <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-700">
            <div className="flex gap-2">
                <span className="text-xs font-medium px-2 py-1 bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400 rounded border border-orange-100 dark:border-orange-800 capitalize">
                    {item.spice_level || 'Normal'}
                </span>
            </div>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Tax: {item.tax_rate}%
            </span>
        </div>
      </div>
    </div>
  )
}

function Badge({ type }: { type: 'veg' | 'egg' | 'non-veg' }) {
    if (type === 'veg') {
        return (
            <span className="bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 text-[10px] font-bold px-2 py-1 rounded border border-green-200 dark:border-green-800 flex items-center gap-1 shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-green-600 dark:bg-green-400"></span> VEG
            </span>
        )
    }
    if (type === 'egg') {
        return (
            <span className="bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400 text-[10px] font-bold px-2 py-1 rounded border border-yellow-200 dark:border-yellow-800 flex items-center gap-1 shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-yellow-600 dark:bg-yellow-400"></span> EGG
            </span>
        )
    }
    return (
        <span className="bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 text-[10px] font-bold px-2 py-1 rounded border border-red-200 dark:border-red-800 flex items-center gap-1 shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-red-600 dark:bg-red-400"></span> NON-VEG
        </span>
    )
}

function EditModal({ item, onClose, onSave, isSaving }: { item: GlobalMenuItem, onClose: () => void, onSave: (id: string, data: any) => void, isSaving: boolean }) {
  const isNew = item._id === 'new'
  const [formData, setFormData] = useState({
    name: item.name,
    description: item.description || '',
    category: typeof item.category === 'object' ? (item.category as any).id : item.category || '',
    is_veg: item.is_veg,
    is_contains_egg: item.is_contains_egg,
    spice_level: item.spice_level || 'medium',
    images: item.images || [],
    tax_rate: item.tax_rate
  })

  const { data: categories = [] } = useQuery({
    queryKey: ['menu-categories'],
    queryFn: async () => {
      const res = await api.get('/food/menu_categories')
      return Array.isArray(res) ? res : (res as any).data || []
    }
  })

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      try {
        const url = await uploadFile(file)
        setFormData(prev => ({ ...prev, images: [...prev.images, url] }))
      } catch (err) {
        console.error('Upload failed', err)
      }
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden border border-slate-200 dark:border-slate-700">
        <div className="p-5 border-b border-slate-200 dark:border-slate-700 flex justify-between items-center bg-slate-50 dark:bg-slate-900">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">{isNew ? 'Add New Item' : 'Edit Item'}</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Name</label>
            <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full rounded-lg border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Description</label>
            <textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full rounded-lg border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white" rows={3} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Category</label>
            <select value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full rounded-lg border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white">
              <option value="">Select Category</option>
              {categories.map((cat: any) => (
                <option key={cat._id} value={cat._id}>{cat.name}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Spice Level</label>
              <select value={formData.spice_level} onChange={e => setFormData({...formData, spice_level: e.target.value})} className="w-full rounded-lg border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white">
                {['low', 'medium', 'high', 'very_high'].map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Tax Rate (%)</label>
              <input type="number" value={formData.tax_rate} onChange={e => setFormData({...formData, tax_rate: parseFloat(e.target.value)})} className="w-full rounded-lg border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white" />
            </div>
          </div>
          <div className="flex gap-6">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={formData.is_veg} onChange={e => setFormData({...formData, is_veg: e.target.checked})} className="rounded border-slate-300 text-brand-600 focus:ring-brand-500" />
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Vegetarian</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={formData.is_contains_egg} onChange={e => setFormData({...formData, is_contains_egg: e.target.checked})} className="rounded border-slate-300 text-brand-600 focus:ring-brand-500" />
              <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Contains Egg</span>
            </label>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Images</label>
            <div className="grid grid-cols-4 gap-4">
              {formData.images.map((img, idx) => (
                <div key={idx} className="relative aspect-square rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 group">
                  <img src={img} alt="" className="w-full h-full object-cover" />
                  <button onClick={() => setFormData(p => ({...p, images: p.images.filter((_, i) => i !== idx)}))} className="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                  </button>
                </div>
              ))}
              <label className="aspect-square rounded-lg border-2 border-dashed border-slate-300 dark:border-slate-600 flex flex-col items-center justify-center cursor-pointer hover:border-brand-500 dark:hover:border-brand-400 transition-colors">
                <svg className="w-6 h-6 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
                <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
              </label>
            </div>
          </div>
        </div>

        <div className="p-5 border-t border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-slate-700 dark:text-slate-200 font-medium hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors">Cancel</button>
          <button 
            onClick={() => onSave(item._id, formData)}
            disabled={isSaving}
            className="px-4 py-2 bg-brand-600 text-white font-medium rounded-lg hover:bg-brand-700 disabled:opacity-50 transition-colors"
          >
            {isSaving ? (isNew ? 'Creating...' : 'Updating...') : (isNew ? 'Create Item' : 'Update Item')}
          </button>
        </div>
      </div>
    </div>
  )
}

function DeleteConfirmationModal({ item, onClose, onConfirm, isDeleting }: { item: GlobalMenuItem, onClose: () => void, onConfirm: () => void, isDeleting: boolean }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-md p-6 border border-slate-200 dark:border-slate-700">
        <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Delete Item</h3>
        <p className="text-slate-600 dark:text-slate-300 mb-6">
          Are you sure you want to delete <span className="font-semibold">{item.name}</span>? This action cannot be undone.
        </p>
        <div className="flex justify-end gap-3">
          <button onClick={onClose} className="px-4 py-2 text-slate-700 dark:text-slate-200 font-medium hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors">Cancel</button>
          <button 
            onClick={onConfirm}
            disabled={isDeleting}
            className="px-4 py-2 bg-red-600 text-white font-medium rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors"
          >
            {isDeleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default Page