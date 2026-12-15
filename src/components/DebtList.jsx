import { statusLabel } from '../lib/statusLabel'

const money = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' })

const TAGS = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-green-100 text-green-800',
  disputed: 'bg-red-100 text-red-800',
  partial: 'bg-gray-200 text-gray-700',
  paid: 'bg-gray-100 text-gray-500',
}

// shared by the header and every row so the columns line up on wide screens
const COLUMNS = 'md:grid-cols-[minmax(0,1.2fr)_minmax(0,1.6fr)_7rem_6.5rem_8rem]'

export default function DebtList({ debts, userId, unreadDebtIds, onSelect }) {
  if (debts.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-gray-300 p-8 text-gray-600">
        <p className="font-medium text-gray-900">No debts yet.</p>
        <p className="mt-1 text-sm">
          Invite someone with the Invite button, then press New debt to record the first one.
        </p>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div className={`hidden gap-4 border-b border-gray-200 bg-gray-50 px-4 py-2 text-xs text-gray-500 md:grid ${COLUMNS}`}>
        <span>Person</span>
        <span>For</span>
        <span>Due</span>
        <span>Status</span>
        <span className="text-right">Amount</span>
      </div>

      <ul className="divide-y divide-gray-200">
        {debts.map((debt) => {
          const iAmLender = debt.lender_id === userId
          const other = iAmLender ? debt.borrower : debt.lender
          const otherName = other?.display_name ?? 'Unknown'
          const yourTurn = debt.status === 'pending' && debt.created_by !== userId
          const hasUpdate = unreadDebtIds?.has(debt.id) ?? false

          return (
            <li key={debt.id}>
              <button
                onClick={() => onSelect?.(debt)}
                className={`grid w-full grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 border-l-4 px-4 py-3 text-left hover:bg-gray-50 ${COLUMNS} ${
                  hasUpdate ? 'border-l-blue-600 bg-blue-50' : yourTurn ? 'border-l-yellow-500' : 'border-l-transparent'
                }`}
              >
                <span className="order-1 min-w-0 md:order-none">
                  <span className="flex items-center gap-2">
                    <span className="truncate font-medium">{otherName}</span>
                    {hasUpdate && (
                      <span className="shrink-0 rounded-full bg-blue-600 px-2 py-0.5 text-xs font-medium text-white">
                        New
                      </span>
                    )}
                  </span>
                  <span className="block text-sm text-gray-500">
                    {iAmLender ? 'owes you' : 'you owe'}
                    {yourTurn && ' · waiting for your answer'}
                  </span>
                </span>

                <span
                  className={`order-2 text-right font-medium tabular-nums md:order-none md:col-start-5 md:row-start-1 ${
                    iAmLender ? 'text-green-700' : 'text-red-700'
                  }`}
                >
                  {iAmLender ? '+' : '−'}
                  {money.format(debt.amount)}
                </span>

                <span className="order-3 col-span-2 truncate text-sm text-gray-700 md:order-none md:col-span-1 md:col-start-2 md:row-start-1">
                  {debt.reason || <span className="text-gray-400">No reason given</span>}
                </span>

                <span className="order-4 text-sm text-gray-500 md:order-none md:col-start-3 md:row-start-1">
                  {debt.due_date ?? 'No due date'}
                </span>

                <span className="order-5 justify-self-end md:order-none md:col-start-4 md:row-start-1 md:justify-self-start">
                  <span className={`tag ${TAGS[debt.status]}`}>{statusLabel(debt.status)}</span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}