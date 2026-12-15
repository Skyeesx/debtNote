import { useCallback, useEffect, useState } from 'react'
import { supabase } from './supabase'

// Loads the user's notifications and keeps them live with Supabase Realtime.
export function useNotifications(userId) {
  const [notifications, setNotifications] = useState([])

  useEffect(() => {
    let active = true

    supabase
      .from('notifications')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50)
      .then(({ data }) => {
        if (active && data) setNotifications(data)
      })

    const channel = supabase
      .channel(`notifications:${userId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'notifications', filter: `user_id=eq.${userId}` },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setNotifications((prev) => [payload.new, ...prev])
          } else if (payload.eventType === 'UPDATE') {
            setNotifications((prev) => prev.map((n) => (n.id === payload.new.id ? payload.new : n)))
          }
        }
      )
      .subscribe()

    return () => {
      active = false
      supabase.removeChannel(channel)
    }
  }, [userId])

  const markRead = useCallback(async (id) => {
    const readAt = new Date().toISOString()
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read_at: readAt } : n)))
    await supabase.from('notifications').update({ read_at: readAt }).eq('id', id)
  }, [])

  const markAllRead = useCallback(async () => {
    const readAt = new Date().toISOString()
    setNotifications((prev) => prev.map((n) => (n.read_at ? n : { ...n, read_at: readAt })))
    await supabase
      .from('notifications')
      .update({ read_at: readAt })
      .eq('user_id', userId)
      .is('read_at', null)
  }, [userId])

  // opening a debt clears the "new" highlight for every notification about it
  const markDebtRead = useCallback(
    async (debtId) => {
      const readAt = new Date().toISOString()
      setNotifications((prev) =>
        prev.map((n) => (n.debt_id === debtId && !n.read_at ? { ...n, read_at: readAt } : n))
      )
      await supabase
        .from('notifications')
        .update({ read_at: readAt })
        .eq('user_id', userId)
        .eq('debt_id', debtId)
        .is('read_at', null)
    },
    [userId]
  )

  const unreadCount = notifications.filter((n) => !n.read_at).length

  return { notifications, unreadCount, markRead, markAllRead, markDebtRead }
}