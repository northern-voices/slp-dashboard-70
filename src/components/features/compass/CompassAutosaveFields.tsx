import { useEffect, useRef, useState, type ChangeEvent, type ComponentPropsWithoutRef } from 'react'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'

// Keeps a local draft while the field is focused, so a cache update or a background refetch
// can't overwrite what the clinician is typing. Saves on blur, and only when the text changed.
const useAutosaveDraft = (value: string, onSave: (value: string) => void, allowEmpty: boolean) => {
  const [draft, setDraft] = useState(value)
  const isFocused = useRef(false)

  useEffect(() => {
    if (!isFocused.current) setDraft(value)
  }, [value])

  return {
    value: draft,
    onFocus: () => {
      isFocused.current = true
    },
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setDraft(event.target.value)
    },
    onBlur: () => {
      isFocused.current = false
      if (draft === value) return
      if (!allowEmpty && draft.trim() === '') {
        setDraft(value)
        return
      }
      onSave(draft)
    },
  }
}

interface AutosaveProps {
  value: string | null | undefined
  onSave: (value: string) => void
  /** false = a blank entry is rejected and the field goes back to its saved value */
  allowEmpty?: boolean
}

type AutosaveInputProps = AutosaveProps &
  Omit<ComponentPropsWithoutRef<typeof Input>, 'value' | 'onChange' | 'onBlur' | 'onFocus'>

export const AutosaveInput = ({
  value,
  onSave,
  allowEmpty = true,
  ...props
}: AutosaveInputProps) => {
  const field = useAutosaveDraft(value ?? '', onSave, allowEmpty)
  return <Input {...props} {...field} />
}

type AutosaveTextareaProps = AutosaveProps &
  Omit<ComponentPropsWithoutRef<typeof Textarea>, 'value' | 'onChange' | 'onBlur' | 'onFocus'>

export const AutosaveTextarea = ({
  value,
  onSave,
  allowEmpty = true,
  ...props
}: AutosaveTextareaProps) => {
  const field = useAutosaveDraft(value ?? '', onSave, allowEmpty)
  return <Textarea {...props} {...field} />
}
