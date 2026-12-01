import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import {
  COMMUNICATION_FUNCTION_OPTIONS,
  COMMUNICATION_MODE_OPTIONS,
  type CommunicationFunction,
  type CommunicationFunctionEntry,
  type CommunicationFunctions,
  type CommunicationModeEntry,
  type CommunicationMode,
  type CommunicationModes,
} from '@/types/compass'
import { AutosaveInput } from './CompassAutosaveFields'
import { CompassSection, PrivateReportColumns } from './CompassSection'
import type { CompassSectionEditorProps } from './compassFormUtils'

interface EditorProps<T> {
  idPrefix: string
  value: T
  onChange: (next: T) => void
}

// ── B02 · HOW I currently communicate ────────────────────────

const CommunicationModesEditor = ({
  idPrefix,
  value,
  onChange,
}: EditorProps<CommunicationModes>) => {
  const updateEntry = (mode: CommunicationMode, patch: Partial<CommunicationModeEntry>) => {
    const entry = value[mode] ?? { checked: false, notes: '' }
    onChange({ ...value, [mode]: { ...entry, ...patch } })
  }

  return (
    <div className='space-y-2'>
      {COMMUNICATION_MODE_OPTIONS.map(option => {
        const id = `${idPrefix}-${option.value}`
        const entry = value[option.value]
        const isChecked = entry?.checked ?? false

        return (
          <div key={option.value} className='space-y-1.5'>
            <div className='flex items-center gap-2'>
              <Checkbox
                id={id}
                className='bg-white'
                checked={isChecked}
                onCheckedChange={checked =>
                  updateEntry(option.value, { checked: checked === true })
                }
              />
              <Label htmlFor={id} className='font-normal'>
                {option.label}
              </Label>
            </div>
            {isChecked && (
              <div className='pl-6 space-y-1.5'>
                {option.value === 'other' && (
                  <AutosaveInput
                    aria-label='Other: which communication method'
                    className='bg-white'
                    placeholder='Other: which method?'
                    value={value.other_label}
                    onSave={text => onChange({ ...value, other_label: text })}
                  />
                )}

                <AutosaveInput
                  aria-label={`${option.label}: how I use it`}
                  className='bg-white'
                  placeholder={
                    option.value === 'aac'
                      ? 'Which AAC system or tools, and how I use them'
                      : 'How I use it'
                  }
                  value={entry?.notes}
                  onSave={text => updateEntry(option.value, { notes: text })}
                />
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

// ── B02 · WHAT I currently communicate ───────────────────────

const CommunicationFunctionsEditor = ({
  idPrefix,
  value,
  onChange,
}: EditorProps<CommunicationFunctions>) => {
  const updateEntry = (fn: CommunicationFunction, patch: Partial<CommunicationFunctionEntry>) => {
    const entry = value[fn] ?? { checked: false, notes: '' }
    onChange({ ...value, [fn]: { ...entry, ...patch } })
  }

  return (
    <div className='space-y-2'>
      {COMMUNICATION_FUNCTION_OPTIONS.map(option => {
        const id = `${idPrefix}-${option.value}`
        const entry = value[option.value]
        const isChecked = entry?.checked ?? false

        return (
          <div key={option.value} className='space-y-1.5'>
            <div className='flex items-center gap-2'>
              <Checkbox
                id={id}
                className='bg-white'
                checked={isChecked}
                onCheckedChange={checked =>
                  updateEntry(option.value, { checked: checked === true })
                }
              />
              <Label htmlFor={id} className='font-normal'>
                {option.label}
              </Label>
            </div>
            {isChecked && (
              <div className='pl-6 space-y-1.5'>
                {option.value === 'other' && (
                  <AutosaveInput
                    aria-label='Other: what is communicated'
                    className='bg-white'
                    placeholder='Other: what is communicated?'
                    value={value.other_label}
                    onSave={text => onChange({ ...value, other_label: text })}
                  />
                )}
                <AutosaveInput
                  aria-label={`${option.label} notes`}
                  className='bg-white'
                  placeholder='Notes'
                  value={entry?.notes}
                  onSave={text => updateEntry(option.value, { notes: text })}
                />
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

const CompassCommunicationSections = ({ profile, save }: CompassSectionEditorProps) => (
  <>
    <CompassSection
      code='B02 · How I currently communicate'
      title='How I Currently Communicate'
      description='Check each method and describe how it is used. Boxes that are not selected are left off the report.'>
      <PrivateReportColumns
        privateContent={
          <CommunicationModesEditor
            idPrefix='compass-modes-private'
            value={profile.communication_modes_private}
            onChange={next => save({ communication_modes_private: next })}
          />
        }
        reportContent={
          <CommunicationModesEditor
            idPrefix='compass-modes-report'
            value={profile.communication_modes_report}
            onChange={next => save({ communication_modes_report: next })}
          />
        }
      />
    </CompassSection>

    <CompassSection
      code='B02 · What I currently communicate'
      title='What I Currently Communicate'
      description='Check each function and add notes. Boxes that are not selected are left off the report.'>
      <PrivateReportColumns
        privateContent={
          <CommunicationFunctionsEditor
            idPrefix='compass-functions-private'
            value={profile.communication_functions_private}
            onChange={next => save({ communication_functions_private: next })}
          />
        }
        reportContent={
          <CommunicationFunctionsEditor
            idPrefix='compass-functions-report'
            value={profile.communication_functions_report}
            onChange={next => save({ communication_functions_report: next })}
          />
        }
      />
    </CompassSection>
  </>
)

export default CompassCommunicationSections
