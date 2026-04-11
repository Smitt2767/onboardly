import { signIn, signOut, signUp, useSession } from '@/lib/auth/auth-client'
import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'

export const Route = createFileRoute('/')({ component: App })

function SignUpForm() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    signUp.email({ name, email, password }).catch(console.error)
  }

  return (
    <div style={{ border: '1px solid #ccc', padding: 16, borderRadius: 8 }}>
      <h2>Sign Up</h2>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
        <input
          placeholder="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          placeholder="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button type="submit">Sign Up</button>
      </form>
    </div>
  )
}

function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    signIn.email({ email, password }).catch(console.error)
  }

  return (
    <div style={{ border: '1px solid #ccc', padding: 16, borderRadius: 8 }}>
      <h2>Login</h2>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <input
          placeholder="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          placeholder="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button type="submit">Login</button>
      </form>
    </div>
  )
}

function SessionInfo() {
  const { data: session, isPending } = useSession()

  if (isPending) return <div>Loading session...</div>
  if (!session) return <div>No active session</div>

  const { user } = session

  return (
    <div style={{ border: '1px solid #ccc', padding: 16, borderRadius: 8 }}>
      <h2>Session</h2>
      <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: '4px 12px' }}>
        <span style={{ fontWeight: 600 }}>ID</span>
        <span>{user.id}</span>
        <span style={{ fontWeight: 600 }}>Name</span>
        <span>{user.name}</span>
        <span style={{ fontWeight: 600 }}>Email</span>
        <span>{user.email}</span>
        <span style={{ fontWeight: 600 }}>Role</span>
        <span>{(user as any).role}</span>
        <span style={{ fontWeight: 600 }}>Verified</span>
        <span>{user.emailVerified ? 'Yes' : 'No'}</span>
        <span style={{ fontWeight: 600 }}>Created</span>
        <span>{new Date(user.createdAt).toLocaleString()}</span>
      </div>
      <button onClick={() => signOut().catch(console.error)} style={{ marginTop: 12 }}>
        Logout
      </button>
    </div>
  )
}

function App() {
  const { data: session } = useSession()

  return (
    <div style={{ maxWidth: 800, margin: '40px auto', padding: '0 16px' }}>
      <h1>Onboardly — Auth Test</h1>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
        <SignUpForm />
        <LoginForm />
      </div>

      <SessionInfo />

      {session && (
        <div style={{ marginTop: 24, border: '1px solid #ccc', padding: 16, borderRadius: 8 }}>
          <h2>Raw Session</h2>
          <pre style={{ fontSize: 12, overflow: 'auto' }}>{JSON.stringify(session, null, 2)}</pre>
        </div>
      )}
    </div>
  )
}
