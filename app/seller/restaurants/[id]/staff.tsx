'use client'

import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { UserPlus, Trash2, ShieldCheck, User as UserIcon } from 'lucide-react'
import api from '@/components/request'
import { FormInput } from '@/components/formInput'
import { faEnvelope, faLock, faPhone, faUser } from '@fortawesome/free-solid-svg-icons'

type StaffRole = 'store_manager' | 'staff'

interface StaffMember {
  staff_role_id: string
  user_id: string
  name: string
  email: string
  phone: string
  role: StaffRole
}

const emptyForm = { name: '', email: '', phone: '', password: '', role: 'store_manager' as StaffRole }

function RoleBadge({ role }: { role: StaffRole }) {
  const isManager = role === 'store_manager'
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border ${
      isManager
        ? 'bg-brand-50 text-brand-700 border-brand-200 dark:bg-brand-900/20 dark:text-brand-300 dark:border-brand-800'
        : 'bg-gray-50 text-gray-600 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700'
    }`}>
      {isManager ? <ShieldCheck className="w-3 h-3" /> : <UserIcon className="w-3 h-3" />}
      {isManager ? 'Store Manager' : 'Staff'}
    </span>
  )
}

function Staff({ restaurantId }: { restaurantId: string }) {
  const queryClient = useQueryClient()
  const [showAddForm, setShowAddForm] = useState(false)
  const [form, setForm] = useState(emptyForm)

  const { data: staff, isLoading } = useQuery<StaffMember[]>({
    queryKey: ['restaurantStaff', restaurantId],
    queryFn: async () => {
      const res = await api.get(`/auth/${restaurantId}/staff`)
      return res.data
    },
  })

  const addStaffMutation = useMutation({
    mutationFn: async (payload: typeof form) => {
      const res = await api.post(`/auth/${restaurantId}/add-staff`, payload)
      return res.data
    },
    onSuccess: () => {
      toast.success('Staff member added successfully!')
      queryClient.invalidateQueries({ queryKey: ['restaurantStaff', restaurantId] })
      setForm(emptyForm)
      setShowAddForm(false)
    },
    onError: (error: any) => {
      toast.error(error?.detail || error?.message || 'Failed to add staff member')
    },
  })

  const removeStaffMutation = useMutation({
    mutationFn: async (phone: string) => {
      const res = await api.post(`/auth/${restaurantId}/remove-staff`, { phone })
      return res.data
    },
    onSuccess: () => {
      toast.success('Staff member removed successfully!')
      queryClient.invalidateQueries({ queryKey: ['restaurantStaff', restaurantId] })
    },
    onError: (error: any) => {
      toast.error(error?.detail || error?.message || 'Failed to remove staff member')
    },
  })

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name || !form.phone || !form.email || !form.password) {
      return toast.error('Please fill in all fields')
    }
    addStaffMutation.mutate(form)
  }

  const handleRemove = (member: StaffMember) => {
    if (!confirm(`Remove ${member.name || member.phone} from this restaurant?`)) return
    removeStaffMutation.mutate(member.phone)
  }

  return (
    <div className="mt-6 mb-12 bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-200 dark:border-gray-800 p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Store Managers & Staff</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400">Manage who can access and operate this restaurant.</p>
        </div>
        <button
          onClick={() => setShowAddForm((v) => !v)}
          className="flex items-center gap-2 px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-sm font-semibold transition-all"
        >
          <UserPlus className="w-4 h-4" />
          {showAddForm ? 'Cancel' : 'Add Staff'}
        </button>
      </div>

      {showAddForm && (
        <form onSubmit={handleAddStaff} className="mb-6 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-100 dark:border-gray-800 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormInput label="full name" name="name" type="text" placeholder="Staff member's name" value={form.name} onChange={handleFormChange} icon={faUser} />
            <FormInput label="phone number" name="phone" type="text" placeholder="10 digit number" value={form.phone} onChange={handleFormChange} icon={faPhone} />
            <FormInput label="email address" name="email" type="email" placeholder="email@example.com" value={form.email} onChange={handleFormChange} icon={faEnvelope} />
            <FormInput label="password" name="password" type="password" placeholder="Set a login password" value={form.password} onChange={handleFormChange} icon={faLock} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Role</label>
            <select
              name="role"
              value={form.role}
              onChange={(e) => setForm((prev) => ({ ...prev, role: e.target.value as StaffRole }))}
              className="w-full px-4 py-2 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 focus:ring-2 focus:ring-brand-500"
            >
              <option value="store_manager">Store Manager</option>
              <option value="staff">Staff</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={addStaffMutation.isPending}
            className="w-full md:w-auto px-6 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-lg text-sm font-semibold disabled:opacity-50"
          >
            {addStaffMutation.isPending ? 'Adding...' : 'Add to Restaurant'}
          </button>
        </form>
      )}

      {isLoading ? (
        <div className="py-8 text-center text-gray-400 text-sm">Loading staff...</div>
      ) : !staff || staff.length === 0 ? (
        <div className="py-8 text-center text-gray-400 text-sm">No store managers or staff added yet.</div>
      ) : (
        <div className="space-y-2">
          {staff.map((member) => (
            <div
              key={member.staff_role_id}
              className="flex items-center justify-between p-3 rounded-lg border border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50"
            >
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-medium text-gray-900 dark:text-gray-100">{member.name || 'Unnamed'}</span>
                  <RoleBadge role={member.role} />
                </div>
                <div className="text-sm text-gray-500 dark:text-gray-400">{member.phone} {member.email ? `· ${member.email}` : ''}</div>
              </div>
              <button
                onClick={() => handleRemove(member)}
                disabled={removeStaffMutation.isPending}
                className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all disabled:opacity-50"
                title="Remove from restaurant"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default Staff
