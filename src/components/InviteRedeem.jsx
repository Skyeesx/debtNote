import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'

export default function InviteRedeem() {
  const { code } = useParams()
  const [state, setState] = useState({ status: 'working', message: '' })
  const started = useRef(false) // React StrictMode runs effects twice in dev

  useEffect(() => {
    if (started.current) return
    started.current = true

    async function redeem() {
      const { data: inviterId, error } = await supabase.rpc('redeem_invitation', { p_code: code })
      if (error) {
        setState({ status: 'error', message: error.message })
        return
      }
      const { data: profile } = await supabase
        .from('profiles')
        .select('display_name')
        .eq('id', inviterId)
        .single()
      setState({
        status: 'ok',
        message: `You are now connected with ${profile?.display_name ?? 'your contact'}.`,
      })
    }

    redeem()
  }, [code])

  return (
    <div className="bg-white rounded-xl shadow p-6 max-w-md mx-auto text-center space-y-4">
      <h1 className="text-xl font-bold">Invite</h1>
      {state.status === 'working' && <p className="text-gray-500">Checking invite...</p>}
      {state.status === 'ok' && <p className="text-green-600">{state.message}</p>}
      {state.status === 'error' && <p className="text-red-600">{state.message}</p>}
      {state.status !== 'working' && (
        <Link to="/" className="inline-block text-blue-600 hover:underline">
          Go to dashboard
        </Link>
      )}
    </div>
  )
}