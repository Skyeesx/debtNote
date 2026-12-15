import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useNotifications } from '../lib/useNotifications'
import NotificationsInbox from './NotificationsInbox'
import InviteModal from './InviteModal'

export default function Navbar({ session }) {
  const user = session.user
  const name = user.user_metadata?.display_name || user.email
  const { notifications, unreadCount, markRead, markAllRead } = useNotifications(user.id)
  const [showInbox, setShowInbox] = useState(false)
  const [showInvite, setShowInvite] = useState(false)

  return (
    <header className="border-b border-gray-300">
      <div className="mx-auto flex h-14 w-full max-w-screen-2xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="text-xl font-semibold tracking-tight text-blue-600">
          debtNote
        </Link>

        <div className="flex items-center gap-2">
          <button onClick={() => setShowInvite(true)} className="btn-line px-3 py-1.5">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
            Invite
          </button>

          <div className="relative">
            <button
              onClick={() => setShowInbox((v) => !v)}
              aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'}
              className="btn-line relative px-2.5 py-1.5"
            >
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
                <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
              </svg>
              {unreadCount > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-xs text-white">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
            {showInbox && (
              <NotificationsInbox
                notifications={notifications}
                unreadCount={unreadCount}
                onRead={markRead}
                onReadAll={markAllRead}
              />
            )}
          </div>

          <span className="mx-2 hidden text-sm text-gray-600 sm:inline">{name}</span>
          <button onClick={() => supabase.auth.signOut()} className="btn-line px-3 py-1.5">
            Log out
          </button>
        </div>
      </div>

      {showInvite && <InviteModal onClose={() => setShowInvite(false)} />}
    </header>
  )
}
