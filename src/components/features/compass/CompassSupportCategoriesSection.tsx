import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import {
  SUPPORT_CATEGORY_OPTIONS,
  type SupportCategory,
  type SupportCategoryEntry,
} from '@/types/compass'
import { AutosaveTextarea } from './CompassAutosaveFields'
import { CompassSection, PrivateReportColumns } from './CompassSection'
import type { CompassSectionEditorProps } from './compassFormUtils'

const emptyEntry = (): SupportCategoryEntry => ({
  selected: false,
  private_notes: '',
  report_content: '',
})

const CompassSupportCategoriesSection = ({ profile, save }: CompassSectionEditorProps) => {
  const updateCategory = (category: SupportCategory, patch: Partial<SupportCategoryEntry>) => {
    const entry = profile.support_categories[category] ?? emptyEntry()
    save({
      support_categories: { ...profile.support_categories, [category]: { ...entry, ...patch } },
    })
  }

  return (
    <CompassSection
      code='C · Support recommendations'
      title='How You Can Support Me'
      description='Select a support category to open it. A category appears on the report only when it is selected and its report content is filled in. Private notes are never printed.'>
      <div className='space-y-2'>
        {SUPPORT_CATEGORY_OPTIONS.map(option => {
          const id = `compass-support-${option.value}`
          const entry = profile.support_categories[option.value]
          const isSelected = entry?.selected ?? false

          return (
            <div
              key={option.value}
              className={`rounded-md border ${isSelected ? 'border-primary/40' : ''}`}>
              <div className='flex items-center gap-2 px-3 py-2.5'>
                <Checkbox
                  id={id}
                  checked={isSelected}
                  onCheckedChange={checked =>
                    updateCategory(option.value, { selected: checked === true })
                  }
                />
                <Label htmlFor={id} className='flex-1 cursor-pointer'>
                  {option.label}
                </Label>
              </div>

              {isSelected && (
                <div className='px-3 pb-3'>
                  <PrivateReportColumns
                    privateContent={
                      <AutosaveTextarea
                        aria-label={`${option.label}: private SLP notes`}
                        rows={4}
                        className='bg-white'
                        value={entry?.private_notes}
                        onSave={text => updateCategory(option.value, { private_notes: text })}
                      />
                    }
                    reportContent={
                      <AutosaveTextarea
                        aria-label={`${option.label}: report content`}
                        rows={4}
                        className='bg-white'
                        value={entry?.report_content}
                        onSave={text => updateCategory(option.value, { report_content: text })}
                      />
                    }
                  />
                </div>
              )}
            </div>
          )
        })}
      </div>
    </CompassSection>
  )
}

export default CompassSupportCategoriesSection
