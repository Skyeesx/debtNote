import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import Modal from './Modal'
import PaymentModal from './PaymentModal'
import PaymentHistory from './PaymentHistory'

const money = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' })
const round2 = (n) => Math.round(n * 100) / 100

function describeChange(entry) {
  const label = entry.table_name === 'payments' ? 'Payment' : 'Debt'
  if (entry.action === 'insert') return `${label} created`
  const from = entry.before?.status
  const to = entry.after?.status
  if (from !== to) return `${label} status: ${from} → ${to}`
  return `${label} details edited`
}

export default function DebtDetailModal({ debt, userId, onClose, onChanged }) {
  const [payments, setPayments] = useState([])
  const [history, setHistory] = useState([])
  const [localKey, setLocalKey] = useState(0)
  const [showPayment, setShowPayment] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const iAmLender = debt.lender_id === userId
  const iAmCreator = debt.created_by === userId
  const otherName = (iAmLender ? debt.borrower : debt.lender)?.display_name ?? 'the other person'

  // reload payments + history when the debt changes or a payment action happens
  useEffect(() => {
    let active = true
    Promise.all([
      supabase.from('payments').select('*').eq('debt_id', debt.id).order('created_at'),
      supabase.from('edit_history').select('*').eq('debt_id', debt.id).order('created_at'),
    ]).then(([paymentsRes, historyRes]) => {
      if (!active) return
      if (paymentsRes.data) setPayments(paymentsRes.data)
      if (historyRes.data) setHistory(historyRes.data)
    })
    return () => {
      active = false
    }
  }, [debt.id, debt.updated_at, localKey])

  const confirmedPaid = round2(
    payments.filter((p) => p.status === 'confirmed').reduce((sum, p) => sum + Number(p.amount), 0)
  )
  const pendingPaid = round2(
    payments.filter((p) => p.status === 'pending').reduce((sum, p) => sum + Number(p.amount), 0)
  )
  const remaining = round2(Number(debt.amount) - confirmedPaid)
  const maxNewPayment = round2(Number(debt.amount) - confirmedPaid - pendingPaid)
  const canPay = ['confirmed', 'partial'].includes(debt.status) && maxNewPayment > 0

  function refreshAll() {
    setLocalKey((k) => k + 1)
    onChanged()
  }

  async function changeStatus(status) {
    setBusy(true)
    setError('')
    const { data, error: updateError } = await supabase
      .from('debts')
      .update({ status })
      .eq('id', debt.id)
      .select()
    setBusy(false)

    if (updateError) setError(updateError.message)
    else if (!data || data.length === 0) setError('Update was not allowed.')
    else refreshAll()
  }

  return (
    <Modal title="Debt details" onClose={onClose}>
      <div className="space-y-4">
        <div>
          <p className="text-sm text-gray-500">
            {iAmLender ? `You lent to ${otherName}` : `You borrowed from ${otherName}`}
          </p>
          <p className="text-3xl font-bold">{money.format(debt.amount)}</p>
          <p className="text-sm text-gray-600 mt-1">{debt.reason || 'No reason given'}</p>
          {debt.due_date && <p className="text-sm text-gray-500">Due {debt.due_date}</p>}
          <p className="text-sm mt-2">
            Status: <span className="font-medium">{debt.status}</span>
          </p>
          {['confirmed', 'partial', 'paid'].includes(debt.status) && (
            <p className="text-sm text-gray-600">
              Paid {money.format(confirmedPaid)} · Remaining {money.format(remaining)}
            </p>
          )}
        </div>

        {/* debt actions */}
        {debt.status === 'pending' && !iAmCreator && (
          <div className="flex gap-2">
            <button
              disabled={busy}
              onClick={() => changeStatus('confirmed')}
              className="flex-1 bg-green-600 text-white rounded-lg py-2 hover:bg-green-700 disabled:opacity-50"
            >
              Confirm
            </button>
            <button
              disabled={busy}
              onClick={() => changeStatus('disputed')}
              className="flex-1 bg-red-600 text-white rounded-lg py-2 hover:bg-red-700 disabled:opacity-50"
            >
              Dispute
            </button>
          </div>
        )}

        {debt.status === 'pending' && iAmCreator && (
          <p className="text-sm text-gray-500">Waiting for {otherName} to confirm or dispute.</p>
        )}

        {debt.status === 'disputed' && iAmCreator && (
          <button
            disabled={busy}
            onClick={() => changeStatus('pending')}
            className="w-full border rounded-lg py-2 hover:bg-gray-50 disabled:opacity-50"
          >
            Resubmit for confirmation
          </button>
        )}

        {debt.status === 'disputed' && !iAmCreator && (
          <p className="text-sm text-gray-500">You disputed this debt. {otherName} can resubmit it.</p>
        )}

        {canPay && (
          <button
            onClick={() => setShowPayment(true)}
            className="w-full bg-blue-600 text-white rounded-lg py-2 hover:bg-blue-700"
          >
            {iAmLender ? 'Record payment received' : 'Record payment made'}
          </button>
        )}

        {error && <p className="text-sm text-red-600">{error}</p>}

        {/* payments */}
        {['confirmed', 'partial', 'paid'].includes(debt.status) && (
          <div>
            <h3 className="text-sm font-semibold mb-2">Payments</h3>
            <PaymentHistory payments={payments} userId={userId} onChanged={refreshAll} />
          </div>
        )}

        {/* edit history (written by database triggers), collapsed by default */}
        <details className="group border-t border-gray-200 pt-3">
          <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-semibold">
            <span>History ({history.length})</span>
            <svg
              viewBox="0 0 24 24"
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-gray-500 transition-transform group-open:rotate-180"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </summary>
          {history.length === 0 ? (
            <p className="mt-2 text-sm text-gray-400">No history yet.</p>
          ) : (
            <ul className="mt-2 space-y-1 text-sm text-gray-600">
              {history.map((h) => (
                <li key={h.id}>
                  {describeChange(h)}
                  <span className="text-gray-400"> · {new Date(h.created_at).toLocaleString()}</span>
                </li>
              ))}
            </ul>
          )}
        </details>
      </div>

      {showPayment && (
        <PaymentModal
          debt={debt}
          userId={userId}
          maxAmount={maxNewPayment}
          onClose={() => setShowPayment(false)}
          onSaved={() => {
            setShowPayment(false)
            refreshAll()
          }}
        />
      )}
    </Modal>
  )
}