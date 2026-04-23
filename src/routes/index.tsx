import { getActiveCohortFn } from '@/features/cohort/functions/get-active-cohort'
import type { CurriculumResult } from '@/features/curriculum/functions/get-curriculum'
import { getCurriculumFn } from '@/features/curriculum/functions/get-curriculum'
import { getCurriculumJobStatusFn } from '@/features/curriculum/functions/get-curriculum-job-status'
import { triggerCurriculumGenerationFn } from '@/features/curriculum/functions/trigger-curriculum-generation'
import type { DocumentStatus } from '@/features/documents/functions/get-documents-status'
import { getDocumentsStatusFn } from '@/features/documents/functions/get-documents-status'
import { retryDocumentFn } from '@/features/documents/functions/retry-document'
import { uploadDocumentFn } from '@/features/documents/functions/upload-document'
import type { ClientQuizQuestion } from '@/features/learning/dal/quizzes'
import { generateLessonFn } from '@/features/learning/functions/generate-lesson'
import { getLessonContentFn } from '@/features/learning/functions/get-lesson-content'
import type { LessonStatusEntry } from '@/features/learning/functions/get-lesson-status'
import { getLessonStatusFn } from '@/features/learning/functions/get-lesson-status'
import { generateQuizFn } from '@/features/learning/functions/generate-quiz'
import type { QuizStatusEntry } from '@/features/learning/functions/get-quiz-statuses'
import { getQuizStatusesFn } from '@/features/learning/functions/get-quiz-statuses'
import { getQuizStatusFn } from '@/features/learning/functions/get-quiz-status'
import { submitQuizFn } from '@/features/learning/functions/submit-quiz'
import { submitTaskFn } from '@/features/learning/functions/submit-task'
import { markSelfCompleteFn } from '@/features/learning/functions/mark-self-complete'
import { createDepartmentFn } from '@/features/setup/functions/create-department'
import { generateInviteLinkFn } from '@/features/setup/functions/generate-invite-link'
import { getDepartmentFn } from '@/features/setup/functions/get-department'
import { getDeptProviderKeysStatusFn } from '@/features/setup/functions/get-dept-provider-keys-status'
import { getIntakeFormSchemaFn } from '@/features/setup/functions/get-intake-form-schema'
import { saveIntakeFormSchemaFn } from '@/features/setup/functions/save-intake-form-schema'
import { saveDeptProviderKeyFn } from '@/features/setup/functions/save-provider-key'
import { submitIntakeFormFn } from '@/features/setup/functions/submit-intake-form'
import { testProviderKeyFn } from '@/features/setup/functions/test-provider-key'
import type { SkillEmbedStatus } from '@/features/skills/functions/get-skill-tree-status'
import { getSkillTreeStatusFn } from '@/features/skills/functions/get-skill-tree-status'
import { retrySkillEmbedFn } from '@/features/skills/functions/retry-skill-embed'
import { saveSkillTreeFn } from '@/features/skills/functions/save-skill-tree'
import { signIn, signOut, signUp, useSession } from '@/lib/auth/auth-client'
import type { DepartmentType, EmbeddingModel, GenerationModel } from '@/lib/constants/enums'
import {
  DEPARTMENT_TYPES,
  EMBEDDING_MODELS,
  GENERATION_MODELS,
  PROVIDERS,
} from '@/lib/constants/enums'
import { createFileRoute } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import { useCallback, useEffect, useRef, useState } from 'react'
import demoIntakeForm from '../../demo/intake-form.json'
import demoPrefillBeginner from '../../demo/intake-prefill-beginner.json'
import demoPrefillIntermediate from '../../demo/intake-prefill-intermediate.json'

export const Route = createFileRoute('/')({ component: App })

function SignUpForm() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [inviteToken, setInviteToken] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
     
    signUp
      .email({ name, email, password, ...(inviteToken ? { inviteToken } : {}) } as any)
      .catch(console.error)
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
        <input
          placeholder="Invite token (optional)"
          value={inviteToken}
          onChange={(e) => setInviteToken(e.target.value)}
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
              <span key={`${key}-label`} style={{ fontWeight: 600 }}>
                {key}
              </span>
              <span key={`${key}-value`}>{String(value)}</span>
            </>
          ))}
        </div>
      )}
    </div>
  )
}

function ActiveCohortSection() {
  const getActiveCohort = useServerFn(getActiveCohortFn)
  const [data, setData] = useState<{ id: string; name: string } | null | undefined>(undefined)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)
    getActiveCohort()
      .then((res) => setData(res.data))
      .catch((err) => setError(String(err)))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div style={{ border: '1px solid #ccc', padding: 16, borderRadius: 8, marginTop: 24 }}>
      <h2>Active Cohort</h2>
      {loading && <div>Loading...</div>}
      {error && <div style={{ color: 'red' }}>{error}</div>}
      {!loading && !error && data === null && (
        <div style={{ color: '#888', fontSize: 14 }}>No active cohort found.</div>
      )}
      {data && (
        <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: '4px 12px' }}>
          <span style={{ fontWeight: 600 }}>ID</span>
          <span>{data.id}</span>
          <span style={{ fontWeight: 600 }}>Name</span>
          <span>{data.name}</span>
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
        <select
          value={provider}
          onChange={(e) => setProvider(e.target.value as (typeof PROVIDERS)[number])}
        >
          {PROVIDERS.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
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

function DocumentUploadSection() {
  const uploadDocument = useServerFn(uploadDocumentFn)
  const getDocumentsStatus = useServerFn(getDocumentsStatusFn)
  const retryDocument = useServerFn(retryDocumentFn)

  const [documents, setDocuments] = useState<DocumentStatus[]>([])
  const [uploading, setUploading] = useState(false)
  const [retryingId, setRetryingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const fetchStatus = useCallback(async () => {
    try {
      const res = await getDocumentsStatus()
      setDocuments(res.data)
    } catch (err) {
      console.error('Poll error:', err)
    }
  }, [getDocumentsStatus])

  useEffect(() => {
    fetchStatus()
    pollRef.current = setInterval(fetchStatus, 3000)
    return () => {
      if (pollRef.current) clearInterval(pollRef.current)
    }
  }, [fetchStatus])

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? [])
    if (files.length === 0) return

    setUploading(true)
    setError(null)

    try {
      await Promise.all(
        files.map(async (file) => {
          const arrayBuffer = await file.arrayBuffer()
          const bytes = new Uint8Array(arrayBuffer)
          let binary = ''
          for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i])
          const fileBase64 = btoa(binary)

          const mimeType = file.name.endsWith('.md') ? 'text/markdown' : 'text/plain'
          await uploadDocument({ data: { fileName: file.name, mimeType, fileBase64 } })
        }),
      )
      await fetchStatus()
    } catch (err) {
      setError(String(err))
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const handleRetry = async (documentId: string) => {
    setRetryingId(documentId)
    setError(null)
    try {
      await retryDocument({ data: { documentId } })
      await fetchStatus()
    } catch (err) {
      setError(String(err))
    } finally {
      setRetryingId(null)
    }
  }

  return (
    <div style={{ border: '1px solid #ccc', padding: 16, borderRadius: 8, marginTop: 24 }}>
      <h2>Document Upload</h2>

      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
        <input
          ref={fileInputRef}
          type="file"
          accept=".md,.txt"
          multiple
          disabled={uploading}
          onChange={handleFileChange}
        />
        {uploading && <span>Uploading...</span>}
      </div>

      {error && <div style={{ color: 'red', marginBottom: 12 }}>{error}</div>}

      {documents.length === 0 ? (
        <div style={{ color: '#888', fontSize: 14 }}>No documents uploaded yet.</div>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ background: 'var(--color-muted, #f1f5f9)' }}>
              {['Name', 'Status', 'Step', 'Progress', 'Chunks', ''].map((h) => (
                <th
                  key={h}
                  style={{
                    textAlign: 'left',
                    padding: '6px 8px',
                    borderBottom: '1px solid var(--color-border, #ddd)',
                    color: 'var(--color-muted-foreground, #64748b)',
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {documents.map((doc) => (
              <tr key={doc.id} style={{ borderBottom: '1px solid var(--color-border, #eee)' }}>
                <td
                  style={{
                    padding: '6px 8px',
                    maxWidth: 200,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {doc.name}
                </td>
                <td style={{ padding: '6px 8px' }}>
                  <span
                    style={{
                      padding: '2px 8px',
                      borderRadius: 12,
                      fontSize: 11,
                      fontWeight: 600,
                      background:
                        doc.status === 'ready'
                          ? '#dcfce7'
                          : doc.status === 'failed'
                            ? '#fee2e2'
                            : '#fef9c3',
                      color:
                        doc.status === 'ready'
                          ? '#166534'
                          : doc.status === 'failed'
                            ? '#991b1b'
                            : '#854d0e',
                    }}
                  >
                    {doc.status}
                  </span>
                </td>
                <td style={{ padding: '6px 8px', color: '#555' }}>{doc.processStep ?? '—'}</td>
                <td style={{ padding: '6px 8px' }}>
                  {doc.processProgress != null ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <div
                        style={{
                          width: 80,
                          height: 6,
                          background: '#e5e7eb',
                          borderRadius: 3,
                          overflow: 'hidden',
                        }}
                      >
                        <div
                          style={{
                            width: `${doc.processProgress}%`,
                            height: '100%',
                            background: doc.status === 'ready' ? '#16a34a' : '#3b82f6',
                            borderRadius: 3,
                            transition: 'width 0.3s',
                          }}
                        />
                      </div>
                      <span style={{ fontSize: 11 }}>{doc.processProgress}%</span>
                    </div>
                  ) : (
                    '—'
                  )}
                </td>
                <td style={{ padding: '6px 8px' }}>{doc.chunkCount ?? '—'}</td>
                <td style={{ padding: '6px 8px' }}>
                  {doc.status === 'failed' && (
                    <button
                      onClick={() => handleRetry(doc.id)}
                      disabled={retryingId === doc.id}
                      style={{ fontSize: 11, padding: '2px 8px', cursor: 'pointer' }}
                    >
                      {retryingId === doc.id ? 'Retrying...' : 'Retry'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

function SkillTreeSave() {
  const [result, setResult] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const save = useServerFn(saveSkillTreeFn)

  const handleSave = async () => {
    setLoading(true)
    try {
      const res = await save({
        data: {
          categories: [
            {
              name: 'HTML',
              colour: '#e34c26',
              position: 0,
              skills: [
                {
                  name: 'Document Structure',
                  description: 'Write valid HTML5 documents with correct DOCTYPE, head, and body',
                  estimatedHours: 2,
                  completionType: 'self_mark',
                  position: 0,
                },
                {
                  name: 'Semantic Tags',
                  description:
                    'Use header, nav, main, article, section, aside, footer appropriately',
                  estimatedHours: 2,
                  completionType: 'quiz',
                  position: 1,
                },
                {
                  name: 'Text & Inline Elements',
                  description: 'Use headings, paragraphs, strong, em, links, and lists correctly',
                  estimatedHours: 1,
                  completionType: 'self_mark',
                  position: 2,
                },
                {
                  name: 'Images & Media',
                  description: 'Embed images with proper src, alt, and sizing attributes',
                  estimatedHours: 1,
                  completionType: 'self_mark',
                  position: 3,
                },
                {
                  name: 'Forms & Inputs',
                  description:
                    'Build accessible forms using input types, labels, fieldsets, and validation attributes',
                  estimatedHours: 3,
                  completionType: 'code',
                  position: 4,
                },
                {
                  name: 'Accessibility Basics',
                  description:
                    'Write HTML that works with screen readers using ARIA attributes and semantic structure',
                  estimatedHours: 3,
                  completionType: 'written',
                  position: 5,
                },
              ],
            },
            {
              name: 'CSS',
              colour: '#264de4',
              position: 1,
              skills: [
                {
                  name: 'Selectors & Specificity',
                  description:
                    'Target elements with element, class, ID, pseudo-class, and attribute selectors',
                  estimatedHours: 2,
                  completionType: 'quiz',
                  position: 0,
                },
                {
                  name: 'Box Model',
                  description:
                    'Understand and control margin, border, padding, width, and box-sizing',
                  estimatedHours: 2,
                  completionType: 'self_mark',
                  position: 1,
                },
                {
                  name: 'Typography',
                  description:
                    'Control font-family, size, weight, line-height, and color using rem units',
                  estimatedHours: 1,
                  completionType: 'self_mark',
                  position: 2,
                },
                {
                  name: 'Colors & Backgrounds',
                  description:
                    'Apply colors using hex, rgb, hsl; use background images and gradients',
                  estimatedHours: 1,
                  completionType: 'self_mark',
                  position: 3,
                },
                {
                  name: 'Flexbox',
                  description:
                    'Build one-dimensional layouts using flex-direction, justify-content, align-items, and flex grow',
                  estimatedHours: 3,
                  completionType: 'code',
                  position: 4,
                },
                {
                  name: 'CSS Grid',
                  description:
                    'Create two-dimensional layouts using grid-template-columns, grid-template-areas, and the fr unit',
                  estimatedHours: 3,
                  completionType: 'code',
                  position: 5,
                },
                {
                  name: 'Responsive Design',
                  description: 'Apply mobile-first styling with media queries and fluid sizing',
                  estimatedHours: 3,
                  completionType: 'code',
                  position: 6,
                },
              ],
            },
            {
              name: 'JavaScript',
              colour: '#f7df1e',
              position: 2,
              skills: [
                {
                  name: 'Variables & Data Types',
                  description:
                    'Use const/let, understand strings, numbers, booleans, arrays, and objects',
                  estimatedHours: 2,
                  completionType: 'quiz',
                  position: 0,
                },
                {
                  name: 'Operators & Conditionals',
                  description:
                    'Use comparison operators (===), logical operators, if/else, and ternary expressions',
                  estimatedHours: 2,
                  completionType: 'self_mark',
                  position: 1,
                },
                {
                  name: 'Functions & Arrow Functions',
                  description:
                    'Declare and invoke functions, use parameters, return values, and arrow syntax',
                  estimatedHours: 2,
                  completionType: 'code',
                  position: 2,
                },
                {
                  name: 'Array Methods',
                  description:
                    'Use map, filter, reduce, find, includes; understand immutability and spread',
                  estimatedHours: 3,
                  completionType: 'code',
                  position: 3,
                },
                {
                  name: 'Objects & Destructuring',
                  description:
                    'Create and access objects, use spread, destructuring, and Object methods',
                  estimatedHours: 3,
                  completionType: 'self_mark',
                  position: 4,
                },
                {
                  name: 'DOM Manipulation',
                  description:
                    'Select, read, modify, create, and remove elements using querySelector and classList',
                  estimatedHours: 3,
                  completionType: 'code',
                  position: 5,
                },
                {
                  name: 'Event Handling',
                  description:
                    'Attach event listeners for click, submit, input; use event delegation and preventDefault',
                  estimatedHours: 3,
                  completionType: 'code',
                  position: 6,
                },
              ],
            },
            {
              name: 'React',
              colour: '#61dafb',
              position: 3,
              skills: [
                {
                  name: 'JSX',
                  description:
                    'Write JSX with expressions, conditional rendering, and correct attribute names',
                  estimatedHours: 2,
                  completionType: 'written',
                  position: 0,
                },
                {
                  name: 'Functional Components',
                  description:
                    'Create reusable components that return JSX and compose them in a tree',
                  estimatedHours: 2,
                  completionType: 'code',
                  position: 1,
                },
                {
                  name: 'Props',
                  description:
                    'Pass data into components via props, use default props, and pass children',
                  estimatedHours: 2,
                  completionType: 'code',
                  position: 2,
                },
                {
                  name: 'useState',
                  description:
                    'Manage local component state, update it with setter functions, avoid direct mutation',
                  estimatedHours: 3,
                  completionType: 'code',
                  position: 3,
                },
                {
                  name: 'Rendering Lists',
                  description: 'Map arrays to JSX elements with unique key props',
                  estimatedHours: 2,
                  completionType: 'code',
                  position: 4,
                },
                {
                  name: 'useEffect',
                  description:
                    'Fetch data and run side effects after render with correct dependency arrays',
                  estimatedHours: 3,
                  completionType: 'code',
                  position: 5,
                },
              ],
            },
            {
              name: 'Git & GitHub',
              colour: '#f05032',
              position: 4,
              skills: [
                {
                  name: 'Core Commands',
                  description:
                    'Use git init, add, commit, status, log, and diff for everyday version control',
                  estimatedHours: 2,
                  completionType: 'self_mark',
                  position: 0,
                },
                {
                  name: 'Branching',
                  description:
                    'Create, switch, and delete branches; understand when and why to branch',
                  estimatedHours: 2,
                  completionType: 'self_mark',
                  position: 1,
                },
                {
                  name: 'Remote Workflow',
                  description: 'Clone repos, push branches, pull updates, and work with origin',
                  estimatedHours: 2,
                  completionType: 'self_mark',
                  position: 2,
                },
                {
                  name: 'Pull Requests',
                  description: 'Open PRs on GitHub, write descriptions, respond to review feedback',
                  estimatedHours: 2,
                  completionType: 'written',
                  position: 3,
                },
                {
                  name: 'Merge Conflicts',
                  description: 'Identify, understand, and resolve merge conflicts manually',
                  estimatedHours: 3,
                  completionType: 'self_mark',
                  position: 4,
                },
                {
                  name: '.gitignore',
                  description:
                    'Exclude secrets, build artifacts, and OS files from version control',
                  estimatedHours: 1,
                  completionType: 'written',
                  position: 5,
                },
              ],
            },
          ],
        },
      })
      setResult(JSON.stringify(res, null, 2))
    } catch (e) {
      setResult(String(e))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ marginTop: 24, border: '1px solid #ccc', padding: 16, borderRadius: 8 }}>
      <h2>Skill Tree — Save</h2>
      <button
        onClick={handleSave}
        disabled={loading}
        style={{ padding: '6px 16px', cursor: 'pointer' }}
      >
        {loading ? 'Saving...' : 'Save demo tree (5 categories, 32 skills)'}
      </button>
      {result && <pre style={{ fontSize: 12, marginTop: 8, overflow: 'auto' }}>{result}</pre>}
    </div>
  )
}

function SkillTreeView() {
  const [skills, setSkills] = useState<SkillEmbedStatus[]>([])
  const [retryingId, setRetryingId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const getStatus = useServerFn(getSkillTreeStatusFn)
  const retryEmbed = useServerFn(retrySkillEmbedFn)

  const fetchStatus = useCallback(async () => {
    try {
      const res = await getStatus()
      setSkills(res.data)
    } catch (err) {
      console.error('Poll error:', err)
    }
  }, [getStatus])

  useEffect(() => {
    fetchStatus()
    pollRef.current = setInterval(fetchStatus, 3000)
    return () => {
      if (pollRef.current) clearInterval(pollRef.current)
    }
  }, [fetchStatus])

  const handleRetry = async (skillId: string) => {
    setRetryingId(skillId)
    setError(null)
    try {
      await retryEmbed({ data: { skillId } })
      await fetchStatus()
    } catch (err) {
      setError(String(err))
    } finally {
      setRetryingId(null)
    }
  }

  return (
    <div style={{ marginTop: 24, border: '1px solid #ccc', padding: 16, borderRadius: 8 }}>
      <h2>Skill Tree — Embed Status</h2>

      {error && <div style={{ color: 'red', marginBottom: 12 }}>{error}</div>}

      {skills.length === 0 ? (
        <div style={{ color: '#888', fontSize: 14 }}>No skills found.</div>
      ) : (
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ background: 'var(--color-muted, #f1f5f9)' }}>
              {['Skill', 'Status', 'Step', ''].map((h) => (
                <th
                  key={h}
                  style={{
                    textAlign: 'left',
                    padding: '6px 8px',
                    borderBottom: '1px solid var(--color-border, #ddd)',
                    color: 'var(--color-muted-foreground, #64748b)',
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {skills.map((skill) => (
              <tr key={skill.id} style={{ borderBottom: '1px solid var(--color-border, #eee)' }}>
                <td
                  style={{
                    padding: '6px 8px',
                    maxWidth: 240,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {skill.name}
                </td>
                <td style={{ padding: '6px 8px' }}>
                  <span
                    style={{
                      padding: '2px 8px',
                      borderRadius: 12,
                      fontSize: 11,
                      fontWeight: 600,
                      background:
                        skill.embedStatus === 'ready'
                          ? '#dcfce7'
                          : skill.embedStatus === 'failed'
                            ? '#fee2e2'
                            : skill.embedStatus === 'processing'
                              ? '#dbeafe'
                              : '#fef9c3',
                      color:
                        skill.embedStatus === 'ready'
                          ? '#166534'
                          : skill.embedStatus === 'failed'
                            ? '#991b1b'
                            : skill.embedStatus === 'processing'
                              ? '#1e40af'
                              : '#854d0e',
                    }}
                  >
                    {skill.embedStatus}
                  </span>
                </td>
                <td style={{ padding: '6px 8px', color: '#555' }}>{skill.embedStep ?? '—'}</td>
                <td style={{ padding: '6px 8px' }}>
                  {skill.embedStatus === 'failed' && (
                    <button
                      onClick={() => handleRetry(skill.id)}
                      disabled={retryingId === skill.id}
                      style={{ fontSize: 11, padding: '2px 8px', cursor: 'pointer' }}
                    >
                      {retryingId === skill.id ? 'Retrying...' : 'Retry'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

function IntakeFormSchemaSave() {
  const [result, setResult] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const save = useServerFn(saveIntakeFormSchemaFn)

  const handleSave = async () => {
    setLoading(true)
    try {
       
      const res = await save({ data: demoIntakeForm as any })
      setResult(JSON.stringify(res, null, 2))
    } catch (e) {
      setResult(String(e))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ marginTop: 24, border: '1px solid #ccc', padding: 16, borderRadius: 8 }}>
      <h2>Intake Form Schema — Save</h2>
      <button
        onClick={handleSave}
        disabled={loading}
        style={{ padding: '6px 16px', cursor: 'pointer' }}
      >
        {loading ? 'Saving...' : `Save demo schema (${demoIntakeForm.fields.length} fields)`}
      </button>
      {result && <pre style={{ fontSize: 12, marginTop: 8, overflow: 'auto' }}>{result}</pre>}
    </div>
  )
}

function GenerateInviteLink() {
  const [result, setResult] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const generateInviteLink = useServerFn(generateInviteLinkFn)

  async function handleGenerate() {
    setLoading(true)
    setResult(null)
    try {
      const res = await generateInviteLink({ data: {} })
      setResult(JSON.stringify(res, null, 2))
    } catch (err) {
      setResult(err instanceof Error ? err.message : String(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ marginTop: 24, border: '1px solid #ccc', padding: 16, borderRadius: 8 }}>
      <h2>Invite Link — Generate</h2>
      <button
        onClick={handleGenerate}
        disabled={loading}
        style={{ padding: '6px 16px', cursor: 'pointer' }}
      >
        {loading ? 'Generating...' : 'Generate invite link'}
      </button>
      {result && <pre style={{ fontSize: 12, marginTop: 8, overflow: 'auto' }}>{result}</pre>}
    </div>
  )
}

type JobStatus = {
  id: string
  status: 'pending' | 'processing' | 'complete' | 'failed'
  step: string | null
  progress: number
  errorMessage: string | null
} | null

function IntakeFormSection({ onSubmitted }: { onSubmitted: () => void }) {
  const getSchema = useServerFn(getIntakeFormSchemaFn)
  const submitForm = useServerFn(submitIntakeFormFn)
  const [schema, setSchema] = useState<{ schemaId: string; fields: unknown[] } | null>(null)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [timezone, setTimezone] = useState('Asia/Kolkata')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleLoadSchema = async () => {
    setError(null)
    try {
      const res = await getSchema()
      setSchema(res.data as { schemaId: string; fields: unknown[] })
    } catch (err) {
      setError(String(err))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      await submitForm({ data: { answers, timezone } })
      onSubmitted()
    } catch (err) {
      setError(String(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <button onClick={handleLoadSchema} style={{ marginBottom: 12, padding: '4px 12px' }}>
        Load Schema
      </button>
      {schema && (
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {(schema.fields as Array<{ id: string; label: string; type: string }>).map((field) => (
            <div key={field.id}>
              <label style={{ display: 'block', fontWeight: 600, marginBottom: 2 }}>
                {field.label}
              </label>
              <input
                placeholder={`Answer for ${field.id}`}
                value={answers[field.id] ?? ''}
                onChange={(e) => setAnswers((prev) => ({ ...prev, [field.id]: e.target.value }))}
                style={{ width: '100%' }}
              />
            </div>
          ))}
          <div>
            <label style={{ display: 'block', fontWeight: 600, marginBottom: 2 }}>Timezone</label>
            <input
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              style={{ width: '100%' }}
            />
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={() => setAnswers(demoPrefillBeginner.answers)}
              style={{ padding: '6px 14px', opacity: 0.7 }}
            >
              Autofill: {demoPrefillBeginner.label}
            </button>
            <button
              type="button"
              onClick={() => setAnswers(demoPrefillIntermediate.answers)}
              style={{ padding: '6px 14px', opacity: 0.7 }}
            >
              Autofill: {demoPrefillIntermediate.label}
            </button>
            <button
              type="submit"
              disabled={loading}
              style={{ padding: '6px 16px', marginLeft: 'auto' }}
            >
              {loading ? 'Submitting...' : 'Submit Intake Form'}
            </button>
          </div>
        </form>
      )}
      {error && <div style={{ color: 'red', marginTop: 8 }}>{error}</div>}
    </div>
  )
}

function LessonStatusBadge({
  skillId,
  lessonStatuses,
  onGenerate,
  generating,
  onView,
}: {
  skillId: string
  lessonStatuses: LessonStatusEntry[]
  onGenerate: (skillId: string) => void
  generating: string | null
  onView: (skillId: string) => void
}) {
  const entry = lessonStatuses.find((s) => s.skillId === skillId)
  const status = entry?.lessonStatus ?? 'not_generated'
  const isGenerating = generating === skillId || status === 'generating'

  if (isGenerating) {
    return (
      <span style={{ fontSize: 11, color: '#1e40af', fontStyle: 'italic' }}>Generating...</span>
    )
  }
  if (status === 'ready') {
    return (
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <span
          style={{
            padding: '1px 8px',
            borderRadius: 10,
            fontSize: 11,
            fontWeight: 600,
            background: '#dcfce7',
            color: '#166534',
          }}
        >
          Ready
        </span>
        <button
          onClick={() => onView(skillId)}
          style={{ fontSize: 11, padding: '2px 8px', cursor: 'pointer' }}
        >
          View
        </button>
      </div>
    )
  }
  if (status === 'failed') {
    return (
      <button
        onClick={() => onGenerate(skillId)}
        style={{ fontSize: 11, padding: '2px 8px', cursor: 'pointer', color: '#991b1b' }}
      >
        Retry
      </button>
    )
  }
  return (
    <button
      onClick={() => onGenerate(skillId)}
      style={{ fontSize: 11, padding: '2px 8px', cursor: 'pointer' }}
    >
      Generate
    </button>
  )
}

function QuizStatusBadge({
  skillId,
  completionType,
  quizStatuses,
  onGenerate,
  generating,
  onTake,
}: {
  skillId: string
  completionType: string
  quizStatuses: QuizStatusEntry[]
  onGenerate: (skillId: string) => void
  generating: string | null
  onTake: (skillId: string) => void
}) {
  if (completionType !== 'quiz') return null

  const entry = quizStatuses.find((s) => s.skillId === skillId)
  const status = entry?.quizStatus ?? 'not_generated'
  const isCompleted = entry?.status === 'completed'
  const isGenerating = generating === skillId || status === 'generating'

  if (isCompleted) {
    return (
      <span
        style={{
          padding: '1px 8px',
          borderRadius: 10,
          fontSize: 11,
          fontWeight: 600,
          background: '#dcfce7',
          color: '#166534',
        }}
      >
        Passed
      </span>
    )
  }
  if (isGenerating) {
    return (
      <span style={{ fontSize: 11, color: '#1e40af', fontStyle: 'italic' }}>Generating...</span>
    )
  }
  if (status === 'ready') {
    return (
      <button
        onClick={() => onTake(skillId)}
        style={{ fontSize: 11, padding: '2px 8px', cursor: 'pointer' }}
      >
        Take Quiz
      </button>
    )
  }
  if (status === 'failed') {
    return (
      <button
        onClick={() => onGenerate(skillId)}
        style={{ fontSize: 11, padding: '2px 8px', cursor: 'pointer', color: '#991b1b' }}
      >
        Retry Quiz
      </button>
    )
  }
  return (
    <button
      onClick={() => onGenerate(skillId)}
      style={{ fontSize: 11, padding: '2px 8px', cursor: 'pointer' }}
    >
      Start Quiz
    </button>
  )
}

function CompletionBadge({
  skillId,
  skillName,
  completionType,
  quizStatuses,
  onGenerateQuiz,
  generatingQuiz,
  onTakeQuiz,
  onOpenTask,
  onMarkSelfComplete,
  markingSelf,
}: {
  skillId: string
  skillName: string
  completionType: string
  quizStatuses: QuizStatusEntry[]
  onGenerateQuiz: (skillId: string) => void
  generatingQuiz: string | null
  onTakeQuiz: (skillId: string) => void
  onOpenTask: (skillId: string, skillName: string, completionType: 'code' | 'written') => void
  onMarkSelfComplete: (skillId: string) => void
  markingSelf: string | null
}) {
  if (completionType === 'quiz') {
    return (
      <QuizStatusBadge
        skillId={skillId}
        completionType={completionType}
        quizStatuses={quizStatuses}
        onGenerate={onGenerateQuiz}
        generating={generatingQuiz}
        onTake={onTakeQuiz}
      />
    )
  }

  const entry = quizStatuses.find((s) => s.skillId === skillId)
  const overallStatus = entry?.status

  if (overallStatus === 'completed') {
    return (
      <span
        style={{
          padding: '1px 8px',
          borderRadius: 10,
          fontSize: 11,
          fontWeight: 600,
          background: '#dcfce7',
          color: '#166534',
        }}
      >
        Done
      </span>
    )
  }
  if (overallStatus === 'pending_review') {
    return (
      <span
        style={{
          padding: '1px 8px',
          borderRadius: 10,
          fontSize: 11,
          fontWeight: 600,
          background: '#fef9c3',
          color: '#854d0e',
        }}
      >
        Under Review
      </span>
    )
  }
  if (completionType === 'self_mark') {
    return (
      <button
        onClick={() => onMarkSelfComplete(skillId)}
        disabled={markingSelf === skillId}
        style={{ fontSize: 11, padding: '2px 8px', cursor: 'pointer' }}
      >
        {markingSelf === skillId ? 'Marking...' : 'Mark Done'}
      </button>
    )
  }
  return (
    <button
      onClick={() => onOpenTask(skillId, skillName, completionType as 'code' | 'written')}
      style={{ fontSize: 11, padding: '2px 8px', cursor: 'pointer' }}
    >
      Submit
    </button>
  )
}

function CurriculumOutlineView({
  outline,
  lessonStatuses,
  onGenerateLesson,
  generatingSkillId,
  onViewLesson,
  quizStatuses,
  onGenerateQuiz,
  generatingQuizSkillId,
  onTakeQuiz,
  onOpenTask,
  onMarkSelfComplete,
  markingSelfSkillId,
}: {
  outline: Record<string, unknown>
  lessonStatuses: LessonStatusEntry[]
  onGenerateLesson: (skillId: string) => void
  generatingSkillId: string | null
  onViewLesson: (skillId: string) => void
  quizStatuses: QuizStatusEntry[]
  onGenerateQuiz: (skillId: string) => void
  generatingQuizSkillId: string | null
  onTakeQuiz: (skillId: string) => void
  onOpenTask: (skillId: string, skillName: string, completionType: 'code' | 'written') => void
  onMarkSelfComplete: (skillId: string) => void
  markingSelfSkillId: string | null
}) {
  type Week = {
    weekNumber: number
    theme: string
    weeklyGoal: string
    totalHoursThisWeek: number
    encouragement: string
    skills: Array<{
      skillId: string
      skillName: string
      priority: string
      adjustedHours: number
      completionType: string
      personalizedNote: string
      dailyBreakdown: Array<{ day: string; task: string; durationMinutes: number }>
    }>
  }
  type Outline = {
    totalAvailableHours: number
    totalSkillHours: number
    pacingNote: string
    weeks: Week[]
    deferredSkills: Array<{ skillName: string; reason: string }>
  }

  const data = outline as Outline
  const [expandedWeek, setExpandedWeek] = useState<number | null>(null)

  return (
    <div style={{ marginTop: 12 }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          gap: 8,
          marginBottom: 12,
          fontSize: 13,
        }}
      >
        {[
          { label: 'AVAILABLE HOURS', value: `${data.totalAvailableHours}h` },
          { label: 'SKILL HOURS', value: `${data.totalSkillHours}h` },
          { label: 'WEEKS', value: String(data.weeks.length) },
        ].map((stat) => (
          <div
            key={stat.label}
            style={{
              background: 'var(--color-muted)',
              padding: 8,
              borderRadius: 6,
              border: '1px solid var(--color-border)',
            }}
          >
            <div style={{ color: 'var(--color-muted-foreground)', fontSize: 11, fontWeight: 600 }}>
              {stat.label}
            </div>
            <div style={{ fontWeight: 700, fontSize: 18 }}>{stat.value}</div>
          </div>
        ))}
      </div>

      <div
        style={{
          fontSize: 12,
          color: 'var(--color-muted-foreground)',
          marginBottom: 12,
          fontStyle: 'italic',
        }}
      >
        {data.pacingNote}
      </div>

      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13, marginBottom: 12 }}>
        <thead>
          <tr style={{ background: 'var(--color-muted)' }}>
            {['Week', 'Theme', 'Goal', 'Hours', 'Skills', ''].map((h) => (
              <th
                key={h}
                style={{
                  textAlign: 'left',
                  padding: '6px 8px',
                  borderBottom: '1px solid var(--color-border)',
                  color: 'var(--color-muted-foreground)',
                  fontWeight: 600,
                  fontSize: 11,
                }}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.weeks.map((week) => (
            <>
              <tr
                key={week.weekNumber}
                style={{ borderBottom: '1px solid var(--color-border)', cursor: 'pointer' }}
                onClick={() =>
                  setExpandedWeek(expandedWeek === week.weekNumber ? null : week.weekNumber)
                }
              >
                <td style={{ padding: '6px 8px', fontWeight: 700 }}>W{week.weekNumber}</td>
                <td style={{ padding: '6px 8px' }}>{week.theme}</td>
                <td
                  style={{
                    padding: '6px 8px',
                    maxWidth: 200,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {week.weeklyGoal}
                </td>
                <td style={{ padding: '6px 8px' }}>{week.totalHoursThisWeek}h</td>
                <td style={{ padding: '6px 8px' }}>{week.skills.length}</td>
                <td style={{ padding: '6px 8px', color: '#3b82f6', fontSize: 11 }}>
                  {expandedWeek === week.weekNumber ? 'collapse' : 'expand'}
                </td>
              </tr>
              {expandedWeek === week.weekNumber && (
                <tr key={`${week.weekNumber}-detail`}>
                  <td
                    colSpan={6}
                    style={{
                      padding: '8px 16px',
                      background: 'var(--color-muted)',
                      borderBottom: '1px solid var(--color-border)',
                    }}
                  >
                    <div
                      style={{
                        fontSize: 12,
                        color: 'var(--color-muted-foreground)',
                        marginBottom: 8,
                        fontStyle: 'italic',
                      }}
                    >
                      {week.encouragement}
                    </div>
                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
                      <thead>
                        <tr>
                          {[
                            'Skill',
                            'Priority',
                            'Hours',
                            'Type',
                            'Note',
                            'Lesson',
                            'Completion',
                          ].map((h) => (
                            <th
                              key={h}
                              style={{
                                textAlign: 'left',
                                padding: '4px 8px',
                                borderBottom: '1px solid var(--color-border)',
                                color: 'var(--color-muted-foreground)',
                                fontSize: 10,
                                fontWeight: 600,
                              }}
                            >
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {week.skills.map((skill) => (
                          <tr
                            key={skill.skillId}
                            style={{ borderBottom: '1px solid var(--color-border)' }}
                          >
                            <td style={{ padding: '4px 8px', fontWeight: 600 }}>
                              {skill.skillName}
                            </td>
                            <td style={{ padding: '4px 8px' }}>
                              <span
                                style={{
                                  padding: '1px 6px',
                                  borderRadius: 10,
                                  fontSize: 10,
                                  fontWeight: 600,
                                  background: skill.priority === 'core' ? '#1e3a5f' : '#3d2e00',
                                  color: skill.priority === 'core' ? '#93c5fd' : '#fcd34d',
                                }}
                              >
                                {skill.priority}
                              </span>
                            </td>
                            <td style={{ padding: '4px 8px' }}>{skill.adjustedHours}h</td>
                            <td
                              style={{ padding: '4px 8px', color: 'var(--color-muted-foreground)' }}
                            >
                              {skill.completionType}
                            </td>
                            <td
                              style={{
                                padding: '4px 8px',
                                color: 'var(--color-muted-foreground)',
                                maxWidth: 200,
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {skill.personalizedNote}
                            </td>
                            <td style={{ padding: '4px 8px' }}>
                              <LessonStatusBadge
                                skillId={skill.skillId}
                                lessonStatuses={lessonStatuses}
                                onGenerate={onGenerateLesson}
                                generating={generatingSkillId}
                                onView={onViewLesson}
                              />
                            </td>
                            <td style={{ padding: '4px 8px' }}>
                              <CompletionBadge
                                skillId={skill.skillId}
                                skillName={skill.skillName}
                                completionType={skill.completionType}
                                quizStatuses={quizStatuses}
                                onGenerateQuiz={onGenerateQuiz}
                                generatingQuiz={generatingQuizSkillId}
                                onTakeQuiz={onTakeQuiz}
                                onOpenTask={onOpenTask}
                                onMarkSelfComplete={onMarkSelfComplete}
                                markingSelf={markingSelfSkillId}
                              />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </td>
                </tr>
              )}
            </>
          ))}
        </tbody>
      </table>

      {data.deferredSkills.length > 0 && (
        <div>
          <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 4 }}>
            Deferred Skills ({data.deferredSkills.length})
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12 }}>
            <thead>
              <tr style={{ background: 'var(--color-muted)' }}>
                {['Skill', 'Reason'].map((h) => (
                  <th
                    key={h}
                    style={{
                      textAlign: 'left',
                      padding: '4px 8px',
                      borderBottom: '1px solid var(--color-border)',
                      color: 'var(--color-muted-foreground)',
                      fontSize: 10,
                      fontWeight: 600,
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.deferredSkills.map((s) => (
                <tr key={s.skillName} style={{ borderBottom: '1px solid var(--color-border)' }}>
                  <td style={{ padding: '4px 8px', fontWeight: 600 }}>{s.skillName}</td>
                  <td style={{ padding: '4px 8px', color: 'var(--color-muted-foreground)' }}>
                    {s.reason}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

type ActiveQuiz = {
  skillId: string
  skillName: string
  quizId: string
  questions: ClientQuizQuestion[]
}

type ActiveTask = {
  skillId: string
  skillName: string
  completionType: 'code' | 'written'
}

type QuizResult = {
  passed: boolean
  score: number
  percentage: number
  weakAreas: string[]
  feedback: Array<{
    question: string
    yourAnswerText: string
    correctAnswerText: string
    explanation: string
    correct: boolean
  }>
}

function CurriculumSection() {
  const getJobStatus = useServerFn(getCurriculumJobStatusFn)
  const getCurriculum = useServerFn(getCurriculumFn)
  const triggerGeneration = useServerFn(triggerCurriculumGenerationFn)
  const getLessonStatus = useServerFn(getLessonStatusFn)
  const generateLesson = useServerFn(generateLessonFn)
  const getLessonContent = useServerFn(getLessonContentFn)
  const getQuizStatuses = useServerFn(getQuizStatusesFn)
  const generateQuiz = useServerFn(generateQuizFn)
  const getQuizStatus = useServerFn(getQuizStatusFn)
  const submitQuiz = useServerFn(submitQuizFn)
  const submitTask = useServerFn(submitTaskFn)
  const markSelfComplete = useServerFn(markSelfCompleteFn)

  const [submitted, setSubmitted] = useState<boolean | null>(null)
  const [job, setJob] = useState<JobStatus>(null)
  const [curriculum, setCurriculum] = useState<{
    id: string
    outline: Record<string, unknown>
    generatedAt: string
  } | null>(null)
  const [lessonStatuses, setLessonStatuses] = useState<LessonStatusEntry[]>([])
  const [quizStatuses, setQuizStatuses] = useState<QuizStatusEntry[]>([])
  const [generatingSkillId, setGeneratingSkillId] = useState<string | null>(null)
  const [generatingQuizSkillId, setGeneratingQuizSkillId] = useState<string | null>(null)
  const [viewingLesson, setViewingLesson] = useState<{ skillId: string; content: string } | null>(
    null,
  )
  const [lessonLoading, setLessonLoading] = useState(false)
  const [activeQuiz, setActiveQuiz] = useState<ActiveQuiz | null>(null)
  const [quizAnswers, setQuizAnswers] = useState<number[]>(Array(10).fill(-1))
  const [quizResult, setQuizResult] = useState<QuizResult | null>(null)
  const [quizLoading, setQuizLoading] = useState(false)
  const [quizSubmitting, setQuizSubmitting] = useState(false)
  const [activeTask, setActiveTask] = useState<ActiveTask | null>(null)
  const [taskWrittenContent, setTaskWrittenContent] = useState('')
  const [taskExternalLink, setTaskExternalLink] = useState('')
  const [taskRepoLink, setTaskRepoLink] = useState('')
  const [taskLinkType, setTaskLinkType] = useState<
    'github' | 'codepen' | 'codesandbox' | 'figma' | 'other'
  >('github')
  const [taskSubmitting, setTaskSubmitting] = useState(false)
  const [taskSubmitted, setTaskSubmitted] = useState(false)
  const [markingSelfSkillId, setMarkingSelfSkillId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [triggering, setTriggering] = useState(false)
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const lessonPollRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const fetchLessonStatuses = useCallback(async () => {
    try {
      const res = await getLessonStatus()
      setLessonStatuses(res.data)
    } catch {
      // non-critical, swallow
    }
  }, [getLessonStatus])

  const fetchQuizStatuses = useCallback(async () => {
    try {
      const res = await getQuizStatuses()
      setQuizStatuses(res.data)
    } catch {
      // non-critical, swallow
    }
  }, [getQuizStatuses])

  const fetchStatus = useCallback(async () => {
    try {
      const res = await getJobStatus()
      setSubmitted(res.data.submitted)
      setJob(res.data.job as JobStatus)

      if ((res.data.job as JobStatus)?.status === 'complete') {
        const curr = (await getCurriculum()) as { data: CurriculumResult }
        const raw = curr.data.curriculum
        setCurriculum(
          raw
            ? {
                id: raw.id,
                outline: JSON.parse(raw.outlineJson) as Record<string, unknown>,
                generatedAt: raw.generatedAt,
              }
            : null,
        )
        if (pollRef.current) {
          clearInterval(pollRef.current)
          pollRef.current = null
        }
        await Promise.all([fetchLessonStatuses(), fetchQuizStatuses()])
        lessonPollRef.current = setInterval(
          () => Promise.all([fetchLessonStatuses(), fetchQuizStatuses()]),
          5000,
        )
      }
    } catch (err) {
      setError(String(err))
    }
  }, [getJobStatus, getCurriculum, fetchLessonStatuses])

  useEffect(() => {
    fetchStatus()
    pollRef.current = setInterval(fetchStatus, 3000)
    return () => {
      if (pollRef.current) clearInterval(pollRef.current)
      if (lessonPollRef.current) clearInterval(lessonPollRef.current)
    }
  }, [fetchStatus])

  const handleGenerateLesson = async (skillId: string) => {
    setGeneratingSkillId(skillId)
    try {
      await generateLesson({ data: { skillId } })
      await fetchLessonStatuses()
    } catch (err) {
      setError(String(err))
    } finally {
      setGeneratingSkillId(null)
    }
  }

  const handleViewLesson = async (skillId: string) => {
    if (viewingLesson?.skillId === skillId) {
      setViewingLesson(null)
      return
    }
    setLessonLoading(true)
    try {
      const res = await getLessonContent({ data: { skillId } })
      setViewingLesson({ skillId, content: res.data.content })
    } catch (err) {
      setError(String(err))
    } finally {
      setLessonLoading(false)
    }
  }

  const handleGenerateQuiz = async (skillId: string) => {
    setGeneratingQuizSkillId(skillId)
    try {
      await generateQuiz({ data: { skillId } })
      await fetchQuizStatuses()
    } catch (err) {
      setError(String(err))
    } finally {
      setGeneratingQuizSkillId(null)
    }
  }

  const handleTakeQuiz = async (skillId: string, skillName: string) => {
    if (activeQuiz?.skillId === skillId) {
      setActiveQuiz(null)
      setQuizResult(null)
      return
    }
    setQuizLoading(true)
    setQuizResult(null)
    try {
      const res = await getQuizStatus({ data: { skillId } })
      if (res.data.quizStatus === 'ready' && res.data.quiz) {
        setActiveQuiz({
          skillId,
          skillName,
          quizId: res.data.quiz.id,
          questions: res.data.quiz.questions,
        })
        setQuizAnswers(Array(res.data.quiz.questions.length).fill(-1))
      }
    } catch (err) {
      setError(String(err))
    } finally {
      setQuizLoading(false)
    }
  }

  const handleSubmitQuiz = async () => {
    if (!activeQuiz) return
    setQuizSubmitting(true)
    try {
      const res = await submitQuiz({
        data: {
          skillId: activeQuiz.skillId,
          quizId: activeQuiz.quizId,
          answers: quizAnswers,
        },
      })
      setQuizResult(res.data as QuizResult)
      await fetchQuizStatuses()
    } catch (err) {
      setError(String(err))
    } finally {
      setQuizSubmitting(false)
    }
  }

  const handleOpenTask = (
    skillId: string,
    skillName: string,
    completionType: 'code' | 'written',
  ) => {
    if (activeTask?.skillId === skillId) {
      setActiveTask(null)
      setTaskSubmitted(false)
      return
    }
    setActiveTask({ skillId, skillName, completionType })
    setTaskWrittenContent('')
    setTaskExternalLink('')
    setTaskRepoLink('')
    setTaskLinkType('github')
    setTaskSubmitted(false)
  }

  const handleSubmitTask = async () => {
    if (!activeTask) return
    setTaskSubmitting(true)
    try {
      await submitTask({
        data: {
          skillId: activeTask.skillId,
          submissionType: activeTask.completionType,
          writtenContent: activeTask.completionType === 'written' ? taskWrittenContent : undefined,
          externalLink:
            activeTask.completionType === 'code' && taskExternalLink ? taskExternalLink : undefined,
          repoLink: activeTask.completionType === 'code' && taskRepoLink ? taskRepoLink : undefined,
          linkType: activeTask.completionType === 'code' ? taskLinkType : undefined,
        },
      })
      setTaskSubmitted(true)
      await fetchQuizStatuses()
    } catch (err) {
      setError(String(err))
    } finally {
      setTaskSubmitting(false)
    }
  }

  const handleMarkSelfComplete = async (skillId: string) => {
    setMarkingSelfSkillId(skillId)
    try {
      await markSelfComplete({ data: { skillId } })
      await fetchQuizStatuses()
    } catch (err) {
      setError(String(err))
    } finally {
      setMarkingSelfSkillId(null)
    }
  }

  const handleTrigger = async () => {
    setTriggering(true)
    setError(null)
    try {
      await triggerGeneration({ data: undefined })
      await fetchStatus()
    } catch (err) {
      setError(String(err))
    } finally {
      setTriggering(false)
    }
  }

  const statusColor = (s: string) => {
    if (s === 'complete') return { bg: '#dcfce7', text: '#166534' }
    if (s === 'failed') return { bg: '#fee2e2', text: '#991b1b' }
    if (s === 'processing') return { bg: '#dbeafe', text: '#1e40af' }
    return { bg: '#fef9c3', text: '#854d0e' }
  }

  return (
    <div style={{ marginTop: 24, border: '1px solid #ccc', padding: 16, borderRadius: 8 }}>
      <h2>Curriculum (Intern)</h2>

      {error && <div style={{ color: 'red', marginBottom: 8 }}>{error}</div>}

      {submitted === null && <div style={{ color: '#888', fontSize: 14 }}>Loading...</div>}

      {submitted === false && (
        <IntakeFormSection
          onSubmitted={() => {
            setSubmitted(true)
            fetchStatus()
          }}
        />
      )}

      {submitted === true && job && (
        <div style={{ marginBottom: 16 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr style={{ background: 'var(--color-muted)' }}>
                {['Status', 'Current Step', 'Progress'].map((h) => (
                  <th
                    key={h}
                    style={{
                      textAlign: 'left',
                      padding: '6px 8px',
                      borderBottom: '1px solid var(--color-border)',
                      color: 'var(--color-muted-foreground)',
                      fontWeight: 600,
                      fontSize: 11,
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td style={{ padding: '8px 8px' }}>
                  <span
                    style={{
                      padding: '2px 8px',
                      borderRadius: 12,
                      fontSize: 11,
                      fontWeight: 600,
                      background: statusColor(job.status).bg,
                      color: statusColor(job.status).text,
                    }}
                  >
                    {job.status}
                  </span>
                </td>
                <td style={{ padding: '8px 8px', color: 'var(--color-muted-foreground)' }}>
                  {job.step ?? '—'}
                </td>
                <td style={{ padding: '8px 8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div
                      style={{
                        width: 120,
                        height: 8,
                        background: '#e5e7eb',
                        borderRadius: 4,
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          width: `${job.progress}%`,
                          height: '100%',
                          background:
                            job.status === 'complete'
                              ? '#16a34a'
                              : job.status === 'failed'
                                ? '#ef4444'
                                : '#3b82f6',
                          borderRadius: 4,
                          transition: 'width 0.3s',
                        }}
                      />
                    </div>
                    <span style={{ fontSize: 11 }}>{job.progress}%</span>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
          {job.errorMessage && (
            <div style={{ color: '#991b1b', fontSize: 12, marginTop: 8 }}>{job.errorMessage}</div>
          )}
        </div>
      )}

      {submitted === true && !job && (
        <div>
          <div style={{ color: '#888', fontSize: 14, marginBottom: 12 }}>
            Intake form submitted. Ready to generate your curriculum.
          </div>
          <button
            onClick={handleTrigger}
            disabled={triggering}
            style={{ padding: '6px 16px', cursor: 'pointer' }}
          >
            {triggering ? 'Starting...' : 'Generate Curriculum'}
          </button>
        </div>
      )}

      {curriculum && (
        <div>
          <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 4 }}>
            Generated Curriculum
            <span style={{ color: '#888', fontWeight: 400, marginLeft: 8, fontSize: 11 }}>
              {new Date(curriculum.generatedAt).toLocaleString()}
            </span>
          </div>
          <CurriculumOutlineView
            outline={curriculum.outline}
            lessonStatuses={lessonStatuses}
            onGenerateLesson={handleGenerateLesson}
            generatingSkillId={generatingSkillId}
            onViewLesson={handleViewLesson}
            quizStatuses={quizStatuses}
            onGenerateQuiz={handleGenerateQuiz}
            generatingQuizSkillId={generatingQuizSkillId}
            onTakeQuiz={(skillId) => {
              const allSkills =
                (curriculum.outline as any).weeks?.flatMap((w: any) => w.skills) ?? []
              const skill = allSkills.find((s: any) => s.skillId === skillId)
              handleTakeQuiz(skillId, skill?.skillName ?? skillId)
            }}
            onOpenTask={handleOpenTask}
            onMarkSelfComplete={handleMarkSelfComplete}
            markingSelfSkillId={markingSelfSkillId}
          />
          {quizLoading && (
            <div style={{ color: '#888', fontSize: 13, marginTop: 12 }}>Loading quiz...</div>
          )}
          {activeQuiz && (
            <div
              style={{
                marginTop: 16,
                border: '1px solid var(--color-border, #ddd)',
                borderRadius: 6,
                padding: 16,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 12,
                }}
              >
                <span style={{ fontWeight: 600, fontSize: 13 }}>
                  Quiz — {activeQuiz.skillName}
                  {!quizResult && (
                    <span style={{ fontWeight: 400, color: '#888', marginLeft: 8, fontSize: 11 }}>
                      {quizAnswers.filter((a) => a !== -1).length}/{activeQuiz.questions.length}{' '}
                      answered
                    </span>
                  )}
                </span>
                <button
                  onClick={() => {
                    setActiveQuiz(null)
                    setQuizResult(null)
                  }}
                  style={{ fontSize: 11, padding: '2px 8px', cursor: 'pointer' }}
                >
                  Close
                </button>
              </div>

              {quizResult ? (
                <div>
                  <div
                    style={{
                      marginBottom: 12,
                      padding: 12,
                      borderRadius: 6,
                      background: quizResult.passed ? '#dcfce7' : '#fee2e2',
                    }}
                  >
                    <div
                      style={{
                        fontWeight: 700,
                        fontSize: 15,
                        color: quizResult.passed ? '#166534' : '#991b1b',
                      }}
                    >
                      {quizResult.passed ? '✓ Passed!' : '✗ Failed'} — {quizResult.percentage}% (
                      {quizResult.score}/{activeQuiz.questions.length})
                    </div>
                    {quizResult.weakAreas.length > 0 && (
                      <div
                        style={{
                          fontSize: 12,
                          marginTop: 4,
                          color: quizResult.passed ? '#166534' : '#991b1b',
                        }}
                      >
                        Weak areas: {quizResult.weakAreas.join(', ')}
                      </div>
                    )}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {quizResult.feedback.map((f, i) => (
                      <div
                        key={i}
                        style={{
                          fontSize: 12,
                          padding: 10,
                          borderRadius: 4,
                          background: f.correct ? '#f0fdf4' : '#fef2f2',
                          border: `1px solid ${f.correct ? '#bbf7d0' : '#fecaca'}`,
                        }}
                      >
                        <div style={{ fontWeight: 600, marginBottom: 4 }}>
                          {i + 1}. {f.question}
                        </div>
                        <div>Your answer: {f.yourAnswerText}</div>
                        {!f.correct && (
                          <div style={{ color: '#166534' }}>Correct: {f.correctAnswerText}</div>
                        )}
                        <div style={{ color: '#555', marginTop: 4, fontStyle: 'italic' }}>
                          {f.explanation}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div>
                  {activeQuiz.questions.map((q, qi) => (
                    <div key={q.id} style={{ marginBottom: 16 }}>
                      <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 6 }}>
                        {qi + 1}. {q.question}
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                        {q.options.map((opt, oi) => (
                          <label
                            key={oi}
                            style={{
                              display: 'flex',
                              alignItems: 'flex-start',
                              gap: 6,
                              cursor: 'pointer',
                              fontSize: 13,
                            }}
                          >
                            <input
                              type="radio"
                              name={`q-${q.id}`}
                              checked={quizAnswers[qi] === oi}
                              onChange={() =>
                                setQuizAnswers((prev) => {
                                  const next = [...prev]
                                  next[qi] = oi
                                  return next
                                })
                              }
                              style={{ marginTop: 2 }}
                            />
                            {opt}
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                  <button
                    onClick={handleSubmitQuiz}
                    disabled={quizSubmitting || quizAnswers.some((a) => a === -1)}
                    style={{ padding: '6px 16px', cursor: 'pointer', marginTop: 4 }}
                  >
                    {quizSubmitting
                      ? 'Submitting...'
                      : `Submit Quiz (${quizAnswers.filter((a) => a !== -1).length}/${activeQuiz.questions.length} answered)`}
                  </button>
                </div>
              )}
            </div>
          )}

          {activeTask && (
            <div
              style={{
                marginTop: 16,
                border: '1px solid var(--color-border, #ddd)',
                borderRadius: 6,
                padding: 16,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 12,
                }}
              >
                <span style={{ fontWeight: 600, fontSize: 13 }}>
                  Submit — {activeTask.skillName}
                  <span
                    style={{
                      fontWeight: 400,
                      color: '#888',
                      marginLeft: 8,
                      fontSize: 11,
                      textTransform: 'capitalize',
                    }}
                  >
                    ({activeTask.completionType})
                  </span>
                </span>
                <button
                  onClick={() => {
                    setActiveTask(null)
                    setTaskSubmitted(false)
                  }}
                  style={{ fontSize: 11, padding: '2px 8px', cursor: 'pointer' }}
                >
                  Close
                </button>
              </div>

              {taskSubmitted ? (
                <div
                  style={{
                    padding: 12,
                    borderRadius: 6,
                    background: '#dcfce7',
                    color: '#166534',
                    fontWeight: 600,
                    fontSize: 13,
                  }}
                >
                  Submitted! Your work is now pending review by your team lead.
                </div>
              ) : activeTask.completionType === 'written' ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <textarea
                    placeholder="Write your response here..."
                    value={taskWrittenContent}
                    onChange={(e) => setTaskWrittenContent(e.target.value)}
                    rows={8}
                    style={{
                      width: '100%',
                      fontSize: 13,
                      padding: 8,
                      borderRadius: 4,
                      border: '1px solid var(--color-border, #ddd)',
                      resize: 'vertical',
                      boxSizing: 'border-box',
                    }}
                  />
                  <button
                    onClick={handleSubmitTask}
                    disabled={taskSubmitting || !taskWrittenContent.trim()}
                    style={{ padding: '6px 16px', cursor: 'pointer', alignSelf: 'flex-end' }}
                  >
                    {taskSubmitting ? 'Submitting...' : 'Submit for Review'}
                  </button>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <label style={{ fontSize: 12, fontWeight: 600 }}>Link type</label>
                    <select
                      value={taskLinkType}
                      onChange={(e) => setTaskLinkType(e.target.value as typeof taskLinkType)}
                      style={{ fontSize: 13, padding: '4px 8px', borderRadius: 4 }}
                    >
                      {['github', 'codepen', 'codesandbox', 'figma', 'other'].map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <label style={{ fontSize: 12, fontWeight: 600 }}>Repo / project link</label>
                    <input
                      placeholder="https://github.com/..."
                      value={taskRepoLink}
                      onChange={(e) => setTaskRepoLink(e.target.value)}
                      style={{
                        fontSize: 13,
                        padding: '4px 8px',
                        borderRadius: 4,
                        border: '1px solid var(--color-border, #ddd)',
                      }}
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <label style={{ fontSize: 12, fontWeight: 600 }}>
                      Live demo link (optional)
                    </label>
                    <input
                      placeholder="https://codepen.io/..."
                      value={taskExternalLink}
                      onChange={(e) => setTaskExternalLink(e.target.value)}
                      style={{
                        fontSize: 13,
                        padding: '4px 8px',
                        borderRadius: 4,
                        border: '1px solid var(--color-border, #ddd)',
                      }}
                    />
                  </div>
                  <button
                    onClick={handleSubmitTask}
                    disabled={taskSubmitting || (!taskRepoLink.trim() && !taskExternalLink.trim())}
                    style={{ padding: '6px 16px', cursor: 'pointer', alignSelf: 'flex-end' }}
                  >
                    {taskSubmitting ? 'Submitting...' : 'Submit for Review'}
                  </button>
                </div>
              )}
            </div>
          )}

          {lessonLoading && (
            <div style={{ color: '#888', fontSize: 13, marginTop: 12 }}>Loading lesson...</div>
          )}
          {viewingLesson && (
            <div
              style={{
                marginTop: 16,
                border: '1px solid var(--color-border, #ddd)',
                borderRadius: 6,
                padding: 16,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 12,
                }}
              >
                <span style={{ fontWeight: 600, fontSize: 13 }}>Lesson Content</span>
                <button
                  onClick={() => setViewingLesson(null)}
                  style={{ fontSize: 11, padding: '2px 8px', cursor: 'pointer' }}
                >
                  Close
                </button>
              </div>
              <pre
                style={{
                  margin: 0,
                  fontSize: 12,
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                  fontFamily: 'inherit',
                  lineHeight: 1.6,
                }}
              >
                {viewingLesson.content}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function App() {
  const { data: session } = useSession()
  const isTeamLead = (session?.user as any)?.role === 'team_lead'

  return (
    <div style={{ maxWidth: 800, margin: '40px auto', padding: '0 16px' }}>
      <h1>Onboardly — Auth Test</h1>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
        <SignUpForm />
        <LoginForm />
      </div>

      <SessionInfo />

      {isTeamLead && <CreateDepartmentForm />}

      {isTeamLead && <SaveProviderKeyForm />}

      <DepartmentInfo />

      <ActiveCohortSection />

      {isTeamLead && <ProviderKeysStatus />}

      {isTeamLead && <TestProviderKeyForm />}

      {isTeamLead && <DocumentUploadSection />}

      {isTeamLead && <SkillTreeSave />}

      {isTeamLead && <SkillTreeView />}

      {isTeamLead && <IntakeFormSchemaSave />}

      {isTeamLead && <GenerateInviteLink />}

      {!isTeamLead && session && <CurriculumSection />}

      {session && (
        <div style={{ marginTop: 24, border: '1px solid #ccc', padding: 16, borderRadius: 8 }}>
          <h2>Raw Session</h2>
          <pre style={{ fontSize: 12, overflow: 'auto' }}>{JSON.stringify(session, null, 2)}</pre>
        </div>
      )}
    </div>
  )
}
