import { Eye, EyeOff, Lock } from 'lucide-react'
import * as React from 'react'

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
} from '@/components/ui/input-group'
import { cn } from '@/lib/utils'

interface PasswordInputProps extends Omit<React.ComponentProps<'input'>, 'type'> {
  startIcon?: React.ReactNode
}

function PasswordInput({ className, startIcon = <Lock className="text-muted-foreground size-4" />, ...props }: PasswordInputProps) {
  const [visible, setVisible] = React.useState(false)

  return (
    <InputGroup className={cn(className)}>
      {startIcon && (
        <InputGroupAddon align="inline-start">
          <InputGroupText>{startIcon}</InputGroupText>
        </InputGroupAddon>
      )}

      <InputGroupInput type={visible ? 'text' : 'password'} {...props} />

      <InputGroupAddon align="inline-end">
        <InputGroupButton
          type="button"
          size="icon-sm"
          aria-label={visible ? 'Hide password' : 'Show password'}
          onClick={() => setVisible((v) => !v)}
        >
          {visible ? (
            <EyeOff className="text-muted-foreground size-4" />
          ) : (
            <Eye className="text-muted-foreground size-4" />
          )}
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  )
}

export default PasswordInput
