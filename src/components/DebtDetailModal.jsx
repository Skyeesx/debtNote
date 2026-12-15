import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { statusLabel } from '../lib/statusLabel'
import Modal from './Modal'
import PaymentModal from './PaymentModal'
import PaymentHistory from './PaymentHistory'
import DeclineForm from './DeclineForm'
import EditDebtForm from './EditDebtForm'

const money = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' })
const round2 = (n) => Math.round(n * 100) / 100

function describeChange(entry) {
  const label = entry.table_name === 'payments' ? 'Payment' : 'Debt'
  if (entry.action === 'insert') return `${label} created`
  const from = entry.before?.status
  const to = entry.after?.status
  if (from !== to) return `${label} status: ${statusLabel(from)} → ${statusLabel(to)}`
  return `${label} details edited`
}

export default function DebtDetailModal({ debt, userId, onClose, onChanged }) {
  const [payments, setPayments] = useState([])
  const [history, setHistory] = useState([])
  const [localKey, setLocalKey] = useState(0)
  const [showPayment, setShowPayment] = useState(false)
  const [declining, setDeclining] = useState(false)
  const [editing, setEditing] = useState(false)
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

  async function changeStatus(status, reason) {
    setBusy(true)
    setError('')
    const patch = status === 'disputed' ? { status, decline_reason: reason } : { status }
    const { data, error: updateError } = await supabase
      .from('debts')
      .update(patch)
      .eq('id', debt.id)
      .select()
    setBusy(false)

    if (updateError) setError(updateError.message)
    else if (!data || data.length === 0) setError('Update was not allowed.')
    else {
      setDeclining(false)
      refreshAll()
    }
  }

  return (
    <Modal title="Debt details" onClose={onClose}>
      <div className="space-y-4">
        <div>
          <p className="text-sm text-gray-500">
            {iAmLender ? `You lent to ${otherName}` : `You borrowed from ${otherName}`}
          </p>
          <p className="text-3xl font-semibold tabular-nums">{money.format(debt.amount)}</p>
          <p className="mt-1 text-sm text-gray-600">{debt.reason || 'No reason given'}</p>
          {debt.due_date && <p className="text-sm text-gray-500">Due {debt.due_date}</p>}
          <p className="mt-2 text-sm">
            Status: <span className="font-medium">{statusLabel(debt.status)}</span>
          </p>
          {['confirmed', 'partial', 'paid'].includes(debt.status) && (
            <p className="text-sm text-gray-600">
              Paid {money.format(confirmedPaid)} · Remaining {money.format(remaining)}
            </p>
          )}
        </div>

        {/* why it was declined */}
        {debt.status === 'disputed' && debt.decline_reason && (
          <div className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
            <p className="font-medium">
              {iAmCreator ? `${otherName} declined this debt` : 'You declined this debt'}
            </p>
            <p className="mt-0.5 whitespace-pre-wrap">{debt.decline_reason}</p>
          </div>
        )}

        {/* debt actions */}
        {debt.status === 'pending' && !iAmCreator && !declining && (
          <div className="flex gap-2">
            <button
              disabled={busy}
              onClick={() => changeStatus('confirmed')}
              className="flex-1 rounded-lg bg-green-600 py-2 text-white hover:bg-green-700 disabled:opacity-50"
            >
              Confirm
            </button>
            <button
              disabled={busy}
              onClick={() => setDeclining(true)}
              className="flex-1 rounded-lg bg-red-600 py-2 text-white hover:bg-red-700 disabled:opacity-50"
            >
              Decline
            </button>
          </div>
        )}

        {debt.status === 'pending' && !iAmCreator && declining && (
          <DeclineForm
            prompt={`Why are you declining this? ${otherName} will see your reason.`}
            busy={busy}
            onSubmit={(reason) => changeStatus('disputed', reason)}
            onCancel={() => setDeclining(false)}
          />
        )}

        {iAmCreator && editing && ['pending', 'disputed'].includes(debt.status) && (
          <EditDebtForm
            debt={debt}
            onCancel={() => setEditing(false)}
            onSaved={() => {
              setEditing(false)
              refreshAll()
            }}
          />
        )}

        {debt.status === 'pending' && iAmCreator && !editing && (
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm text-gray-500">Waiting for {otherName} to confirm or decline.</p>
            <button onClick={() => setEditing(true)} className="btn-line shrink-0 px-3 py-1.5">
              Edit
            </button>
          </div>
        )}

        {debt.status === 'disputed' && iAmCreator && !editing && (
          <div className="flex gap-2">
            <button disabled={busy} onClick={() => setEditing(true)} className="btn-solid flex-1">
              Edit and resubmit
            </button>
            <button disabled={busy} onClick={() => changeStatus('pending')} className="btn-line flex-1">
              Resubmit as is
            </button>
          </div>
        )}

        {debt.status === 'disputed' && !iAmCreator && (
          <p className="text-sm text-gray-500">{otherName} can resubmit this debt.</p>
        )}

        {canPay && (
          <button onClick={() => setShowPayment(true)} className="btn-solid w-full">
            {iAmLender ? 'Record payment received' : 'Record payment made'}
          </button>
        )}

        {error && <p className="text-sm text-red-700">{error}</p>}

        {/* payments */}
        {['confirmed', 'partial', 'paid'].includes(debt.status) && (
          <div>
            <h3 className="mb-2 text-sm font-semibold">Payments</h3>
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