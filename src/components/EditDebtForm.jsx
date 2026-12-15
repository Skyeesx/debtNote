import { useState } from 'react'
import { supabase } from '../lib/supabase'

export default function EditDebtForm({ debt, onSaved, onCancel }) {
  const [amount, setAmount] = useState(String(debt.amount))
  const [reason, setReason] = useState(debt.reason ?? '')
  const [dueDate, setDueDate] = useState(debt.due_date ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const resubmitting = debt.status === 'disputed'

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setError('')

    const patch = {
      amount: Number(amount),
      reason: reason.trim() || null,
      due_date: dueDate || null,
    }
    // a declined debt goes back to the other person for confirmation
    if (resubmitting) patch.status = 'pending'

    const { data, error: updateError } = await supabase
      .from('debts')
      .update(patch)
      .eq('id', debt.id)
      .select()

    setSaving(false)
    if (updateError) setError(updateError.message)
    else if (!data || data.length === 0) setError('Update was not allowed.')
    else onSaved()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-lg border border-gray-200 p-3">
      <label className="block text-sm text-gray-600">
        Amount (₱)
        <input
          type="number"
          required
          min="0.01"
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
        />
      </label>

      <label className="block text-sm text-gray-600">
        Reason
        <input
          type="text"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
        />
      </label>

      <label className="block text-sm text-gray-600">
        Due date
        <input
          type="date"
          value={dueDate}
          onChange={(e) => setDueDate(e.target.value)}
          className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
        />
      </label>

      {resubmitting && (
        <p className="text-xs text-gray-500">
          Saving sends this back for confirmation with your changes.
        </p>
      )}

      {error && <p className="text-sm text-red-700">{error}</p>}

      <div className="flex gap-2">
        <button type="submit" disabled={saving} className="btn-solid flex-1">
          {saving ? 'Saving...' : resubmitting ? 'Save and resubmit' : 'Save changes'}
        </button>
        <button type="button" onClick={onCancel} className="btn-line flex-1">
          Cancel
        </button>
      </div>
    </form>
  )
}