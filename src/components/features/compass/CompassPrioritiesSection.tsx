import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { emptyPriority, type Priority } from '@/types/compass'
import { AutosaveInput, AutosaveTextarea } from './CompassAutosaveFields'
import { CompassSection } from './CompassSection'
import type { CompassSectionEditorProps } from './compassFormUtils'

const CompassPrioritiesSection = ({ profile, save }: CompassSectionEditorProps) => {
  const updatePriority = (index: number, key: keyof Priority, value: string) => {
    save({
      priorities: profile.priorities.map((priority, i) =>
        i === index ? { ...priority, [key]: value } : priority
      ),
    })
  }

  return (
    <CompassSection
      code='A4 · What matters most'
      title='What Matters Most'
      description='Priorities identified by the student, family, and school team: relevant goals, preferences, concerns and everyday situations. Shown on the report; left off when nothing is entered.'>
      {profile.priorities.map((priority, index) => (
        <div key={index} className='flex items-start gap-2 p-3 border rounded-md'>
          <div className='grid flex-1 gap-3 sm:grid-cols-[1fr_14rem]'>
            <div className='space-y-1.5'>
              <Label htmlFor={`compass-priority-${index}-text`} className='text-xs'>
                Priority
              </Label>
              <AutosaveTextarea
                id={`compass-priority-${index}-text`}
                rows={2}
                placeholder='What matters most to the student and family?'
                value={priority.text}
                onSave={value => updatePriority(index, 'text', value)}
              />
            </div>
            <div className='space-y-1.5'>
              <Label htmlFor={`compass-priority-${index}-by`} className='text-xs'>
                Identified by (optional)
              </Label>
              <AutosaveInput
                id={`compass-priority-${index}-by`}
                placeholder='e.g. Parent, teacher'
                value={priority.identified_by}
                onSave={value => updatePriority(index, 'identified_by', value)}
              />
            </div>
          </div>
          <Button
            variant='ghost'
            size='icon'
            className='mt-6 text-muted-foreground hover:text-red-600'
            aria-label={`Remove priority ${index + 1}`}
            onClick={() => save({ priorities: profile.priorities.filter((_, i) => i !== index) })}>
            <Trash2 className='w-4 h-4' />
          </Button>
        </div>
      ))}

      <Button
        variant='outline'
        size='sm'
        onClick={() => save({ priorities: [...profile.priorities, emptyPriority()] })}>
        <Plus className='w-4 h-4 mr-2' />
        Add Priority
      </Button>
    </CompassSection>
  )
}

export default CompassPrioritiesSection
