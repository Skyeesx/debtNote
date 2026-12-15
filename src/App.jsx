import { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { supabase } from './lib/supabase'
import Auth from './components/Auth'
import Navbar from './components/Navbar'
import Dashboard from './components/Dashboard'
import InviteRedeem from './components/InviteRedeem'

function AppRoutes() {
  const [session, setSession] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // restore an existing session on page load
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setLoading(false)
    })

    // react to login / logout / token refresh
    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession)
    })

    return () => listener.subscription.unsubscribe()
  }, [])

  if (loading) {
    return <div className="p-6 text-gray-600">Loading...</div>
  }

  // A logged-out visitor on /invite/CODE sees the login form; after logging in
  // the URL is unchanged, so the invite route below redeems the code.
  if (!session) {
    return <Auth />
  }

  return (
    <div className="min-h-screen">
      <Navbar session={session} />
      <main className="mx-auto w-full max-w-screen-2xl px-4 py-5 sm:px-6">
        <Routes>
          <Route path="/" element={<Dashboard session={session} />} />
          <Route path="/invite/:code" element={<InviteRedeem />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}
