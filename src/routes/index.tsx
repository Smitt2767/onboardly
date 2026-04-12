import { createDepartmentFn } from '@/features/setup/functions/create-department'
import { getDepartmentFn } from '@/features/setup/functions/get-department'
import { getDeptProviderKeysStatusFn } from '@/features/setup/functions/get-dept-provider-keys-status'
import { saveDeptProviderKeyFn } from '@/features/setup/functions/save-provider-key'
import { testProviderKeyFn } from '@/features/setup/functions/test-provider-key'
import { signIn, signOut, signUp, useSession } from '@/lib/auth/auth-client'
import { DEPARTMENT_TYPES, EMBEDDING_MODELS, GENERATION_MODELS, PROVIDERS } from '@/lib/constants/enums'
import type { DepartmentType, EmbeddingModel, GenerationModel } from '@/lib/constants/enums'
import { createFileRoute } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import { useEffect, useState } from 'react'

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

function CreateDepartmentForm() {
  const [name, setName] = useState('Engineering')
  const [type, setType] = useState<DepartmentType>(DEPARTMENT_TYPES[0])
  const [description, setDescription] = useState('Core engineering department')
  const [generationModel, setGenerationModel] = useState<GenerationModel>(GENERATION_MODELS[0])
  const [embeddingModel, setEmbeddingModel] = useState<EmbeddingModel>(EMBEDDING_MODELS[0])
  const [result, setResult] = useState<string | null>(null)

  const createDepartment = useServerFn(createDepartmentFn)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const res = await createDepartment({
        data: { name, type, description, generationModel, embeddingModel },
      })
      setResult(JSON.stringify(res, null, 2))
    } catch (err) {
      setResult(String(err))
    }
  }

  return (
    <div style={{ border: '1px solid #ccc', padding: 16, borderRadius: 8, marginTop: 24 }}>
      <h2>Create Department</h2>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
        <select value={type} onChange={(e) => setType(e.target.value as DepartmentType)}>
          {DEPARTMENT_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <input
          placeholder="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <select
          value={generationModel}
          onChange={(e) => setGenerationModel(e.target.value as GenerationModel)}
        >
          {GENERATION_MODELS.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
        <select
          value={embeddingModel}
          onChange={(e) => setEmbeddingModel(e.target.value as EmbeddingModel)}
        >
          {EMBEDDING_MODELS.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
        <button type="submit">Create Department</button>
      </form>
      {result && (
        <pre
          style={{
            marginTop: 12,
            fontSize: 12,
            overflow: 'auto',
            background: 'var(--color-muted, #f1f5f9)',
            color: 'var(--color-muted-foreground, #64748b)',
            padding: 8,
            borderRadius: 4,
          }}
        >
          {result}
        </pre>
      )}
    </div>
  )
}

function SaveProviderKeyForm() {
  const [apiKey, setApiKey] = useState('')
  const [result, setResult] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const saveProviderKey = useServerFn(saveDeptProviderKeyFn)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setResult(null)
    try {
      const res = await saveProviderKey({ data: { provider: 'google', apiKey } })
      setResult(JSON.stringify(res, null, 2))
    } catch (err) {
      setResult(String(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ border: '1px solid #ccc', padding: 16, borderRadius: 8, marginTop: 24 }}>
      <h2>Save Google API Key</h2>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <input
          placeholder="Google API Key"
          type="password"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
        />
        <button type="submit" disabled={loading}>
          {loading ? 'Validating & Saving...' : 'Save Key'}
        </button>
      </form>
      {result && (
        <pre
          style={{
            marginTop: 12,
            fontSize: 12,
            overflow: 'auto',
            background: 'var(--color-muted, #f1f5f9)',
            color: 'var(--color-muted-foreground, #64748b)',
            padding: 8,
            borderRadius: 4,
          }}
        >
          {result}
        </pre>
      )}
    </div>
  )
}

function DepartmentInfo() {
  const getDepartment = useServerFn(getDepartmentFn)
  const [data, setData] = useState<Record<string, unknown> | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)
    getDepartment()
      .then((res) => setData(res.data as Record<string, unknown>))
      .catch((err) => setError(String(err)))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div style={{ border: '1px solid #ccc', padding: 16, borderRadius: 8, marginTop: 24 }}>
      <h2>Department Info</h2>
      {loading && <div>Loading...</div>}
      {error && <div style={{ color: 'red' }}>{error}</div>}
      {data && (
        <div style={{ display: 'grid', gridTemplateColumns: '160px 1fr', gap: '4px 12px' }}>
          {Object.entries(data).map(([key, value]) => (
            <>
              <span key={`${key}-label`} style={{ fontWeight: 600 }}>{key}</span>
              <span key={`${key}-value`}>{String(value)}</span>
            </>
          ))}
        </div>
      )}
    </div>
  )
}

function ProviderKeysStatus() {
  const getStatus = useServerFn(getDeptProviderKeysStatusFn)
  const [data, setData] = useState<Record<string, unknown> | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)
    getStatus()
      .then((res) => setData(res.data as Record<string, unknown>))
      .catch((err) => setError(String(err)))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div style={{ border: '1px solid #ccc', padding: 16, borderRadius: 8, marginTop: 24 }}>
      <h2>Provider Keys Status</h2>
      {loading && <div>Loading...</div>}
      {error && <div style={{ color: 'red' }}>{error}</div>}
      {data && (
        <pre
          style={{
            margin: 0,
            fontSize: 12,
            overflow: 'auto',
            background: 'var(--color-muted, #f1f5f9)',
            color: 'var(--color-muted-foreground, #64748b)',
            padding: 8,
            borderRadius: 4,
          }}
        >
          {JSON.stringify(data, null, 2)}
        </pre>
      )}
    </div>
  )
}

function TestProviderKeyForm() {
  const [provider, setProvider] = useState<(typeof PROVIDERS)[number]>(PROVIDERS[0])
  const [result, setResult] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const testProviderKey = useServerFn(testProviderKeyFn)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setResult(null)
    try {
      const res = await testProviderKey({ data: { provider } })
      setResult(JSON.stringify(res, null, 2))
    } catch (err) {
      setResult(String(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ border: '1px solid #ccc', padding: 16, borderRadius: 8, marginTop: 24 }}>
      <h2>Test Provider Key</h2>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <select value={provider} onChange={(e) => setProvider(e.target.value as (typeof PROVIDERS)[number])}>
          {PROVIDERS.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
        <button type="submit" disabled={loading}>
          {loading ? 'Testing...' : 'Test Key'}
        </button>
      </form>
      {result && (
        <pre
          style={{
            marginTop: 12,
            fontSize: 12,
            overflow: 'auto',
            background: 'var(--color-muted, #f1f5f9)',
            color: 'var(--color-muted-foreground, #64748b)',
            padding: 8,
            borderRadius: 4,
          }}
        >
          {result}
        </pre>
      )}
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

      {session && <CreateDepartmentForm />}

      {session && <SaveProviderKeyForm />}

      {session && <DepartmentInfo />}

      {session && <ProviderKeysStatus />}

      {session && <TestProviderKeyForm />}

      {session && (
        <div style={{ marginTop: 24, border: '1px solid #ccc', padding: 16, borderRadius: 8 }}>
          <h2>Raw Session</h2>
          <pre style={{ fontSize: 12, overflow: 'auto' }}>{JSON.stringify(session, null, 2)}</pre>
        </div>
      )}
    </div>
  )
}
