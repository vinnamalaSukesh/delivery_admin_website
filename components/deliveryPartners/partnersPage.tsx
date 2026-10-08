'use client'

import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import api from '@/components/request'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faBiking, faXmark } from '@fortawesome/free-solid-svg-icons'
import {
  OnboardingStatus, PartnerDetail, PartnerList, PartnerRow,
  RESUBMIT_FIELDS, STATUS_LABELS,
} from '@/types/deliveryPartner'
import { Region } from '@/types/region'

const PAGE_SIZE = 20
const STATUSES = Object.keys(STATUS_LABELS) as OnboardingStatus[]
const REVIEWABLE: OnboardingStatus[] = ['submitted', 'under_review']

const STATUS_STYLE: Record<OnboardingStatus, string> = {
  pending_details: 'bg-gray-100 text-gray-700',
  submitted: 'bg-blue-100 text-blue-700',
  under_review: 'bg-amber-100 text-amber-700',
  approved: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
  resubmission_required: 'bg-orange-100 text-orange-700',
  suspended: 'bg-purple-100 text-purple-700',
}

const errorMessage = (e: any, fallback: string) => e?.response?.data?.detail || e?.detail || e?.message || fallback

function StatusBadge({ status }: { status: OnboardingStatus }) {
  return <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${STATUS_STYLE[status]}`}>{STATUS_LABELS[status]}</span>
}

function Field({ label, value }: { label: string; value?: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs uppercase text-brand-400 font-semibold">{label}</p>
      <p className="text-sm break-words">{value || <span className="text-brand-300">—</span>}</p>
    </div>
  )
}

function Photo({ label, url }: { label: string; url?: string | null }) {
  return (
    <div>
      <p className="text-xs uppercase text-brand-400 font-semibold mb-1">{label}</p>
      {url ? (
        <a href={url} target="_blank" rel="noreferrer">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={url} alt={label} className="h-28 w-40 object-cover rounded-lg border border-brand-100 dark:border-brand-800" />
        </a>
      ) : (
        <p className="text-sm text-brand-300">Not uploaded</p>
      )}
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mb-6">
      <h3 className="text-sm font-bold mb-3 text-brand-600 dark:text-brand-300">{title}</h3>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">{children}</div>
    </div>
  )
}

function DetailModal({ id, isSuperAdmin, onClose }: { id: string; isSuperAdmin: boolean; onClose: () => void }) {
  const queryClient = useQueryClient()
  const [mode, setMode] = useState<null | 'reject' | 'resubmit' | 'suspend' | 'reassign'>(null)
  const [reason, setReason] = useState('')
  const [docs, setDocs] = useState<string[]>([])
  const [regionId, setRegionId] = useState('')

  const { data, isLoading } = useQuery<PartnerDetail>({
    queryKey: ['deliveryPartner', id],
    queryFn: async () => (await api.get(`/admin/delivery-partners/${id}`)).data,
  })

  const { data: regions } = useQuery<Region[]>({
    queryKey: ['regions'],
    queryFn: async () => (await api.get('/admin/regions')).data,
    enabled: isSuperAdmin,
  })

  const act = useMutation({
    mutationFn: async (req: { method: 'put' | 'post'; path: string; body?: object; success: string }) =>
      (await api[req.method](`/admin/delivery-partners/${id}/${req.path}`, req.body)).data,
    onSuccess: (res, req) => {
      // Approve returns 200 even when the gateway call failed - surface that instead of a plain success.
      if (res?.error || res?.payout_account_error) toast.warning(`${req.success}, but payout account failed: ${res.error || res.payout_account_error}`)
      else toast.success(req.success)
      queryClient.invalidateQueries({ queryKey: ['deliveryPartner', id] })
      queryClient.invalidateQueries({ queryKey: ['deliveryPartners'] })
      setMode(null)
      setReason('')
      setDocs([])
    },
    onError: (e: any, req) => toast.error(errorMessage(e, `Failed: ${req.success}`)),
  })

  const status = data?.onboarding_status
  const busy = act.isPending

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div
        className="bg-white dark:bg-brand-950 text-brand-900 dark:text-brand-50 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold">{data?.name || data?.partner || 'Delivery partner'}</h2>
            {status && <div className="mt-1"><StatusBadge status={status} /></div>}
          </div>
          <button onClick={onClose} aria-label="Close"><FontAwesomeIcon icon={faXmark} /></button>
        </div>

        {isLoading || !data ? (
          <p className="py-10 text-center text-brand-400">Loading…</p>
        ) : (
          <>
            {data.rejection_reason && <p className="mb-4 text-sm text-red-600">Rejected: {data.rejection_reason}</p>}
            {data.suspension_reason && <p className="mb-4 text-sm text-purple-600">Suspended: {data.suspension_reason}</p>}
            {data.resubmission_documents.length > 0 && (
              <p className="mb-4 text-sm text-orange-600">
                Asked to fix: {data.resubmission_documents.join(', ')}{data.resubmission_note ? ` — ${data.resubmission_note}` : ''}
              </p>
            )}
            {data.missing_fields.length > 0 && <p className="mb-4 text-sm text-amber-600">Incomplete: {data.missing_fields.join(', ')}</p>}
            {data.expired_fields.length > 0 && <p className="mb-4 text-sm text-red-600">Expired: {data.expired_fields.join(', ')}</p>}

            <Section title="Personal">
              <Field label="Phone" value={data.partner} />
              <Field label="City" value={data.city} />
              <Field label="Region" value={regions?.find((r) => r.id === data.region_id)?.name || data.region_id || 'Unassigned'} />
              <Field label="Address" value={data.kyc_address && `${data.kyc_address.address_line}, ${data.kyc_address.city}, ${data.kyc_address.state} ${data.kyc_address.pincode}`} />
              <Field label="Emergency contact" value={data.emergency_contact && `${data.emergency_contact.name} · ${data.emergency_contact.phone}`} />
              <Photo label="Selfie" url={data.selfie_photo} />
            </Section>
            <Section title="ID">
              <Field label="Aadhaar" value={data.aadhaar_number} />
              <Field label="PAN" value={data.pan_number} />
              <Photo label="Aadhaar photo" url={data.aadhaar_photo} />
              <Photo label="PAN photo" url={data.pan_photo} />
            </Section>
            <Section title="Vehicle">
              <Field label="Type" value={data.vehicle_type} />
              <Field label="Registration" value={data.vehicle_number} />
              <Photo label="RC photo" url={data.rc_photo} />
            </Section>
            <Section title="Driving licence">
              <Field label="Number" value={data.driving_license_number} />
              <Field label="Expiry" value={data.driving_license_expiry && new Date(data.driving_license_expiry).toLocaleDateString()} />
              <span />
              <Photo label="Front" url={data.driving_license} />
              <Photo label="Back" url={data.driving_license_back} />
            </Section>
            <Section title="Insurance">
              <Field label="Expiry" value={data.vehicle_insurance_expiry && new Date(data.vehicle_insurance_expiry).toLocaleDateString()} />
              <Photo label="Policy" url={data.insurance_photo} />
            </Section>
            <Section title="Bank & payouts">
              <Field label="Account holder" value={data.bank?.account_holder_name} />
              <Field label="Account number" value={data.bank?.account_number} />
              <Field label="IFSC" value={data.bank?.ifsc_code} />
              <Field label="UPI" value={data.bank?.upi_id} />
              <Field label="Payout account" value={data.payout_account_status.replace('_', ' ')} />
              {data.payout_account_error && <Field label="Gateway error" value={<span className="text-red-600">{data.payout_account_error}</span>} />}
            </Section>

            {mode && (
              <div className="mb-4 p-4 rounded-xl border border-brand-200 dark:border-brand-800">
                {mode === 'resubmit' && (
                  <div className="flex flex-wrap gap-2 mb-3">
                    {RESUBMIT_FIELDS.map((f) => (
                      <label key={f.key} className="text-xs flex items-center gap-1 px-2 py-1 rounded-full border border-brand-200 dark:border-brand-800">
                        <input
                          type="checkbox"
                          checked={docs.includes(f.key)}
                          onChange={(e) => setDocs(e.target.checked ? [...docs, f.key] : docs.filter((d) => d !== f.key))}
                        />
                        {f.label}
                      </label>
                    ))}
                  </div>
                )}
                {mode === 'reassign' ? (
                  <select className="w-full px-3 py-2 rounded-lg border border-brand-200 dark:border-brand-800 bg-transparent text-sm" value={regionId} onChange={(e) => setRegionId(e.target.value)}>
                    <option value="">Select region</option>
                    {regions?.filter((r) => r.is_active).map((r) => <option key={r.id} value={r.id}>{r.name} ({r.code})</option>)}
                  </select>
                ) : (
                  <textarea
                    className="w-full px-3 py-2 rounded-lg border border-brand-200 dark:border-brand-800 bg-transparent text-sm"
                    rows={2}
                    placeholder={mode === 'resubmit' ? 'Note to the rider (optional)' : 'Reason'}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                  />
                )}
                <div className="flex gap-2 mt-3">
                  <button
                    disabled={busy || (mode === 'reassign' ? !regionId : mode === 'resubmit' ? docs.length === 0 : !reason.trim())}
                    className="px-4 py-2 rounded-lg bg-brand-600 text-white text-sm font-medium disabled:opacity-40"
                    onClick={() => {
                      if (mode === 'reject') act.mutate({ method: 'put', path: 'kyc/reject', body: { reason }, success: 'Application rejected' })
                      if (mode === 'suspend') act.mutate({ method: 'put', path: 'suspend', body: { reason }, success: 'Partner suspended' })
                      if (mode === 'resubmit') act.mutate({ method: 'put', path: 'kyc/resubmission', body: { documents: docs, note: reason || undefined }, success: 'Resubmission requested' })
                      if (mode === 'reassign') act.mutate({ method: 'put', path: 'reassign', body: { region_id: regionId }, success: 'Region reassigned' })
                    }}
                  >
                    Confirm
                  </button>
                  <button className="px-4 py-2 rounded-lg border border-brand-200 dark:border-brand-800 text-sm" onClick={() => setMode(null)}>Cancel</button>
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {status === 'submitted' && (
                <button disabled={busy} className="px-4 py-2 rounded-lg border border-brand-300 text-sm font-medium" onClick={() => act.mutate({ method: 'put', path: 'review', success: 'Review started' })}>Start review</button>
              )}
              {(status && (REVIEWABLE.includes(status) || (isSuperAdmin && status === 'rejected'))) && (
                <button disabled={busy} className="px-4 py-2 rounded-lg bg-green-600 text-white text-sm font-medium" onClick={() => act.mutate({ method: 'put', path: 'kyc/approve', success: 'Partner approved' })}>Approve</button>
              )}
              {status && REVIEWABLE.includes(status) && (
                <>
                  <button disabled={busy} className="px-4 py-2 rounded-lg border border-orange-400 text-orange-600 text-sm font-medium" onClick={() => setMode('resubmit')}>Request changes</button>
                  <button disabled={busy} className="px-4 py-2 rounded-lg border border-red-400 text-red-600 text-sm font-medium" onClick={() => setMode('reject')}>Reject</button>
                </>
              )}
              {status === 'approved' && (
                <>
                  <button disabled={busy} className="px-4 py-2 rounded-lg border border-purple-400 text-purple-600 text-sm font-medium" onClick={() => setMode('suspend')}>Suspend</button>
                  {data.payout_account_status !== 'created' && (
                    <button disabled={busy} className="px-4 py-2 rounded-lg border border-brand-300 text-sm font-medium" onClick={() => act.mutate({ method: 'post', path: 'payout-account/retry', success: 'Payout account retried' })}>Retry payout account</button>
                  )}
                </>
              )}
              {status === 'suspended' && (
                <button disabled={busy} className="px-4 py-2 rounded-lg bg-green-600 text-white text-sm font-medium" onClick={() => act.mutate({ method: 'put', path: 'reinstate', success: 'Partner reinstated' })}>Reinstate</button>
              )}
              {isSuperAdmin && (
                <button disabled={busy} className="px-4 py-2 rounded-lg border border-brand-300 text-sm font-medium" onClick={() => setMode('reassign')}>Reassign region</button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default function PartnersPage({ isSuperAdmin }: { isSuperAdmin: boolean }) {
  const [status, setStatus] = useState<OnboardingStatus | ''>('submitted')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState<string | null>(null)

  const { data, isLoading, isError } = useQuery<PartnerList>({
    queryKey: ['deliveryPartners', status, page],
    queryFn: async () => (await api.get('/admin/delivery-partners', { params: { status: status || undefined, page, limit: PAGE_SIZE } })).data,
  })

  const { data: regions } = useQuery<Region[]>({
    queryKey: ['regions'],
    queryFn: async () => (await api.get('/admin/regions')).data,
    enabled: isSuperAdmin,
  })
  const regionName = (p: PartnerRow) => regions?.find((r) => r.id === p.region_id)?.name || (p.region_id ? '…' : 'Unassigned')

  return (
    <div className="min-h-screen p-6 bg-brand-50 dark:bg-brand-950/20 text-brand-900 dark:text-brand-50">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Delivery Partners</h1>
        <p className="text-brand-600 dark:text-brand-400">
          {isSuperAdmin ? 'Applications and riders across all regions.' : 'Applications and riders in your regions.'}
        </p>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {[{ key: '' as const, label: 'All' }, ...STATUSES.map((s) => ({ key: s, label: STATUS_LABELS[s] }))].map((t) => (
          <button
            key={t.key}
            onClick={() => { setStatus(t.key); setPage(1) }}
            className={`px-3 py-1.5 rounded-full text-sm font-medium border ${status === t.key ? 'bg-brand-600 text-white border-brand-600' : 'border-brand-200 dark:border-brand-800'}`}
          >
            {t.label}{data?.counts && t.key ? ` (${data.counts[t.key]})` : ''}
          </button>
        ))}
      </div>

      <div className="bg-white dark:bg-brand-900/40 border border-brand-100 dark:border-brand-800 rounded-2xl shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-3 animate-pulse">{[1, 2, 3, 4].map((i) => <div key={i} className="h-10 bg-brand-100 dark:bg-brand-900/50 rounded-lg" />)}</div>
        ) : isError ? (
          <p className="p-10 text-center text-red-500">Failed to load delivery partners.</p>
        ) : data && data.items.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-brand-400 uppercase text-xs border-b border-brand-100 dark:border-brand-800">
                  <th className="px-4 py-3 font-semibold">Name</th>
                  <th className="px-4 py-3 font-semibold">Phone</th>
                  <th className="px-4 py-3 font-semibold">City</th>
                  {isSuperAdmin && <th className="px-4 py-3 font-semibold">Region</th>}
                  <th className="px-4 py-3 font-semibold">Vehicle</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 font-semibold">Submitted</th>
                </tr>
              </thead>
              <tbody>
                {data.items.map((p) => (
                  <tr key={p.id} onClick={() => setSelected(p.id)} className="border-b border-brand-50 dark:border-brand-800/60 last:border-0 cursor-pointer hover:bg-brand-50 dark:hover:bg-brand-900/60">
                    <td className="px-4 py-3 font-medium">{p.name || '—'}</td>
                    <td className="px-4 py-3">{p.phone}</td>
                    <td className="px-4 py-3">{p.city}</td>
                    {isSuperAdmin && <td className="px-4 py-3">{regionName(p)}</td>}
                    <td className="px-4 py-3 capitalize">{p.vehicle_type}</td>
                    <td className="px-4 py-3"><StatusBadge status={p.onboarding_status} /></td>
                    <td className="px-4 py-3 text-brand-500">{p.submitted_at ? new Date(p.submitted_at).toLocaleDateString() : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-20 text-center">
            <FontAwesomeIcon icon={faBiking} className="text-4xl text-brand-200 mb-4" />
            <p className="text-brand-500">No delivery partners in this view.</p>
          </div>
        )}
      </div>

      <div className="flex justify-between items-center mt-4">
        <button onClick={() => setPage(page - 1)} disabled={page === 1} className="px-4 py-2 rounded-lg border border-brand-200 dark:border-brand-800 text-sm font-medium disabled:opacity-40">Previous</button>
        <span className="text-sm text-brand-500">Page {page}{data ? ` · ${data.total} total` : ''}</span>
        <button onClick={() => setPage(page + 1)} disabled={!data || page * PAGE_SIZE >= data.total} className="px-4 py-2 rounded-lg border border-brand-200 dark:border-brand-800 text-sm font-medium disabled:opacity-40">Next</button>
      </div>

      {selected && <DetailModal id={selected} isSuperAdmin={isSuperAdmin} onClose={() => setSelected(null)} />}
    </div>
  )
}
