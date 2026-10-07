'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import api from '@/components/request'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faHistory, faFilter } from '@fortawesome/free-solid-svg-icons'
import { AuditLogEntry } from '@/types/auditLog'

const ENTITY_TYPES = ['restaurant', 'region', 'user', 'config', 'order', 'restaurant_order', 'table_reservation', 'menu_category']
const PAGE_SIZE = 25

function Page() {
  const [entityType, setEntityType] = useState<string>('')
  const [offset, setOffset] = useState(0)

  const { data: logs, isLoading, isError } = useQuery<AuditLogEntry[]>({
    queryKey: ['auditLogs', entityType, offset],
    queryFn: async () => {
      const response = await api.get('/admin/audit-logs', {
        params: {
          entity_type: entityType || undefined,
          offset,
          limit: PAGE_SIZE,
        },
      })
      return response.data
    },
  })

  return (
    <div className="min-h-screen p-6 bg-brand-50 dark:bg-brand-950/20 text-brand-900 dark:text-brand-50">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Audit Log</h1>
          <p className="text-brand-600 dark:text-brand-400">A record of admin actions across the platform.</p>
        </div>

        <div className="flex items-center gap-2">
          <FontAwesomeIcon icon={faFilter} className="text-brand-400" />
          <select
            className="px-3 py-2 rounded-lg border border-brand-200 dark:border-brand-800 bg-white dark:bg-brand-900/40 text-sm"
            value={entityType}
            onChange={(e) => {
              setEntityType(e.target.value)
              setOffset(0)
            }}
          >
            <option value="">All entity types</option>
            {ENTITY_TYPES.map((type) => (
              <option key={type} value={type}>{type.replace('_', ' ')}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-white dark:bg-brand-900/40 border border-brand-100 dark:border-brand-800 rounded-2xl shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-3 animate-pulse">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="h-10 bg-brand-100 dark:bg-brand-900/50 rounded-lg" />
            ))}
          </div>
        ) : isError ? (
          <p className="p-10 text-center text-red-500">Failed to load audit logs.</p>
        ) : logs && logs.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-brand-400 uppercase text-xs border-b border-brand-100 dark:border-brand-800">
                  <th className="px-4 py-3 font-semibold">Time</th>
                  <th className="px-4 py-3 font-semibold">Actor</th>
                  <th className="px-4 py-3 font-semibold">Role</th>
                  <th className="px-4 py-3 font-semibold">Action</th>
                  <th className="px-4 py-3 font-semibold">Entity</th>
                  <th className="px-4 py-3 font-semibold">Description</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id} className="border-b border-brand-50 dark:border-brand-800/60 last:border-0">
                    <td className="px-4 py-3 whitespace-nowrap text-brand-500">{new Date(log.created_at).toLocaleString()}</td>
                    <td className="px-4 py-3 font-medium">{log.actor_name || log.actor_id}</td>
                    <td className="px-4 py-3">
                      <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-brand-100 dark:bg-brand-800 text-brand-700 dark:text-brand-300">
                        {log.actor_role}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-brand-600 dark:text-brand-400">{log.action}</td>
                    <td className="px-4 py-3 text-brand-500">{log.entity_type}</td>
                    <td className="px-4 py-3">{log.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-20 text-center">
            <FontAwesomeIcon icon={faHistory} className="text-4xl text-brand-200 mb-4" />
            <p className="text-brand-500">No admin actions recorded yet.</p>
          </div>
        )}
      </div>

      <div className="flex justify-between items-center mt-4">
        <button
          onClick={() => setOffset(Math.max(0, offset - PAGE_SIZE))}
          disabled={offset === 0}
          className="px-4 py-2 rounded-lg border border-brand-200 dark:border-brand-800 text-sm font-medium disabled:opacity-40"
        >
          Previous
        </button>
        <button
          onClick={() => setOffset(offset + PAGE_SIZE)}
          disabled={!logs || logs.length < PAGE_SIZE}
          className="px-4 py-2 rounded-lg border border-brand-200 dark:border-brand-800 text-sm font-medium disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </div>
  )
}

export default Page
