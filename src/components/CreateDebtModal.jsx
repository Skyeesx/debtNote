import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import Modal from './Modal'

export default function CreateDebtModal({ session, onClose, onCreated }) {
  const userId = session.user.id
  const [contacts, setContacts] = useState([])
  const [loadingContacts, setLoadingContacts] = useState(true)

  const [direction, setDirection] = useState('lent') // 'lent' | 'borrowed'
  const [contactId, setContactId] = useState('')
  const [amount, setAmount] = useState('')
  const [reason, setReason] = useState('')
  const [dueDate, setDueDate] = useState('')

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    supabase
      .from('contacts')
      .select('contact_id, profile:profiles!contact_id(display_name)')
      .then(({ data, error }) => {
        if (!active) return
        if (error) setError(error.message)
        else setContacts(data)
        setLoadingContacts(false)
      })
    return () => {
      active = false
    }
  }, [])

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setError('')

    const iAmLender = direction === 'lent'
    const { error: insertError } = await supabase.from('debts').insert({
      lender_id: iAmLender ? userId : contactId,
      borrower_id: iAmLender ? contactId : userId,
      created_by: userId,
      amount: Number(amount),
      reason: reason.trim() || null,
      due_date: dueDate || null,
    })

    setSaving(false)
    if (insertError) setError(insertError.message)
    else onCreated()
  }

  return (
    <Modal title="New debt" onClose={onClose}>
      {loadingContacts ? (
        <p className="text-gray-500">Loading contacts...</p>
      ) : contacts.length === 0 ? (
        <p className="text-gray-600">
          You have no contacts yet. You need to connect with someone (through an invite link) before
          you can record a debt with them.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex gap-2">
            {[
              ['lent', 'I lent money'],
              ['borrowed', 'I borrowed money'],
            ].map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => setDirection(value)}
                className={`flex-1 rounded-lg border py-2 text-sm ${
                  direction === value ? 'bg-blue-600 text-white border-blue-600' : 'hover:bg-gray-50'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <select
            required
            value={contactId}
            onChange={(e) => setContactId(e.target.value)}
            className="w-full border rounded-lg px-3 py-2"
          >
            <option value="">
              {direction === 'lent' ? 'Who borrowed from you?' : 'Who did you borrow from?'}
            </option>
            {contacts.map((c) => (
              <option key={c.contact_id} value={c.contact_id}>
                {c.profile?.display_name ?? c.contact_id}
              </option>
            ))}
          </select>

          <input
            type="number"
            required
            min="0.01"
            step="0.01"
            placeholder="Amount (₱)"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full border rounded-lg px-3 py-2"
          />

          <input
            type="text"
            placeholder="Reason (optional)"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full border rounded-lg px-3 py-2"
          />

          <label className="block text-sm text-gray-500">
            Due date (optional)
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="mt-1 w-full border rounded-lg px-3 py-2 text-gray-900"
            />
          </label>

          <p className="text-xs text-gray-400">
            The other person must confirm this debt before it counts toward your balances.
          </p>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={saving}
            className="w-full bg-blue-600 text-white rounded-lg py-2 font-medium hover:bg-blue-700 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Create debt'}
          </button>
        </form>
      )}
      {contacts.length === 0 && error && <p className="text-sm text-red-600 mt-3">{error}</p>}
    </Modal>
  )
}