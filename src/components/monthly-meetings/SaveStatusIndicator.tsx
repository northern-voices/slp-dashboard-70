import { AlertCircle, Check, CloudOff, Loader2 } from 'lucide-react'

interface SaveStatusIndicatorProps {
  isSaving: boolean
  hasFailedSave: boolean
  isOnline: boolean
}

// Order matters: being offline explains any failure, and a failure matters more than a save in progress
const SaveStatusMessage = ({ isSaving, hasFailedSave, isOnline }: SaveStatusIndicatorProps) => {
  if (!isOnline) {
    return (
      <span className='flex items-center gap-1.5 text-amber-700'>
        <CloudOff className='w-4 h-4' />
        You're offline. Keep this page open and your changes will save when you reconnect.
      </span>
    )
  }

  if (hasFailedSave) {
    return (
      <span className='flex items-center gap-1.5 text-red-600'>
        <AlertCircle className='w-4 h-4' />
        Couldn't save. Retrying, please keep this page open.
      </span>
    )
  }

  if (isSaving) {
    return (
      <span className='flex items-center gap-1.5 text-gray-500'>
        <Loader2 className='w-4 h-4 animate-spin' />
        Saving…
      </span>
    )
  }

  return (
    <span className='flex items-center gap-1.5 text-gray-500'>
      <Check className='w-4 h-4 text-green-600' />
      All changes saved
    </span>
  )
}

// Tells the clinician whether their notes have reached the server
const SaveStatusIndicator = (props: SaveStatusIndicatorProps) => (
  // aria-live stays in place while the message inside changes, so screen readers announce it
  <div aria-live='polite' className='text-sm'>
    <SaveStatusMessage {...props} />
  </div>
)

export default SaveStatusIndicator
