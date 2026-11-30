import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { dateUtils } from '@/utils/dateUtils'
import { emptyGuardian, type Guardian } from '@/types/compass'
import { AutosaveInput } from './CompassAutosaveFields'
import { CompassSection } from './CompassSection'
import { toNullable, type CompassSectionEditorProps } from './compassFormUtils'

const GUARDIAN_FIELDS: { key: keyof Guardian; label: string; placeholder: string }[] = [
  { key: 'name', label: 'Name', placeholder: 'Parent / guardian name' },
  { key: 'phone', label: 'Phone', placeholder: 'Phone number' },
  { key: 'email', label: 'Email', placeholder: 'Email address' },
  { key: 'preferred_contact', label: 'Preferred contact', placeholder: 'e.g. Text after 3pm' },
]

const CompassStudentInfoSection = ({ profile, save }: CompassSectionEditorProps) => {
  const ageAtEvaluation = dateUtils.formatAgeAt(profile.date_of_birth, profile.date_of_evaluation)

  const updateGuardian = (index: number, key: keyof Guardian, value: string) => {
    save({
      guardians: profile.guardians.map((guardian, i) =>
        i === index ? { ...guardian, [key]: value } : guardian
      ),
    })
  }

  return (
    <CompassSection
      code='A1 · Student information'
      title='Student Information'
      description='Pre-filled values can be edited. Blank fields are left off the report.'>
      <div className='grid gap-4 sm:grid-cols-2'>
        <div className='space-y-1.5'>
          <Label htmlFor='compass-student-name'>Student name</Label>
          <AutosaveInput
            id='compass-student-name'
            value={profile.student_name}
            onSave={value => save({ student_name: toNullable(value) })}
          />
        </div>
        <div className='space-y-1.5'>
          <Label htmlFor='compass-school-name'>School</Label>
          <AutosaveInput
            id='compass-school-name'
            value={profile.school_name}
            onSave={value => save({ school_name: toNullable(value) })}
          />
        </div>
        <div className='space-y-1.5'>
          <Label htmlFor='compass-dob'>Date of birth</Label>
          <AutosaveInput
            id='compass-dob'
            type='date'
            value={profile.date_of_birth}
            onSave={value => save({ date_of_birth: toNullable(value) })}
          />
        </div>
        <div className='space-y-1.5'>
          <Label htmlFor='compass-evaluation-date'>Date of evaluation</Label>
          <AutosaveInput
            id='compass-evaluation-date'
            type='date'
            value={profile.date_of_evaluation}
            onSave={value => save({ date_of_evaluation: toNullable(value) })}
          />
        </div>
        <div className='space-y-1.5'>
          <Label>Age at evaluation</Label>
          <p className='flex items-center h-10 px-3 text-sm border rounded-md bg-muted/50 text-muted-foreground'>
            {ageAtEvaluation ?? 'Enter the date of birth and date of evaluation'}
          </p>
        </div>
        <div className='space-y-1.5'>
          <Label htmlFor='compass-report-date'>Date of report</Label>
          <AutosaveInput
            id='compass-report-date'
            type='date'
            allowEmpty={false}
            value={profile.report_date}
            onSave={value => save({ report_date: value })}
          />
        </div>
        <div className='space-y-1.5'>
          <Label htmlFor='compass-clinician'>Clinician</Label>
          <AutosaveInput
            id='compass-clinician'
            value={profile.clinician_name}
            onSave={value => save({ clinician_name: toNullable(value) })}
          />
        </div>
        <div className='space-y-1.5'>
          <Label htmlFor='compass-languages'>Language(s)</Label>
          <AutosaveInput
            id='compass-languages'
            placeholder='Languages used or understood'
            value={profile.languages}
            onSave={value => save({ languages: toNullable(value) })}
          />
        </div>
      </div>

      <div className='pt-2 space-y-3'>
        <h3 className='text-sm font-semibold'>Parent(s) / Guardian(s)</h3>

        {profile.guardians.map((guardian, index) => (
          <div key={index} className='flex items-start gap-2 p-3 border rounded-md'>
            <div className='grid flex-1 gap-3 sm:grid-cols-2 lg:grid-cols-4'>
              {GUARDIAN_FIELDS.map(field => (
                <div key={field.key} className='space-y-1.5'>
                  <Label htmlFor={`compass-guardian-${index}-${field.key}`} className='text-xs'>
                    {field.label}
                  </Label>
                  <AutosaveInput
                    id={`compass-guardian-${index}-${field.key}`}
                    type={field.key === 'email' ? 'email' : 'text'}
                    placeholder={field.placeholder}
                    value={guardian[field.key]}
                    onSave={value => updateGuardian(index, field.key, value)}
                  />
                </div>
              ))}
            </div>
            <Button
              variant='ghost'
              size='icon'
              className='mt-6 text-muted-foreground hover:text-red-600'
              aria-label={`Remove parent / guardian ${index + 1}`}
              onClick={() => save({ guardians: profile.guardians.filter((_, i) => i !== index) })}>
              <Trash2 className='w-4 h-4' />
            </Button>
          </div>
        ))}

        <Button
          variant='outline'
          size='sm'
          onClick={() => save({ guardians: [...profile.guardians, emptyGuardian()] })}>
          <Plus className='w-4 h-4 mr-2' />
          Add Parent / Guardian
        </Button>
      </div>
    </CompassSection>
  )
}

export default CompassStudentInfoSection
