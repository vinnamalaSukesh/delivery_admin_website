'use client'

import api from '@/components/request'
import { useRef, useCallback, useState } from 'react'
import { useInfiniteQuery, useMutation, useQueryClient, useQuery } from '@tanstack/react-query'

interface FoodItem {
  _id: string
  name: string
  description: string
  category: {
    id: string
    collection: string
  }
  is_veg: boolean
  is_contains_egg: boolean
  spice_level: string
  images: string[]
  tax_rate: number
  type: string
}

interface ApiResponse {
  items: FoodItem[]
  total_count: number
}

interface FoodPayload {
  name: string
  description: string
  category: string
  is_veg: boolean
  is_contains_egg: boolean
  spice_level: string
  images: string[]
  tax_rate: number
}

interface MenuCategory {
  _id: string
  name: string
}

function Page() {
  const limit = 10
  const observer = useRef<IntersectionObserver | null>(null)
  const queryClient = useQueryClient()
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [currentId, setCurrentId] = useState<string | null>(null)
  const [formData, setFormData] = useState<FoodPayload>({
    name: 'Spicy Chicken Burger',
    description: 'Crispy fried chicken patty topped with jalapeños, lettuce, cheese, and spicy mayo on a brioche bun.',
    category: 'Burgers',
    is_veg: false,
    is_contains_egg: true, // Buns or mayo often contain egg
    spice_level: 'medium',
    images: ['https://example.com/images/chicken-burger-front.jpg', 'https://example.com/images/chicken-burger-side.jpg'],
    tax_rate: 12.5
  })

  const { data: categories } = useQuery({
    queryKey: ['menu_categories'],
    queryFn: async () => {
      const res = await api.get('/food/menu_categories')
      return res.data as MenuCategory[]
    }
  })

  const { mutate: deleteItem } = useMutation({
    mutationFn: (id: string) => api.delete(`/global-catalog/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['global-catalog-food'] })
    }
  })

  const { mutate: saveItem, isPending: isSaving } = useMutation({
    mutationFn: (data: FoodPayload) => {
      if (currentId) {
        return api.put(`/global-catalog/${currentId}`, data)
      }
      return api.post('/global-catalog', data)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['global-catalog-food'] })
      setIsModalOpen(false)
    }
  })

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
  } = useInfiniteQuery({
    queryKey: ['global-catalog-food'],
    queryFn: async ({ pageParam }) => {
      const res = await api.get('/global-catalog/food', { params: { page: pageParam, limit } })
      return res.data as ApiResponse
    },
    initialPageParam: 1,
    getNextPageParam: (lastPage, allPages) => {
      const loadedItems = allPages.reduce((acc, page) => acc + page.items.length, 0)
      if (loadedItems < lastPage.total_count) {
        return allPages.length + 1
      }
      return undefined
    },
  })

  const items = data?.pages.flatMap((page) => page.items) || []

  const lastItemRef = useCallback((node: HTMLDivElement) => {
    if (isFetchingNextPage) return
    if (observer.current) observer.current.disconnect()
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasNextPage) {
        fetchNextPage()
      }
    })
    if (node) observer.current.observe(node)
  }, [isFetchingNextPage, hasNextPage, fetchNextPage])

  const handleEdit = (item: FoodItem) => {
    setCurrentId(item._id)
    setFormData({
      name: item.name,
      description: item.description,
      category: item.category.id,
      is_veg: item.is_veg,
      is_contains_egg: item.is_contains_egg,
      spice_level: item.spice_level,
      images: item.images,
      tax_rate: item.tax_rate
    })
    setIsModalOpen(true)
  }

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this item?')) {
      deleteItem(id)
    }
  }

  const handleAddNew = () => {
    setCurrentId(null)
    // setFormData({
    //   name: '',
    //   description: '',
    //   category: '',
    //   is_veg: true,
    //   is_contains_egg: false,
    //   spice_level: 'NONE',
    //   images: [],
    //   tax_rate: 0.0
    // })
    setIsModalOpen(true)
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-slate-800 dark:text-white">Global Catalog Foods</h1>
        <button onClick={handleAddNew} className="bg-brand-600 hover:bg-brand-700 text-white px-6 py-2 rounded-lg shadow transition-colors">
          Add New Item
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {items.map((item, index) => {
          const isLast = index === items.length - 1
          return (
            <div 
              key={item._id} 
              ref={isLast ? lastItemRef : null}
              className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden hover:shadow-md transition-shadow flex flex-col"
            >
              <div className="h-48 bg-slate-100 dark:bg-slate-900 relative">
                {item.images && item.images.length > 0 ? (
                  <img 
                    src={item.images[0]} 
                    alt={item.name} 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400 dark:text-slate-600">
                    <span className="text-sm">No Image</span>
                  </div>
                )}
                <div className="absolute top-2 right-2 flex gap-1">
                   {item.is_veg ? (
                      <span className="bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400 text-xs font-medium px-2.5 py-0.5 rounded border border-green-200 dark:border-green-800">Veg</span>
                    ) : (
                      <span className="bg-red-100 dark:bg-red-900/30 text-red-800 dark:text-red-400 text-xs font-medium px-2.5 py-0.5 rounded border border-red-200 dark:border-red-800">Non-Veg</span>
                    )}
                </div>
              </div>
              
              <div className="p-5 flex-1 flex flex-col">
                <h2 className="text-xl font-semibold text-slate-900 dark:text-white mb-2 line-clamp-1" title={item.name}>{item.name}</h2>
                <p className="text-slate-600 dark:text-slate-400 text-sm mb-4 line-clamp-2 flex-1" title={item.description}>
                  {item.description}
                </p>

                <div className="space-y-2 mb-4">
                  <div className="flex flex-wrap gap-2 text-xs">
                    <span className="px-2 py-1 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded">
                      Spice: <span className="font-medium capitalize">{item.spice_level}</span>
                    </span>
                    <span className="px-2 py-1 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded">
                      Tax: <span className="font-medium">{item.tax_rate}%</span>
                    </span>
                  </div>
                  {item.is_contains_egg && (
                    <div className="text-xs text-yellow-700 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-900/20 px-2 py-1 rounded inline-block">
                      Contains Egg
                    </div>
                  )}
                </div>

                <div className="flex gap-2 mt-auto pt-4 border-t border-slate-100 dark:border-slate-700">
                  <button 
                    onClick={() => handleEdit(item)}
                    className="flex-1 px-3 py-1.5 text-sm font-medium text-brand-600 dark:text-brand-400 bg-brand-50 dark:bg-brand-900/20 rounded hover:bg-brand-100 dark:hover:bg-brand-900/40 transition-colors"
                  >
                    Edit
                  </button>
                  <button 
                    onClick={() => handleDelete(item._id)}
                    className="flex-1 px-3 py-1.5 text-sm font-medium text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 rounded hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {(isLoading || isFetchingNextPage) && (
        <div className="flex justify-center items-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600"></div>
        </div>
      )}
      
      {!hasNextPage && items.length > 0 && (
        <div className="text-center py-8 text-slate-500 dark:text-slate-400 text-sm">
          You've reached the end of the list.
        </div>
      )}
      
      {!isLoading && items.length === 0 && (
        <div className="text-center py-12 text-slate-500 dark:text-slate-400">
          No items found.
        </div>
      )}

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-800 rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-xl border border-slate-200 dark:border-slate-700">
            <h2 className="text-2xl font-bold mb-4 text-slate-800 dark:text-white">{currentId ? 'Edit Item' : 'Add New Item'}</h2>
            <form onSubmit={(e) => { e.preventDefault(); saveItem(formData); }} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Name</label>
                <input
                  type="text"
                  required
                  className="mt-1 block w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white px-3 py-2 shadow-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Description</label>
                <textarea
                  required
                  className="mt-1 block w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white px-3 py-2 shadow-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                  value={formData.description}
                  onChange={e => setFormData({ ...formData, description: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Category</label>
                <select
                  required
                  className="mt-1 block w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white px-3 py-2 shadow-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                  value={formData.category}
                  onChange={e => setFormData({ ...formData, category: e.target.value })}
                >
                  <option value="">Select Category</option>
                  {categories?.map((cat) => (
                    <option key={cat._id} value={cat._id}>{cat.name}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Spice Level</label>
                  <select
                    className="mt-1 block w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white px-3 py-2 shadow-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                    value={formData.spice_level}
                    onChange={e => setFormData({ ...formData, spice_level: e.target.value })}
                  >
                    <option value="none">None</option>
                    <option value="mild">Mild</option>
                    <option value="medium">Medium</option>
                    <option value="hot">Hot</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Tax Rate (%)</label>
                  <input
                    type="number"
                    step="0.01"
                    className="mt-1 block w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white px-3 py-2 shadow-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                    value={formData.tax_rate}
                    onChange={e => setFormData({ ...formData, tax_rate: parseFloat(e.target.value) })}
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Image URL</label>
                <input
                  type="text"
                  className="mt-1 block w-full rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white px-3 py-2 shadow-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                  value={formData.images[0] || ''}
                  onChange={e => setFormData({ ...formData, images: e.target.value ? [e.target.value] : [] })}
                />
              </div>
              <div className="flex gap-4">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    className="rounded border-slate-300 dark:border-slate-600 text-brand-600 focus:ring-brand-500 bg-white dark:bg-slate-900"
                    checked={formData.is_veg}
                    onChange={e => setFormData({ ...formData, is_veg: e.target.checked })}
                  />
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Vegetarian</span>
                </label>
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    className="rounded border-slate-300 dark:border-slate-600 text-brand-600 focus:ring-brand-500 bg-white dark:bg-slate-900"
                    checked={formData.is_contains_egg}
                    onChange={e => setFormData({ ...formData, is_contains_egg: e.target.checked })}
                  />
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Contains Egg</span>
                </label>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-700 rounded-md hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors">Cancel</button>
                <button type="submit" disabled={isSaving} className="px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-md hover:bg-brand-700 disabled:opacity-50 transition-colors">{isSaving ? 'Saving...' : 'Save'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Page