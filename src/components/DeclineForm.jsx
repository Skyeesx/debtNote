import { useState } from 'react'

export default function DeclineForm({ prompt, busy, onSubmit, onCancel }) {
  const [reason, setReason] = useState('')

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        onSubmit(reason.trim())
      }}
      className="space-y-2"
    >
      <label className="block text-sm text-gray-600">
        {prompt}
        <textarea
          required
          rows={3}
          maxLength={500}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          placeholder="For example: the amount is wrong, or I already paid this."
          className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900"
        />
      </label>
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={busy || !reason.trim()}
          className="btn-solid flex-1 bg-red-600 hover:bg-red-700"
        >
          Decline
        </button>
        <button type="button" onClick={onCancel} className="btn-line flex-1">
          Cancel
        </button>
      </div>
    </form>
  )
}