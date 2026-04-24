import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff } from 'lucide-react'
import { useState } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'

import { Badge } from '@/components/reui/badge'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Skeleton } from '@/components/ui/skeleton'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/ui/input-group'
import type { KeyStatus } from '@/lib/constants/enums'
import { useRouter } from '@tanstack/react-router'

import { useConfigureAi } from '../hooks/use-configure-ai'
import { useProviderKeysStatus } from '../hooks/use-provider-keys-status'

const configureAiSchema = z.object({
  apiKey: z.string().min(1, 'API key is required'),
})

type ConfigureAiInput = z.infer<typeof configureAiSchema>

function KeyStatusBadge({ status }: { status: KeyStatus }) {
  const map: Record<
    KeyStatus,
    { label: string; variant: 'success-light' | 'warning-light' | 'destructive-light' }
  > = {
    active: { label: 'Active', variant: 'success-light' },
    pending: { label: 'Pending', variant: 'warning-light' },
    invalid: { label: 'Invalid', variant: 'destructive-light' },
    quota_exceeded: { label: 'Quota Exceeded', variant: 'warning-light' },
  }
  const { label, variant } = map[status]
  return (
    <Badge size="sm" variant={variant} radius="full">
      {label}
    </Badge>
  )
}

export function ConfigureAiForm() {
  const { mutate, isPending } = useConfigureAi()
  const { data: statusRes, isLoading: isStatusLoading } = useProviderKeysStatus()
  const router = useRouter()
  const [showKey, setShowKey] = useState(false)

  const form = useForm<ConfigureAiInput>({
    // @ts-expect-error
    resolver: zodResolver(configureAiSchema),
    defaultValues: { apiKey: '' },
  })

  const status = statusRes?.data
  const googleStatus = status?.providerStatuses?.google
  const isActive = googleStatus?.keyStatus === 'active'
  const canSkip = isActive && !form.watch('apiKey')

  const onSubmit = (data: ConfigureAiInput) => {
    mutate(data.apiKey)
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="max-w-xl">
      {/* Models info card */}
      {isStatusLoading ? (
        <div className="mb-6 rounded-xl border border-white/8 bg-white/4 p-4">
          <Skeleton className="mb-3 h-2.5 w-40 bg-white/8" />
          <div className="flex flex-wrap gap-6">
            <div className="space-y-1.5">
              <Skeleton className="h-2 w-16 bg-white/6" />
              <Skeleton className="h-4 w-28 bg-white/8" />
            </div>
            <div className="space-y-1.5">
              <Skeleton className="h-2 w-16 bg-white/6" />
              <Skeleton className="h-4 w-28 bg-white/8" />
            </div>
          </div>
        </div>
      ) : status ? (
        <div className="mb-6 rounded-xl border border-white/8 bg-white/4 p-4">
          <p className="mb-3 text-[10px] font-semibold tracking-wider text-white/55 uppercase">
            Models configured in Step 1
          </p>
          <div className="flex flex-wrap gap-6">
            <div>
              <p className="mb-0.5 text-[10px] tracking-wider text-white/40 uppercase">
                Generation
              </p>
              <p className="text-sm font-medium text-white">{status.generationModel}</p>
            </div>
            <div>
              <p className="mb-0.5 text-[10px] tracking-wider text-white/40 uppercase">Embedding</p>
              <p className="text-sm font-medium text-white">{status.embeddingModel}</p>
            </div>
          </div>
        </div>
      ) : null}

      <FieldGroup className="gap-5">
        <Controller
          name="apiKey"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <div className="flex items-center gap-2">
                <FieldLabel htmlFor="google-api-key">Google AI API Key</FieldLabel>
                {googleStatus && <KeyStatusBadge status={googleStatus.keyStatus as KeyStatus} />}
              </div>

              {googleStatus?.maskedKey && (
                <p className="mb-2 text-xs text-white/40">
                  Current key: <span className="font-mono">{googleStatus.maskedKey}</span>
                </p>
              )}

              <InputGroup>
                <InputGroupInput
                  {...field}
                  id="google-api-key"
                  type={showKey ? 'text' : 'password'}
                  placeholder={googleStatus ? 'Enter new key to replace existing' : 'AIza…'}
                  aria-invalid={fieldState.invalid}
                  autoComplete="off"
                />
                <InputGroupAddon align="inline-end">
                  <InputGroupButton
                    size="icon-sm"
                    onClick={() => setShowKey((v) => !v)}
                    aria-label={showKey ? 'Hide key' : 'Show key'}
                  >
                    {showKey ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </InputGroupButton>
                </InputGroupAddon>
              </InputGroup>

              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}

              <p className="mt-1.5 text-xs text-white/40">
                Powers AI features for your department. Get a key at{' '}
                <span className="text-white/60">aistudio.google.com</span>.
              </p>
            </Field>
          )}
        />
      </FieldGroup>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        {canSkip ? (
          <Button
            type="button"
            size="lg"
            className="h-10 w-full text-sm font-semibold sm:w-auto sm:min-w-40"
            onClick={() => router.navigate({ to: '/setup/knowledge' })}
          >
            Continue →
          </Button>
        ) : (
          <Button
            type="submit"
            size="lg"
            className="h-10 w-full text-sm font-semibold sm:w-auto sm:min-w-40"
            disabled={isPending}
          >
            {isPending ? 'Verifying…' : 'Save & Verify'}
          </Button>
        )}
      </div>
    </form>
  )
}
