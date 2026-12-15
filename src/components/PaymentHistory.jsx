import { useState } from 'react'
import { supabase } from '../lib/supabase'

const money = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' })

const BADGES = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-green-100 text-green-800',
  disputed: 'bg-red-100 text-red-800',
}

export default function PaymentHistory({ payments, userId, onChanged }) {
  const [busyId, setBusyId] = useState(null)
  const [error, setError] = useState('')

  async function changeStatus(paymentId, status) {
    setBusyId(paymentId)
    setError('')
    const { data, error: updateError } = await supabase
      .from('payments')
      .update({ status })
      .eq('id', paymentId)
      .select()
    setBusyId(null)

    if (updateError) setError(updateError.message)
    else if (!data || data.length === 0) setError('Update was not allowed.')
    else onChanged()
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
            <li key={p.id} className="border rounded-lg p-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="font-medium">{money.format(p.amount)}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full ${BADGES[p.status]}`}>
                  {p.status}
                </span>
              </div>
              <p className="text-gray-500">
                {p.paid_on}
                {p.note && ` · ${p.note}`}
              </p>

              {p.status === 'pending' && !iAmCreator && (
                <div className="flex gap-2 mt-2">
                  <button
                    disabled={busy}
                    onClick={() => changeStatus(p.id, 'confirmed')}
                    className="flex-1 bg-green-600 text-white rounded-lg py-1 hover:bg-green-700 disabled:opacity-50"
                  >
                    Confirm
                  </button>
                  <button
                    disabled={busy}
                    onClick={() => changeStatus(p.id, 'disputed')}
                    className="flex-1 bg-red-600 text-white rounded-lg py-1 hover:bg-red-700 disabled:opacity-50"
                  >
                    Dispute
                  </button>
                </div>
              )}
              {p.status === 'pending' && iAmCreator && (
                <p className="text-xs text-gray-400 mt-1">Waiting for the other person to confirm.</p>
              )}
              {p.status === 'disputed' && iAmCreator && (
                <button
                  disabled={busy}
                  onClick={() => changeStatus(p.id, 'pending')}
                  className="mt-2 w-full border rounded-lg py-1 hover:bg-gray-50 disabled:opacity-50"
                >
                  Resubmit
                </button>
              )}
            </li>
          )
        })}
      </ul>
      {error && <p className="text-sm text-red-600 mt-2">{error}</p>}
    </div>
  )
}