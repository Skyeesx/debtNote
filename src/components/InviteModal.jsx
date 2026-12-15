import { useState } from 'react'
import { supabase } from '../lib/supabase'
import Modal from './Modal'

export default function InviteModal({ onClose }) {
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState('')

  const link = code ? `${window.location.origin}/invite/${code}` : ''

  async function generate() {
    setLoading(true)
    setError('')
    setCopied(false)
    const { data, error: rpcError } = await supabase.rpc('create_invitation')
    setLoading(false)
    if (rpcError) setError(rpcError.message)
    else setCode(data)
  }

  async function copy() {
    await navigator.clipboard.writeText(link)
    setCopied(true)
  }

  return (
    <Modal title="Invite someone" onClose={onClose}>
      <div className="space-y-4">
        <p className="text-sm text-gray-600">
          Share a one-time link. When they open it and log in, you become contacts and can record
          debts with each other. The link works once and expires after 7 days.
        </p>

        {code ? (
          <div className="space-y-2">
            <p className="text-center text-2xl font-mono font-bold tracking-widest">{code}</p>
            <input readOnly value={link} className="w-full border rounded-lg px-3 py-2 text-sm bg-gray-50" />
            <button
              onClick={copy}
              className="w-full border rounded-lg py-2 hover:bg-gray-50"
            >
              {copied ? 'Copied ✓' : 'Copy link'}
            </button>
          </div>
        ) : null}

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          onClick={generate}
          disabled={loading}
          className="w-full bg-blue-600 text-white rounded-lg py-2 font-medium hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? 'Generating...' : code ? 'Generate a new link' : 'Generate invite link'}
        </button>
      </div>
    </Modal>
  )
}