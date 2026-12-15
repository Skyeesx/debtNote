import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import BalanceCard from './BalanceCard'
import DebtList from './DebtList'
import CreateDebtModal from './CreateDebtModal'
import DebtDetailModal from './DebtDetailModal'

export default function Dashboard({ session, notifications, markDebtRead }) {
  const userId = session.user.id
  const [balance, setBalance] = useState({ lent: 0, borrowed: 0, net: 0 })
  const [debts, setDebts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  const [showCreate, setShowCreate] = useState(false)
  const [selectedId, setSelectedId] = useState(null)
  // derive from the list so the open modal updates after a reload
  const selected = debts.find((d) => d.id === selectedId) ?? null
  // a new notification means a debt changed, so the list reloads by itself
  const latestNotificationId = notifications[0]?.id

  useEffect(() => {
    let active = true

    async function load() {
      const [balanceRes, debtsRes] = await Promise.all([
        // the my_balances view only sums confirmed / partial debts (see schema.sql)
        supabase.from('my_balances').select('*').single(),
        supabase
          .from('debts')
          .select(
            '*, lender:profiles!lender_id(display_name), borrower:profiles!borrower_id(display_name)'
          )
          .order('created_at', { ascending: false }),
      ])

      if (!active) return

      const failure = balanceRes.error || debtsRes.error
      if (failure) {
        setError(failure.message)
      } else {
        setError('')
        setBalance({
          lent: Number(balanceRes.data.total_lent),
          borrowed: Number(balanceRes.data.total_borrowed),
          net: Number(balanceRes.data.net_balance),
        })
        setDebts(debtsRes.data)
      }
      setLoading(false)
    }

    load()
    return () => {
      active = false
    }
  }, [refreshKey, latestNotificationId])

  function reload() {
    setRefreshKey((k) => k + 1)
  }

  if (loading) return <p className="text-gray-600">Loading...</p>
  if (error) return <p className="text-red-700">Could not load your debts: {error}</p>

  const waiting = debts.filter((d) => d.status === 'pending' && d.created_by !== userId).length

  // debts with an unread notification are highlighted and listed first
  const unreadDebtIds = new Set(
    notifications.filter((n) => !n.read_at && n.debt_id).map((n) => n.debt_id)
  )
  const sortedDebts = [...debts].sort(
    (a, b) => Number(unreadDebtIds.has(b.id)) - Number(unreadDebtIds.has(a.id))
  )

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[20rem_minmax(0,1fr)]">
      <div className="space-y-3 lg:sticky lg:top-5">
        <BalanceCard lent={balance.lent} borrowed={balance.borrowed} net={balance.net} />
        <button onClick={() => setShowCreate(true)} className="btn-solid w-full">
          New debt
        </button>
        {waiting > 0 && (
          <p className="rounded-lg bg-yellow-100 px-3 py-2 text-sm text-yellow-800">
            {waiting === 1
              ? '1 debt is waiting for your answer.'
              : `${waiting} debts are waiting for your answer.`}
          </p>
        )}
      </div>

      <section>
        <h2 className="mb-3 text-lg font-semibold">Debts</h2>
        <DebtList
          debts={sortedDebts}
          userId={userId}
          unreadDebtIds={unreadDebtIds}
          onSelect={(d) => {
            setSelectedId(d.id)
            markDebtRead(d.id)
          }}
        />
      </section>

      {showCreate && (
        <CreateDebtModal
          session={session}
          onClose={() => setShowCreate(false)}
          onCreated={() => {
            setShowCreate(false)
            reload()
          }}
        />
      )}
      {selected && (
        <DebtDetailModal
          debt={selected}
          userId={userId}
          onClose={() => setSelectedId(null)}
          onChanged={reload}
        />
      )}
    </div>
  )
}