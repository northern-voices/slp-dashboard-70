import { Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  COMPASS_ACTION_STATUS_OPTIONS,
  type CompassActionItemUpdate,
  type CompassActionStatus,
  type CompassGoalUpdate,
} from '@/types/compass'
import { AutosaveInput, AutosaveTextarea } from './CompassAutosaveFields'
import { CompassSection, PrivateReportTextareas } from './CompassSection'
import { toNullable, type CompassSectionEditorProps } from './compassFormUtils'

// Radix Select can't use '' as an item value, so "no status" gets its own sentinel
const NO_STATUS = 'none'

interface CompassClinicalDirectionSectionProps extends CompassSectionEditorProps {
  onAddGoal: () => void
  onUpdateGoal: (id: string, patch: CompassGoalUpdate) => void
  onDeleteGoal: (id: string) => void
  isAddingGoal: boolean
  onAddActionItem: () => void
  onUpdateActionItem: (id: string, patch: CompassActionItemUpdate) => void
  onDeleteActionItem: (id: string) => void
  isAddingActionItem: boolean
}

const CompassClinicalDirectionSection = ({
  profile,
  save,
  onAddGoal,
  onUpdateGoal,
  onDeleteGoal,
  isAddingGoal,
  onAddActionItem,
  onUpdateActionItem,
  onDeleteActionItem,
  isAddingActionItem,
}: CompassClinicalDirectionSectionProps) => (
  <CompassSection code='D · Clinical direction' title='My Communication Plan'>
    <PrivateReportTextareas
      idPrefix='compass-plan'
      placeholder='Summarize the overall communication direction, recommendations, approaches, and next steps.'
      privateValue={profile.plan_private_notes}
      reportValue={profile.plan_report}
      onSavePrivate={value => save({ plan_private_notes: value })}
      onSaveReport={value => save({ plan_report: value })}
    />

    {/* ── My communication goals ── */}
    <div className='pt-2 space-y-3'>
      <h3 className='text-sm font-semibold'>My Communication Goals</h3>

      {profile.goals.map((goal, index) => (
        <div key={goal.id} className='p-3 space-y-2 border rounded-md'>
          <div className='flex items-center justify-between'>
            <Label
              htmlFor={`compass-goal-${goal.id}`}
              className='text-xs font-semibold tracking-wide uppercase text-primary'>
              Objective {index + 1}
            </Label>
            <Button
              variant='ghost'
              size='icon'
              className='w-8 h-8 text-muted-foreground hover:text-red-600'
              aria-label={`Delete objective ${index + 1}`}
              onClick={() => onDeleteGoal(goal.id)}>
              <Trash2 className='w-4 h-4' />
            </Button>
          </div>
          <AutosaveInput
            id={`compass-goal-${goal.id}`}
            placeholder='Short title, e.g. Communicating needs & choices'
            value={goal.title}
            onSave={value => onUpdateGoal(goal.id, { title: value })}
          />
          <AutosaveTextarea
            aria-label={`Objective ${index + 1} full goal`}
            rows={2}
            placeholder='Enter objective / goal'
            value={goal.objective}
            onSave={value => onUpdateGoal(goal.id, { objective: value })}
          />
          <AutosaveTextarea
            aria-label={`Objective ${index + 1} private notes`}
            rows={2}
            placeholder='Private notes (not on the report)'
            value={goal.notes}
            onSave={value => onUpdateGoal(goal.id, { notes: toNullable(value) })}
          />
        </div>
      ))}

      <Button variant='outline' size='sm' onClick={onAddGoal} disabled={isAddingGoal}>
        <Plus className='w-4 h-4 mr-2' />
        {profile.goals.length === 0 ? 'Add Objective' : 'Add Another Objective'}
      </Button>
    </div>

    {/* ── Action items & next steps ── */}
    <div className='pt-2 space-y-3'>
      <h3 className='text-sm font-semibold'>Action Items &amp; Next Steps</h3>

      {profile.action_items.map((item, index) => (
        <div
          key={item.id}
          className='grid items-end gap-2 p-3 border rounded-md sm:grid-cols-[1fr_12rem_11rem_auto]'>
          <div className='space-y-1.5'>
            <Label htmlFor={`compass-action-${item.id}`} className='text-xs'>
              Action {index + 1}
            </Label>
            <AutosaveInput
              id={`compass-action-${item.id}`}
              placeholder='Action description'
              value={item.description}
              onSave={value => onUpdateActionItem(item.id, { description: value })}
            />
          </div>
          <div className='space-y-1.5'>
            <Label htmlFor={`compass-action-${item.id}-assigned`} className='text-xs'>
              Assigned person (optional)
            </Label>
            <AutosaveInput
              id={`compass-action-${item.id}-assigned`}
              placeholder='Name'
              value={item.assigned_to}
              onSave={value => onUpdateActionItem(item.id, { assigned_to: toNullable(value) })}
            />
          </div>
          <div className='space-y-1.5'>
            <Label className='text-xs'>Status (optional)</Label>
            <Select
              value={item.status ?? NO_STATUS}
              onValueChange={value =>
                onUpdateActionItem(item.id, {
                  status: value === NO_STATUS ? null : (value as CompassActionStatus),
                })
              }>
              <SelectTrigger aria-label={`Action ${index + 1} status`}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={NO_STATUS}>No status</SelectItem>
                {COMPASS_ACTION_STATUS_OPTIONS.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button
            variant='ghost'
            size='icon'
            className='text-muted-foreground hover:text-red-600'
            aria-label={`Delete action ${index + 1}`}
            onClick={() => onDeleteActionItem(item.id)}>
            <Trash2 className='w-4 h-4' />
          </Button>
        </div>
      ))}

      <Button variant='outline' size='sm' onClick={onAddActionItem} disabled={isAddingActionItem}>
        <Plus className='w-4 h-4 mr-2' />
        {profile.action_items.length === 0 ? 'Add Action Step' : 'Add Another Action Step'}
      </Button>
    </div>
  </CompassSection>
)

export default CompassClinicalDirectionSection
