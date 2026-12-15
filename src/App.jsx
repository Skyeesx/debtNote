import { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Analytics } from '@vercel/analytics/react'
import { supabase } from './lib/supabase'
import { useNotifications } from './lib/useNotifications'
import Auth from './components/Auth'
import Navbar from './components/Navbar'
import Dashboard from './components/Dashboard'
import InviteRedeem from './components/InviteRedeem'

// One notifications subscription shared by the navbar and the dashboard.
function Shell({ session }) {
  const inbox = useNotifications(session.user.id)

  return (
    <div className="min-h-screen">
      <Navbar session={session} inbox={inbox} />
      <main className="mx-auto w-full max-w-screen-2xl px-4 py-5 sm:px-6">
        <Routes>
          <Route
            path="/"
            element={
              <Dashboard
                session={session}
                notifications={inbox.notifications}
                markDebtRead={inbox.markDebtRead}
              />
            }
          />
          <Route path="/invite/:code" element={<InviteRedeem />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  )
}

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
  // the URL is unchanged, so the invite route redeems the code.
  if (!session) {
    return <Auth />
  }

  return <Shell session={session} />
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
      <Analytics />
    </BrowserRouter>
  )
}