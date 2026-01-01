import * as React from "react"
import { cn } from "@/lib/utils"
import { Label } from "./label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./Select"

interface SelectWithLabelProps {
  label: string
  value?: string
  onValueChange?: (value: string) => void
  onChange?: (e: { target: { value: string } }) => void
  options: { value: string; label: string }[]
  placeholder?: string
  className?: string
  error?: string
  disabled?: boolean
}

const SelectWithLabel = React.forwardRef<HTMLButtonElement, SelectWithLabelProps>(
  ({ label, value, onValueChange, onChange, options, placeholder, className, error, disabled, ...props }, ref) => {
    const selectId = React.useId()
    
    const handleValueChange = (value: string) => {
      if (onValueChange) {
        onValueChange(value)
      }
      if (onChange) {
        onChange({ target: { value } })
      }
    }
    
    return (
      <div className="grid w-full items-center gap-1.5">
        <Label htmlFor={selectId}>{label}</Label>
        <Select value={value} onValueChange={handleValueChange} disabled={disabled}>
          <SelectTrigger 
            id={selectId}
            className={cn(error && "border-destructive", className)} 
            ref={ref}
            {...props}
          >
            <SelectValue placeholder={placeholder} />
          </SelectTrigger>
          <SelectContent>
            {options.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {error && <p className="text-sm text-destructive">{error}</p>}
      </div>
    )
  }
)
SelectWithLabel.displayName = "SelectWithLabel"

export { SelectWithLabel }
