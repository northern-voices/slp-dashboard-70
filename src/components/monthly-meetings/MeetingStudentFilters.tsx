import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Filter, ChevronDown, ChevronUp, X } from 'lucide-react'
import Multiselect from '@/components/ui/multiselect'
import { type SpeechEA } from '@/components/caseload/caseloadUtils'

// Stands in for "no EA" in the filter, since those students have no id to match on
export const UNASSIGNED_EA = 'unassigned'

interface MeetingStudentFiltersProps {
  speechEAs: SpeechEA[]
  // Speech EA ids, plus UNASSIGNED_EA. Empty means no EA filter.
  selectedEAs: string[]
  onSelectedEAsChange: (selected: string[]) => void
}

// Same collapsible "Filters" card as the meetings list and Caseload, so the student table
// inside a meeting works like the other tables in the app
const MeetingStudentFilters = ({
  speechEAs,
  selectedEAs,
  onSelectedEAsChange,
}: MeetingStudentFiltersProps) => {
  const [isFiltersExpanded, setIsFiltersExpanded] = useState(false)

  const hasActiveFilters = selectedEAs.length > 0

  const eaOptions = [UNASSIGNED_EA, ...speechEAs.map(ea => ea.id)]

  const getEALabel = (option: string): string => {
    if (option === UNASSIGNED_EA) return 'Unassigned'
    return speechEAs.find(ea => ea.id === option)?.name ?? 'Unknown EA'
  }

  // The chips above already name each EA, so the dropdown just says how many are picked
  const getEASummary = (selected: string[]): string => {
    if (selected.length === 1) return getEALabel(selected[0])
    return `${selected.length} EAs selected`
  }

  const removeEA = (eaToRemove: string) => {
    onSelectedEAsChange(selectedEAs.filter(ea => ea !== eaToRemove))
  }

  return (
    <Card className='border border-gray-200 shadow-sm'>
      <Collapsible open={isFiltersExpanded} onOpenChange={setIsFiltersExpanded}>
        <CollapsibleTrigger asChild>
          <CardHeader className='px-5 py-3 transition-colors rounded-lg cursor-pointer hover:bg-gray-50'>
            <div className='flex items-center justify-between'>
              <div className='flex items-center gap-3'>
                <Filter className='w-4 h-4 text-gray-600' />
                <CardTitle className='text-base font-semibold'>Filters</CardTitle>
              </div>
              <div className='flex items-center gap-2'>
                {hasActiveFilters && (
                  // type='button' because this sits inside the Edit page's form
                  <Button
                    type='button'
                    variant='ghost'
                    size='sm'
                    onClick={event => {
                      // Don't also open/close the card
                      event.stopPropagation()
                      onSelectedEAsChange([])
                    }}
                    className='text-gray-600 hover:text-gray-900'>
                    <X className='w-4 h-4 mr-1' />
                    Clear All
                  </Button>
                )}
                {isFiltersExpanded ? (
                  <ChevronUp className='w-4 h-4 text-gray-600' />
                ) : (
                  <ChevronDown className='w-4 h-4 text-gray-600' />
                )}
              </div>
            </div>

            {/* One chip per picked EA, so the active filter is visible even when collapsed */}
            {hasActiveFilters && (
              <div className='flex flex-wrap gap-2 mt-2'>
                {selectedEAs.map(ea => {
                  const label = `Speech EA: ${getEALabel(ea)}`

                  return (
                    <Badge
                      key={ea}
                      variant='secondary'
                      className='flex items-center gap-1 pr-1 text-blue-700 bg-blue-100'>
                      {label}
                      <button
                        type='button'
                        onClick={event => {
                          event.stopPropagation()
                          removeEA(ea)
                        }}
                        className='hover:bg-blue-200 rounded-full p-0.5'
                        aria-label={`Remove ${label} filter`}>
                        <X className='w-3 h-3' />
                      </button>
                    </Badge>
                  )
                })}
              </div>
            )}
          </CardHeader>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <CardContent className='pt-0'>
            <div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3'>
              <div className='space-y-2'>
                <label className='text-sm font-medium text-gray-700'>Speech EA</label>
                <Multiselect
                  options={eaOptions}
                  selected={selectedEAs}
                  onChange={onSelectedEAsChange}
                  getOptionLabel={getEALabel}
                  getSelectedSummary={getEASummary}
                  placeholder='All EAs'
                  searchPlaceholder='Search EAs...'
                  emptyMessage='No EAs found.'
                  showSelectAll={false}
                />
              </div>
            </div>
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  )
}

export default MeetingStudentFilters
