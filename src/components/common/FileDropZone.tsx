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
