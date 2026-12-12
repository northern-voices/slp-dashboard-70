import React, { useState } from 'react'
import { Check, ChevronsUpDown, X } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'

interface MultiselectProps {
  options: string[]
  selected: string[]
  onChange: (selected: string[]) => void
  placeholder?: string
  className?: string
  maxHeight?: string
  searchPlaceholder?: string
  emptyMessage?: string
  showSelectAll?: boolean
  showClearAll?: boolean
  // For options stored as ids (e.g. staff ids), turns each one into the text shown and searched
  getOptionLabel?: (option: string) => string
  // When given, the button shows this one line of text instead of a badge per pick. Useful
  // when the picks are already listed elsewhere (e.g. filter chips) and badges would repeat them.
  getSelectedSummary?: (selected: string[]) => string
}

const showOptionAsIs = (option: string) => option

const Multiselect = ({
  options,
  selected,
  onChange,
  placeholder = 'Select items...',
  className,
  maxHeight = 'max-h-[300px]',
  searchPlaceholder = 'Search...',
  emptyMessage = 'No items found.',
  showSelectAll = true,
  showClearAll = true,
  getOptionLabel = showOptionAsIs,
  getSelectedSummary,
}: MultiselectProps) => {
  const [open, setOpen] = useState(false)

  const handleSelect = (value: string) => {
    const newSelected = selected.includes(value)
      ? selected.filter(item => item !== value)
      : [...selected, value]
    onChange(newSelected)
  }

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation()
    onChange([])
  }

  const handleSelectAll = () => {
    onChange(options)
  }

  const handleClearAll = () => {
    onChange([])
  }

  const renderSelected = () => {
    if (selected.length === 0) {
      return <span className='text-gray-500'>{placeholder}</span>
    }

    if (getSelectedSummary) {
      return <span className='truncate'>{getSelectedSummary(selected)}</span>
    }

    return selected.map(item => (
      <Badge key={item} variant='secondary' className='text-xs px-2 py-1'>
        {getOptionLabel(item)}
      </Badge>
    ))
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        {/* type='button' so opening it inside a form doesn't submit the form */}
        <Button
          type='button'
          variant='outline'
          role='combobox'
          aria-expanded={open}
          className={cn('w-full justify-between text-left font-normal min-h-11 h-auto', className)}>
          <div className='flex flex-wrap gap-1 flex-1 min-w-0'>{renderSelected()}</div>
          <div className='flex items-center gap-2 ml-2'>
            {selected.length > 0 && (
              <X
                className='h-4 w-4 shrink-0 opacity-50 hover:opacity-100 cursor-pointer'
                onClick={handleClear}
              />
            )}
            <ChevronsUpDown className='h-4 w-4 shrink-0 opacity-50' />
          </div>
        </Button>
      </PopoverTrigger>
      <PopoverContent className='w-full p-0' align='start'>
        <Command>
          <CommandInput placeholder={searchPlaceholder} />
          <CommandList className={maxHeight}>
            <CommandEmpty>{emptyMessage}</CommandEmpty>
            <CommandGroup>
              {(showSelectAll || showClearAll) && (
                <>
                  {showSelectAll && (
                    <CommandItem onSelect={handleSelectAll} className='font-medium text-blue-600'>
                      Select All ({options.length})
                    </CommandItem>
                  )}
                  {showClearAll && selected.length > 0 && (
                    <CommandItem onSelect={handleClearAll} className='font-medium text-red-600'>
                      Clear All
                    </CommandItem>
                  )}
                  <div className='border-b border-gray-200 my-1' />
                </>
              )}
              {options.map(option => {
                const label = getOptionLabel(option)

                // cmdk searches by `value`, so it gets the label; the click still uses the option
                return (
                  <CommandItem key={option} value={label} onSelect={() => handleSelect(option)}>
                    <Check
                      className={cn(
                        'mr-2 h-4 w-4',
                        selected.includes(option) ? 'opacity-100' : 'opacity-0'
                      )}
                    />
                    {label}
                  </CommandItem>
                )
              })}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

export default Multiselect
