import { useGSAP } from '@gsap/react'
import { zodResolver } from '@hookform/resolvers/zod'
import { gsap } from 'gsap'
import { Mail } from 'lucide-react'
import { useRef } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { z } from 'zod'

import { createFileRoute, Link } from '@tanstack/react-router'

import PasswordInput from '@/components/password-input'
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
import { seo } from '@/lib/utils/seo'

gsap.registerPlugin(useGSAP)

const loginSchema = z.object({
  email: z
    .string()
    .transform((v) => v.trim().toLowerCase())
    .pipe(
      z
        .string()
        .min(1, { message: 'Email is required' })
        .email({ message: 'Please enter a valid email address' }),
    ),
  password: z.string().min(1, { message: 'Password is required' }),
})

type LoginFormData = z.infer<typeof loginSchema>

export const Route = createFileRoute('/(auth)/login/')({
  head: () => {
    const { meta, links } = seo({
      title: 'Log in to Onboardly',
      description: 'Log in to your Onboardly account.',
      url: '/login',
      noIndex: true,
    })
    return { meta, links }
  },
  component: LoginPage,
})

function LoginPage() {
  const containerRef = useRef<HTMLDivElement>(null)

  const form = useForm<LoginFormData>({
    // @ts-expect-error
    resolver: zodResolver(loginSchema),
  })

  useGSAP(
    () => {
      const mm = gsap.matchMedia()

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('.login-card', {
          y: 20,
          opacity: 0,
          duration: 0.5,
          ease: 'power2.out',
        })
      })

      mm.add('(prefers-reduced-motion: reduce)', () => {
        gsap.from('.login-card', { opacity: 0, duration: 0.3 })
      })
    },
    { scope: containerRef },
  )

  const onSubmit = (_data: LoginFormData) => {
    // TODO: implement login
  }

  return (
    <div ref={containerRef} className="w-full">
      <Card className="login-card">
        <CardHeader>
          <CardTitle className="text-xl font-bold tracking-tight">Welcome back</CardTitle>
          <CardDescription>Log in to your Onboardly account.</CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
            <FieldGroup className="gap-4">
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
                    <FieldLabel htmlFor="password">Password</FieldLabel>
                    <PasswordInput
                      {...field}
                      id="password"
                      placeholder="Your password"
                      autoComplete="current-password"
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
              disabled={form.formState.isSubmitting}
            >
              {form.formState.isSubmitting ? 'Logging in…' : 'Log in'}
            </Button>
          </form>
        </CardContent>

        <CardFooter className="justify-center">
          <p className="text-muted-foreground text-sm">
            Don&apos;t have an account?{' '}
            <Link to={'/signup' as any} className="text-primary font-medium hover:underline">
              Sign up
            </Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  )
}
