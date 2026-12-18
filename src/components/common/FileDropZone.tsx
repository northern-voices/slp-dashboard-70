import { useRef, useState } from 'react'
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
  const fileInputReft = useRef<HTMLInputElement>(null)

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
}
