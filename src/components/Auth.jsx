import { useState } from 'react'
import { supabase } from '../lib/supabase'

const SAMPLE = [
  { who: 'Mika', note: 'Lunch on Friday', amount: '+₱350.00', tone: 'text-green-700', status: 'confirmed', tag: 'bg-green-100 text-green-800' },
  { who: 'Ken', note: 'Concert ticket', amount: '−₱1,200.00', tone: 'text-red-700', status: 'pending', tag: 'bg-yellow-100 text-yellow-800' },
  { who: 'Jo', note: 'Groceries', amount: '+₱480.00', tone: 'text-green-700', status: 'paid', tag: 'bg-gray-100 text-gray-500' },
]

export default function Auth() {
  const [mode, setMode] = useState('login') // 'login' | 'signup'
  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')

  const isSignup = mode === 'signup'

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    setInfo('')

    if (isSignup) {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        // read by the handle_new_user trigger -> profiles.display_name
        options: { data: { display_name: displayName.trim() } },
      })
      if (signUpError) setError(signUpError.message)
      else if (!data.session) {
        // email confirmation is turned on in Supabase
        setInfo('Check your email to confirm your account, then log in.')
      }
    } else {
      const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })
      if (signInError) setError(signInError.message)
    }

    setLoading(false)
  }

  const inputClass = 'w-full rounded-lg border border-gray-300 px-3 py-2'

  return (
    <div className="grid min-h-screen md:grid-cols-[minmax(0,5fr)_minmax(0,4fr)]">
      <aside className="hidden flex-col justify-between bg-blue-600 p-10 text-white md:flex lg:p-14">
        <span className="text-xl font-semibold tracking-tight">debtNote</span>

        <div>
          <h1 className="max-w-md text-4xl font-semibold leading-tight lg:text-5xl">
            Keep track of who owes what.
          </h1>
          <p className="mt-4 max-w-sm text-white/80">
            Both people confirm every entry, so your numbers always match.
          </p>
        </div>

        <ul aria-hidden="true" className="divide-y divide-gray-200 overflow-hidden rounded-xl bg-white text-gray-900">
          {SAMPLE.map((row) => (
            <li key={row.who} className="flex items-center justify-between gap-4 px-4 py-3">
              <div className="min-w-0">
                <p className="font-medium">{row.who}</p>
                <p className="truncate text-sm text-gray-500">{row.note}</p>
              </div>
              <div className="shrink-0 text-right">
                <p className={`font-medium tabular-nums ${row.tone}`}>{row.amount}</p>
                <span className={`tag ${row.tag}`}>{row.status}</span>
              </div>
            </li>
          ))}
        </ul>
      </aside>

      <main className="flex items-center p-6 sm:p-10 lg:p-14">
        <div className="w-full max-w-sm">
          <p className="mb-8 text-xl font-semibold tracking-tight text-blue-600 md:hidden">debtNote</p>
          <h2 className="text-2xl font-semibold">{isSignup ? 'Create your account' : 'Log in'}</h2>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {isSignup && (
              <label className="block text-sm text-gray-600">
                Display name
                <input
                  type="text"
                  required
                  autoComplete="name"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className={`${inputClass} mt-1 text-gray-900`}
                />
              </label>
            )}
            <label className="block text-sm text-gray-600">
              Email
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`${inputClass} mt-1 text-gray-900`}
              />
            </label>
            <label className="block text-sm text-gray-600">
              Password
              <input
                type="password"
                required
                minLength={6}
                autoComplete={isSignup ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`${inputClass} mt-1 text-gray-900`}
              />
            </label>

            {error && <p className="text-sm text-red-700">{error}</p>}
            {info && <p className="text-sm text-green-700">{info}</p>}

            <button type="submit" disabled={loading} className="btn-solid w-full">
              {loading ? 'Please wait...' : isSignup ? 'Create account' : 'Log in'}
            </button>
          </form>

          <p className="mt-6 text-sm text-gray-600">
            {isSignup ? 'Already have an account? ' : "Don't have an account? "}
            <button
              type="button"
              onClick={() => {
                setMode(isSignup ? 'login' : 'signup')
                setError('')
                setInfo('')
              }}
              className="font-medium text-blue-600 underline underline-offset-2 hover:text-blue-700"
            >
              {isSignup ? 'Log in' : 'Create one'}
            </button>
          </p>
        </div>
      </main>
    </div>
  )
}
