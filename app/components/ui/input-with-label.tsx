import * as React from "react"
import { Input } from "./Input"
import { Label } from "./label"
import { cn } from "@/lib/utils"

interface InputWithLabelProps extends React.ComponentProps<typeof Input> {
  label?: string
  error?: string
  helperText?: string
}

const InputWithLabel = React.forwardRef<HTMLInputElement, InputWithLabelProps>(
  ({ className, label, error, helperText, id, ...props }, ref) => {
    const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`
    
    return (
      <div className="space-y-2">
        {label && (
          <Label htmlFor={inputId} className={cn(error && "text-destructive")}>
            {label}
          </Label>
        )}
        <Input
          id={inputId}
          className={cn(error && "border-destructive focus-visible:ring-destructive", className)}
          ref={ref}
          {...props}
        />
        {error && (
          <p className="text-sm text-destructive">{error}</p>
        )}
        {helperText && !error && (
          <p className="text-sm text-muted-foreground">{helperText}</p>
        )}
      </div>
    )
  }
)
InputWithLabel.displayName = "InputWithLabel"

export { InputWithLabel }
