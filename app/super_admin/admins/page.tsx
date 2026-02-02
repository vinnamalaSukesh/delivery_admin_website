'use client'

import { useState } from 'react'
import { FormInput } from "@/components/formInput"
import api from "@/components/request"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { faUser, faEnvelope, faPhone, faLock, faPlus, faTimes, faUserShield,faAddressCard } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { AdminUser } from '@/types/region'


function Page() {
  const queryClient = useQueryClient()
  const [showAddModal, setShowAddModal] = useState(false)
  
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', password: ''});

  const { data: admins, isLoading } = useQuery({
    queryKey: ['admins'],
    queryFn: async () => {
      const response = await api.get('/admin/admins')
      return response as unknown as AdminUser[]
    },
  })

  const addAdminMutation = useMutation({
    mutationFn: async (newAdmin: typeof formData) => {
      const response = await api.post('/admin/admin', newAdmin)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admins'] })
      setShowAddModal(false)
      setFormData({ name: '', email: '', phone: '', password: '' })
    },
  })

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    addAdminMutation.mutate(formData)
  }
  console.log(admins)
  return (
    <div className="min-h-screen p-6 bg-brand-50 dark:bg-brand-950/20 text-brand-900 dark:text-brand-50">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">System Admins</h1>
          <p className="text-brand-600 dark:text-brand-400">Manage administrative access and system permissions.</p>
        </div>
        
        <button 
          onClick={() => setShowAddModal(true)}
          className="flex items-center justify-center gap-2 px-6 py-3 bg-brand-600 hover:bg-brand-700 text-white rounded-xl shadow-lg transition-all active:scale-95 font-semibold"
        >
          <FontAwesomeIcon icon={faPlus} />
          <span>Add New Admin</span>
        </button>
      </div>

      {/* Admin Cards Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse">
           {[1, 2, 3].map((i) => (
             <div key={i} className="h-40 bg-brand-100 dark:bg-brand-900/50 rounded-2xl" />
           ))}
        </div>
      ) : (
        <div className="flex flex-wrap items-start justify-start gap-6">
          {admins?.map((admin, idx) => (
            <div key={idx} className="group p-5 bg-white dark:bg-brand-900/40 border border-brand-100 dark:border-brand-800 rounded-2xl shadow-sm hover:shadow-md transition-all">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-brand-100 dark:bg-brand-800 rounded-full flex items-center justify-center text-brand-600 dark:text-brand-300">
                  <FontAwesomeIcon icon={faUserShield} size="lg" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">{admin.name}</h3>
                  <p className="text-sm text-brand-500">{admin.email}</p>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-brand-50 dark:border-brand-800 flex items-center gap-2 text-sm text-brand-600 dark:text-brand-400">
                <FontAwesomeIcon icon={faPhone} className="opacity-70" />
                <span>{admin.phone}</span>
              </div>
            </div>
          ))}

          {!admins?.length && !isLoading && (
            <div className="col-span-full py-20 text-center border-2 border-dashed border-brand-200 dark:border-brand-800 rounded-3xl">
               <FontAwesomeIcon icon={faAddressCard} className="text-4xl text-brand-200 mb-4" />
               <p className="text-brand-500">No admins found. Click &quot;Add New Admin&quot; to get started.</p>
            </div>
          )}
        </div>
      )}

      {/* Add Admin Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-brand-950/60 backdrop-blur-sm">
          <div className="relative w-full max-w-md bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-brand-100 dark:border-brand-800 overflow-hidden">
            
            <div className="px-6 py-4 border-b border-brand-100 dark:border-brand-800 flex justify-between items-center bg-brand-50/50 dark:bg-brand-950/30">
              <h2 className="text-xl font-bold">New Administrator</h2>
              <button onClick={() => setShowAddModal(false)} className="text-brand-400 hover:text-brand-600 transition-colors">
                <FontAwesomeIcon icon={faTimes} size="lg" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <FormInput 
                label="Full Name"
                name="name"
                icon={faUser}
                placeholder="John Doe"
                value={formData.name}
                onChange={handleInputChange}
              />
              
              <FormInput 
                label="Email Address"
                name="email"
                type="email"
                icon={faEnvelope}
                placeholder="john@company.com"
                value={formData.email}
                onChange={handleInputChange}
              />

              <FormInput 
                label="Phone Number"
                name="phone"
                icon={faPhone}
                placeholder="+1 234 567 890"
                value={formData.phone}
                onChange={handleInputChange}
              />

              <FormInput 
                label="Access Password"
                name="password"
                type="password"
                icon={faLock}
                placeholder="••••••••"
                value={formData.password}
                onChange={handleInputChange}
              />

              <div className="flex gap-3 pt-6">
                <button 
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-4 py-2.5 border border-brand-200 dark:border-brand-700 rounded-xl hover:bg-brand-50 dark:hover:bg-brand-800 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  disabled={addAdminMutation.isPending}
                  className="flex-1 px-4 py-2.5 bg-brand-600 text-white rounded-xl hover:bg-brand-700 shadow-md transition-all font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {addAdminMutation.isPending ? 'Creating...' : 'Create Admin'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Page