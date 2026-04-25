import { useGSAP } from '@gsap/react'
import { zodResolver } from '@hookform/resolvers/zod'
import { gsap } from 'gsap'
import { Building2, Mail, User } from 'lucide-react'
import { useRef } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'

import { Link } from '@tanstack/react-router'

import PasswordInput from '@/components/password-input'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupText,
} from '@/components/ui/input-group'
import type { JoinSignupPayload } from '../hooks/use-join-signup'
import { useJoinSignup } from '../hooks/use-join-signup'

gsap.registerPlugin(useGSAP)

const joinSignupSchema = z.object({
  name: z
    .string()
    .transform((v) => v.trim())
    .pipe(
      z
        .string()
        .min(2, { message: 'Name must be at least 2 characters' })
        .max(50, { message: 'Name must be under 50 characters' }),
    ),
  email: z
    .string()
    .transform((v) => v.trim().toLowerCase())
    .pipe(
      z
        .string()
        .min(1, { message: 'Email is required' })
        .email({ message: 'Please enter a valid email address' }),
    ),
  password: z
    .string()
    .min(8, { message: 'Password must be at least 8 characters' })
    .max(100, { message: 'Password is too long' }),
})

type JoinSignupFormData = z.infer<typeof joinSignupSchema>

type Props = {
  inviteToken: string
  departmentName: string
  departmentType: string
  tlName: string
}

export function JoinSignupForm({ inviteToken, departmentName, departmentType, tlName }: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const { mutate, isPending } = useJoinSignup()

  const form = useForm<JoinSignupFormData>({
    // @ts-expect-error
    resolver: zodResolver(joinSignupSchema),
  })

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.join-card', {
          y: 20,
          opacity: 0,
          duration: 0.5,
          ease: 'power2.out',
        })
      })

      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.from('.join-card', { opacity: 0, duration: 0.3 })
      })
    },
    { scope: containerRef },
  )

  const onSubmit = (data: Omit<JoinSignupPayload, 'inviteToken'>) => {
    mutate({ ...data, inviteToken })
  }

  return (
    <div ref={containerRef} className="w-full">
      <Card className="join-card">
        <CardHeader>
          <div className="mb-3 flex items-center gap-2.5 rounded-lg border p-3">
            <div className="bg-primary/10 flex size-9 shrink-0 items-center justify-center rounded-md">
              <Building2 className="text-primary size-4" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{departmentName}</p>
              <p className="text-muted-foreground truncate text-xs">
                Invited by {tlName} · <Badge variant="secondary" className="py-0 text-[10px]">{departmentType}</Badge>
              </p>
            </div>
          </div>
          <CardTitle className="text-xl font-bold tracking-tight">Join your team</CardTitle>
          <CardDescription>Create your account to access your onboarding plan.</CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
            <FieldGroup className="gap-4">
              <Controller
                name="name"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="name">Full name</FieldLabel>
                    <InputGroup>
                      <InputGroupAddon align="inline-start">
                        <InputGroupText>
                          <User className="size-4" />
                        </InputGroupText>
                      </InputGroupAddon>
                      <InputGroupInput
                        {...field}
                        id="name"
                        placeholder="Jane Smith"
                        autoComplete="name"
                        aria-invalid={fieldState.invalid}
                      />
                    </InputGroup>
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

              <Controller
                name="email"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="email">Email address</FieldLabel>
                    <InputGroup>
                      <InputGroupAddon align="inline-start">
                        <InputGroupText>
                          <Mail className="size-4" />
                        </InputGroupText>
                      </InputGroupAddon>
                      <InputGroupInput
                        {...field}
                        id="email"
                        type="email"
                        placeholder="jane@company.com"
                        autoComplete="email"
                        aria-invalid={fieldState.invalid}
                      />
                    </InputGroup>
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

              <Controller
                name="password"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <div className="flex items-center justify-between">
                      <FieldLabel htmlFor="password">Password</FieldLabel>
                      <span className="text-muted-foreground text-[11px]">Min. 8 characters</span>
                    </div>
                    <PasswordInput
                      {...field}
                      id="password"
                      placeholder="Create a strong password"
                      autoComplete="new-password"
                      aria-invalid={fieldState.invalid}
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
            </FieldGroup>

            <Button
              type="submit"
              size="lg"
              className="mt-6 h-10 w-full text-sm font-semibold"
              disabled={isPending}
            >
              {isPending ? 'Creating account…' : 'Join team'}
            </Button>

            <p className="text-muted-foreground mt-4 text-center text-[11px] leading-relaxed">
              By continuing you agree to our{' '}
              <Link
                // @ts-expect-error
                to={'/terms'}
                className="hover:text-foreground underline underline-offset-2 transition-colors"
              >
                Terms
              </Link>{' '}
              and{' '}
              <Link
                // @ts-expect-error
                to={'/privacy'}
                className="hover:text-foreground underline underline-offset-2 transition-colors"
              >
                Privacy Policy
              </Link>
              .
            </p>
          </form>
        </CardContent>

        <CardFooter className="justify-center">
          <p className="text-muted-foreground text-sm">
            Already have an account?{' '}
            <Link to={'/login'} className="text-primary font-medium hover:underline">
              Log in
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  )
}
