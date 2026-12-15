import { useState } from 'react'
import { supabase } from '../lib/supabase'
import Modal from './Modal'

const money = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' })

// local date (not UTC) so it is correct in the early morning in Manila
const today = () => new Date().toLocaleDateString('en-CA')

export default function PaymentModal({ debt, userId, maxAmount, onClose, onSaved }) {
  const [amount, setAmount] = useState(String(maxAmount))
  const [paidOn, setPaidOn] = useState(today())
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const iAmLender = debt.lender_id === userId

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setError('')

    const { error: insertError } = await supabase.from('payments').insert({
      debt_id: debt.id,
      amount: Number(amount),
      paid_on: paidOn,
      note: note.trim() || null,
      created_by: userId,
    })

    setSaving(false)
    if (insertError) setError(insertError.message)
    else onSaved()
  }

  return (
    <Modal title={iAmLender ? 'Record payment received' : 'Record payment made'} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <p className="text-sm text-gray-500">
          You can record up to {money.format(maxAmount)}. The other person must confirm it.
        </p>

        <input
          type="number"
          required
          min="0.01"
          max={maxAmount}
          step="0.01"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="w-full border rounded-lg px-3 py-2"
        />

        <label className="block text-sm text-gray-500">
          Date paid
          <input
            type="date"
            required
            value={paidOn}
            onChange={(e) => setPaidOn(e.target.value)}
            className="mt-1 w-full border rounded-lg px-3 py-2 text-gray-900"
          />
        </label>

        <input
          type="text"
          placeholder="Note (optional)"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          className="w-full border rounded-lg px-3 py-2"
        />

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={saving}
          className="w-full bg-blue-600 text-white rounded-lg py-2 font-medium hover:bg-blue-700 disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save payment'}
        </button>
      </form>
    </Modal>
  )
}