import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'

import demoData from '@/../demo/department.json'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { InputGroup, InputGroupInput, InputGroupTextarea } from '@/components/ui/input-group'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { DEPARTMENT_TYPES, EMBEDDING_MODELS, GENERATION_MODELS } from '@/lib/constants/enums'
import { env } from '@/lib/env/client'

import { useCreateDepartment } from '../hooks/use-create-department'
import { createDepartmentSchema, type CreateDepartmentInput } from '../schema/create-department'

const DEPARTMENT_TYPE_LABELS: Record<(typeof DEPARTMENT_TYPES)[number], string> = {
  engineering: 'Engineering',
  design: 'Design',
  marketing: 'Marketing',
  sales: 'Sales',
  hr: 'HR',
  finance: 'Finance',
  product: 'Product',
  other: 'Other',
}

export function CreateDepartmentForm() {
  const { mutate, isPending } = useCreateDepartment()

  const form = useForm<CreateDepartmentInput>({
    // @ts-expect-error
    resolver: zodResolver(createDepartmentSchema),
  })

  const onSubmit = (data: CreateDepartmentInput) => {
    mutate(data)
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="max-w-xl">
      <FieldGroup className="gap-5">
        {/* Department name */}
        <Controller
          name="name"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="dept-name">Department name</FieldLabel>
              <InputGroup>
                <InputGroupInput
                  {...field}
                  id="dept-name"
                  placeholder="e.g. Engineering"
                  aria-invalid={fieldState.invalid}
                />
              </InputGroup>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* Department type */}
        <Controller
          name="type"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel>Department type</FieldLabel>
              <Select value={field.value} onValueChange={field.onChange}>
                <SelectTrigger className="w-full" aria-invalid={fieldState.invalid}>
                  <SelectValue placeholder="Select a type" />
                </SelectTrigger>
                <SelectContent position="popper">
                  {DEPARTMENT_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {DEPARTMENT_TYPE_LABELS[t]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* Description */}
        <Controller
          name="description"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="dept-desc">
                Description <span className="text-muted-foreground font-normal">(optional)</span>
              </FieldLabel>
              <InputGroup>
                <InputGroupTextarea
                  {...field}
                  id="dept-desc"
                  placeholder="What does this department focus on?"
                  rows={3}
                  aria-invalid={fieldState.invalid}
                />
              </InputGroup>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* Generation model */}
        <Controller
          name="generationModel"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel>
                Generation model{' '}
                <span className="text-muted-foreground font-normal">(optional)</span>
              </FieldLabel>
              <Select
                value={field.value ?? ''}
                onValueChange={(v) => field.onChange(v || undefined)}
              >
                <SelectTrigger className="w-full" aria-invalid={fieldState.invalid}>
                  <SelectValue placeholder="Choose a generation model" />
                </SelectTrigger>
                <SelectContent position="popper">
                  {GENERATION_MODELS.map((m) => (
                    <SelectItem key={m} value={m}>
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />

        {/* Embedding model */}
        <Controller
          name="embeddingModel"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel>
                Embedding model{' '}
                <span className="text-muted-foreground font-normal">(optional)</span>
              </FieldLabel>
              <Select
                value={field.value ?? ''}
                onValueChange={(v) => field.onChange(v || undefined)}
              >
                <SelectTrigger className="w-full" aria-invalid={fieldState.invalid}>
                  <SelectValue placeholder="Choose an embedding model" />
                </SelectTrigger>
                <SelectContent position="popper">
                  {EMBEDDING_MODELS.map((m) => (
                    <SelectItem key={m} value={m}>
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
      </FieldGroup>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
        {env.VITE_APP_TEST_MODE && (
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="h-10 w-full text-sm sm:w-auto"
            onClick={() => form.reset(demoData as CreateDepartmentInput)}
          >
            Fill test data
          </Button>
        )}
        <Button
          type="submit"
          size="lg"
          className="h-10 w-full text-sm font-semibold sm:w-auto sm:min-w-40"
          disabled={isPending}
        >
          {isPending ? 'Creating…' : 'Save & Continue'}
        </Button>
      </div>
    </form>
  )
}
