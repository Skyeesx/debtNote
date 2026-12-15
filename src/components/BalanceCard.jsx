const money = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP' })

export default function BalanceCard({ lent, borrowed, net }) {
  // the colour carries the answer: green = you are ahead, red = you are behind
  const tone = net > 0 ? 'bg-green-700' : net < 0 ? 'bg-red-700' : 'bg-gray-700'
  const sign = net > 0 ? '+' : net < 0 ? '−' : ''
  const sentence =
    net > 0
      ? 'More is owed to you than you owe.'
      : net < 0
        ? 'You owe more than is owed to you.'
        : 'Nothing outstanding.'

  return (
    <div className={`rounded-2xl p-5 text-white ${tone}`}>
      <p className="text-sm text-white/80">Net balance</p>
      <p className="mt-1 text-4xl font-semibold tabular-nums">
        {sign}
        {money.format(Math.abs(net))}
      </p>
      <p className="mt-1 text-sm text-white/80">{sentence}</p>

      <dl className="mt-5 divide-y divide-white/25 border-t border-white/25 text-sm">
        <div className="flex justify-between py-2">
          <dt className="text-white/80">Owed to you</dt>
          <dd className="font-medium tabular-nums">{money.format(lent)}</dd>
        </div>
        <div className="flex justify-between py-2">
          <dt className="text-white/80">You owe</dt>
          <dd className="font-medium tabular-nums">{money.format(borrowed)}</dd>
        </div>
      </dl>

      <p className="text-xs text-white/70">Counts confirmed debts only.</p>
    </div>
  )
}
