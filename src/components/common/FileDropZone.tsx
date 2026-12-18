import { useEffect, useRef, useState } from 'react'
import { Upload } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'

export const DOCUMENT_FILE_TYPES =
  'image/*,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document'

const isAcceptedFile = (file: File, accept: string): boolean => {
  const acceptedTypes = accept.split(',').map(type => type.trim().toLowerCase())
  const fileName = file.name.toLowerCase()
  const fileType = file.type.toLowerCase()

  return acceptedTypes.some(acceptedType => {
    // '.pdf' style entries match on the file extension
    if (acceptedType.startsWith('.')) {
      return fileName.endsWith(acceptedType)
    }

    // 'image/*' style entries match any subtype: 'image/' prefix
    if (acceptedType.endsWith('/*')) {
      const typeGroup = acceptedType.slice(0, -1)
      return fileType.startsWith(typeGroup)
    }

    // Exact MIME type, e.g. 'application/pdf'
    return fileType === acceptedType
  })
}

const isFileDrag = (event: DragEvent): boolean => {
  const dragTypes = event.dataTransfer?.types ?? []
  return Array.from(dragTypes).includes('Files')
}

interface FileDropZoneProps {
  onFilesSelected: (files: File[]) => void
  multiple?: boolean
  accept?: string
}

const FileDropZone = ({
  onFilesSelected,
  multiple = false,
  accept = DOCUMENT_FILE_TYPES,
}: FileDropZoneProps) => {
  const [isDraggingOver, setIsDraggingOver] = useState(false)

  const { toast } = useToast()
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const blockFileDragOver = (event: DragEvent) => {
      if (event.defaultPrevented) return
      if (!isFileDrag(event)) return

      event.preventDefault()

      if (event.dataTransfer) {
        event.dataTransfer.dropEffect = 'none'
      }
    }

    const blockFileDrop = (event: DragEvent) => {
      if (!isFileDrag(event)) return
      event.preventDefault()
    }

    window.addEventListener('dragover', blockFileDragOver)
    window.addEventListener('drop', blockFileDrop)

    return () => {
      window.removeEventListener('dragover', blockFileDragOver)
      window.removeEventListener('drop', blockFileDrop)
    }
  }, [])

  const handleIncomingFiles = (incomingFiles: File[]) => {
    const acceptedFiles = incomingFiles.filter(file => isAcceptedFile(file, accept))
    const rejectedCount = incomingFiles.length - acceptedFiles.length

    if (rejectedCount > 0) {
      const skippedLabel = rejectedCount === 1 ? '1 file was' : `${rejectedCount} files were`
      toast({
        title: 'Unsupported file type',
        description: `${skippedLabel} skipped. Only images, PDFs, and Word documents are allowed.`,
        variant: 'destructive',
      })
    }

    if (acceptedFiles.length === 0) return

    const filesToSend = multiple ? acceptedFiles : acceptedFiles.slice(0, 1)
    onFilesSelected(filesToSend)
  }

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const pickedFiles = Array.from(event.target.files ?? [])
    handleIncomingFiles(pickedFiles)

    event.target.value = ''
  }

  const handleDragOver = (event: React.DragEvent<HTMLButtonElement>) => {
    event.preventDefault()
    setIsDraggingOver(true)
  }

  const handleDragLeave = () => {
    setIsDraggingOver(false)
  }

  const handleDrop = (event: React.DragEvent<HTMLButtonElement>) => {
    event.preventDefault()
    setIsDraggingOver(false)

    const droppedFiles = Array.from(event.dataTransfer.files)
    handleIncomingFiles(droppedFiles)
  }

  const promptText = multiple
    ? 'Drag files here or click to browse'
    : 'Drag a file here or click to browse'

  return (
    <>
      <button
        type='button'
        onClick={() => fileInputRef.current?.click()}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          'flex min-h-48 w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed px-6 py-12 text-sm text-muted-foreground transition-colors hover:border-primary/50 hover:bg-muted/50',
          isDraggingOver && 'border-primary bg-primary/5 text-foreground'
        )}>
        <span className='pointer-events-none flex flex-col items-center gap-2'>
          <Upload className='h-8 w-8' />
          <span className='font-medium'>{promptText}</span>
          <span className='text-xs'>Images, PDFs, or Word documents</span>
        </span>
      </button>

      <input
        ref={fileInputRef}
        type='file'
        multiple={multiple}
        accept={accept}
        className='hidden'
        onChange={handleInputChange}
      />
    </>
  )
}

export default FileDropZone
