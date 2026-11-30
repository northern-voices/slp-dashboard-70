import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { emptySupportTeamMember, type SupportTeamMember } from '@/types/compass'
import { AutosaveInput } from './CompassAutosaveFields'
import { CompassSection } from './CompassSection'
import type { CompassSectionEditorProps } from './compassFormUtils'

const MEMBER_FIELDS: { key: keyof SupportTeamMember; label: string; placeholder: string }[] = [
  { key: 'name_or_org', label: 'Name / organization', placeholder: 'Person or organization' },
  { key: 'role', label: 'Role / service (optional)', placeholder: 'e.g. Occupational therapist' },
  { key: 'contact', label: 'Contact details (optional)', placeholder: 'Phone or email' },
]

const CompassSupportTeamSection = ({ profile, save }: CompassSectionEditorProps) => {
  const updateMember = (index: number, key: keyof SupportTeamMember, value: string) => {
    save({
      support_team: profile.support_team.map((member, i) =>
        i === index ? { ...member, [key]: value } : member
      ),
    })
  }

  return (
    <CompassSection
      code='A3 · Student support team'
      title='Student Support Team'
      description='Info provided by the school team and/or parent intake form. Optional: the section is left off the report when no team members are entered.'>
      {profile.support_team.map((member, index) => (
        <div key={index} className='flex items-start gap-2 p-3 border rounded-md'>
          <div className='grid flex-1 gap-3 sm:grid-cols-3'>
            {MEMBER_FIELDS.map(field => (
              <div key={field.key} className='space-y-1.5'>
                <Label htmlFor={`compass-team-${index}-${field.key}`} className='text-xs'>
                  {field.label}
                </Label>
                <AutosaveInput
                  id={`compass-team-${index}-${field.key}`}
                  placeholder={field.placeholder}
                  value={member[field.key]}
                  onSave={value => updateMember(index, field.key, value)}
                />
              </div>
            ))}
          </div>
          <Button
            variant='ghost'
            size='icon'
            className='mt-6 text-muted-foreground hover:text-red-600'
            aria-label={`Remove team member ${index + 1}`}
            onClick={() =>
              save({ support_team: profile.support_team.filter((_, i) => i !== index) })
            }>
            <Trash2 className='w-4 h-4' />
          </Button>
        </div>
      ))}

      <Button
        variant='outline'
        size='sm'
        onClick={() =>
          save({ support_team: [...profile.support_team, emptySupportTeamMember()] })
        }>
        <Plus className='w-4 h-4 mr-2' />
        Add Team Member
      </Button>
    </CompassSection>
  )
}

export default CompassSupportTeamSection
