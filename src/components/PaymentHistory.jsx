import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { statusLabel } from '../lib/statusLabel'
import DeclineForm from './DeclineForm'

const money = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' })

const BADGES = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-green-100 text-green-800',
  disputed: 'bg-red-100 text-red-800',
}

export default function PaymentHistory({ payments, userId, onChanged }) {
  const [busyId, setBusyId] = useState(null)
  const [decliningId, setDecliningId] = useState(null)
  const [error, setError] = useState('')

  async function changeStatus(paymentId, status, reason) {
    setBusyId(paymentId)
    setError('')
    const patch = status === 'disputed' ? { status, decline_reason: reason } : { status }
    const { data, error: updateError } = await supabase
      .from('payments')
      .update(patch)
      .eq('id', paymentId)
      .select()
    setBusyId(null)

    if (updateError) setError(updateError.message)
    else if (!data || data.length === 0) setError('Update was not allowed.')
    else {
      setDecliningId(null)
      onChanged()
    }
  }

  if (payments.length === 0) {
    return <p className="text-sm text-gray-400">No payments yet.</p>
  }

  return (
    <div>
      <ul className="space-y-2">
        {payments.map((p) => {
          const iAmCreator = p.created_by === userId
          const busy = busyId === p.id
          return (
            <li key={p.id} className="rounded-lg border border-gray-200 p-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="font-medium tabular-nums">{money.format(p.amount)}</span>
                <span className={`tag ${BADGES[p.status]}`}>{statusLabel(p.status)}</span>
              </div>
              <p className="text-gray-500">
                {p.paid_on}
                {p.note && ` · ${p.note}`}
              </p>

              {p.status === 'disputed' && p.decline_reason && (
                <p className="mt-2 whitespace-pre-wrap rounded bg-red-50 px-2 py-1 text-red-800">
                  {iAmCreator ? 'Declined: ' : 'You declined: '}
                  {p.decline_reason}
                </p>
              )}

              {p.status === 'pending' && !iAmCreator && (
                <div className="mt-2">
                  {decliningId === p.id ? (
                    <DeclineForm
                      prompt="Why are you declining this payment? They will see your reason."
                      busy={busy}
                      onSubmit={(reason) => changeStatus(p.id, 'disputed', reason)}
                      onCancel={() => setDecliningId(null)}
                    />
                  ) : (
                    <div className="flex gap-2">
                      <button
                        disabled={busy}
                        onClick={() => changeStatus(p.id, 'confirmed')}
                        className="flex-1 rounded-lg bg-green-600 py-1 text-white hover:bg-green-700 disabled:opacity-50"
                      >
                        Confirm
                      </button>
                      <button
                        disabled={busy}
                        onClick={() => setDecliningId(p.id)}
                        className="flex-1 rounded-lg bg-red-600 py-1 text-white hover:bg-red-700 disabled:opacity-50"
                      >
                        Decline
                      </button>
                    </div>
                  )}
                </div>
              )}
              {p.status === 'pending' && iAmCreator && (
                <p className="mt-1 text-xs text-gray-400">Waiting for the other person to confirm.</p>
              )}
              {p.status === 'disputed' && iAmCreator && (
                <button
                  disabled={busy}
                  onClick={() => changeStatus(p.id, 'pending')}
                  className="btn-line mt-2 w-full py-1"
                >
                  Resubmit
                </button>
              )}
            </li>
          )
        })}
      </ul>
      {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
    </div>
  )
}