import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { format } from 'date-fns'
import { Eye, MoreHorizontal, Trash2 } from 'lucide-react'
import {
  ResponsiveTable,
  ResponsiveTableRow,
  TableHeader,
  TableHead,
  TableBody,
  TableCell,
} from '@/components/ui/responsive-table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { useOrganization } from '@/contexts/OrganizationContext'
import { useCurrentSchool } from '@/hooks/school/useCurrentSchool'
import { useToast } from '@/hooks/use-toast'
import { useDeleteCompassProfile } from '@/hooks/compass/use-compass-profiles-mutations'
import { parseDateSafely } from '@/utils/dateUtils'
import type { CompassProfileSummary } from '@/types/compass'
import { paths } from '@/lib/paths'
import { canDeleteCompassProfile } from './compassFormUtils'

interface CompassProfilesListContentProps {
  profiles: CompassProfileSummary[]
  isLoading: boolean
  hideStudentColumn?: boolean
}

// Date-only columns ('YYYY-MM-DD') are parsed as local dates so they don't shift back a day
const formatDateOnly = (date: string | null) =>
  date ? format(parseDateSafely(date), 'MMM d, yyyy') : '—'

const CompassProfilesListContent = ({
  profiles,
  isLoading,
  hideStudentColumn,
}: CompassProfilesListContentProps) => {
  const navigate = useNavigate()
  const { currentSchool } = useCurrentSchool()
  const { userProfile } = useOrganization()
  const { toast } = useToast()
  const deleteProfile = useDeleteCompassProfile()
  const [profileToDelete, setProfileToDelete] = useState<CompassProfileSummary | null>(null)

  const handleOpen = (profile: CompassProfileSummary) => {
    navigate(paths.compass.profileDetail(currentSchool?.id, profile.id))
  }

  const handleConfirmDelete = () => {
    if (!profileToDelete) return

    deleteProfile.mutate(profileToDelete.id, {
      onSuccess: () => {
        setProfileToDelete(null)
        toast({ title: 'Compass profile deleted' })
      },
      onError: error => {
        setProfileToDelete(null)
        toast({
          title: "Couldn't delete this profile",
          description: error.message,
          variant: 'destructive',
        })
      },
    })
  }

  if (isLoading) {
    return (
      <div className='flex items-center justify-center py-8'>
        <span className='text-sm text-gray-600'>Loading Compass profiles...</span>
      </div>
    )
  }

  if (profiles.length === 0) {
    return <div className='py-8 text-sm text-center text-gray-500'>No Compass profiles yet.</div>
  }

  return (
    <>
      <ResponsiveTable className='w-full'>
        <TableHeader>
          <tr>
            {!hideStudentColumn && <TableHead>Student</TableHead>}
            <TableHead>Date of Evaluation</TableHead>
            <TableHead>Clinician</TableHead>
            <TableHead>Last Updated</TableHead>
            <TableHead className='w-12'></TableHead>
          </tr>
        </TableHeader>
        <TableBody>
          {profiles.map(profile => (
            <ResponsiveTableRow
              key={profile.id}
              onClick={() => handleOpen(profile)}
              className='cursor-pointer'
              mobileCardContent={
                <div className='space-y-1'>
                  <h3 className='font-medium'>{profile.student_name || 'Unnamed student'}</h3>
                  <p className='text-sm text-gray-600'>
                    Evaluated {formatDateOnly(profile.date_of_evaluation)} ·{' '}
                    {profile.clinician_name || 'No clinician'}
                  </p>
                  <p className='text-xs text-gray-500'>
                    Updated {format(new Date(profile.updated_at), 'MMM d, yyyy')}
                  </p>
                </div>
              }>
              {!hideStudentColumn && (
                <TableCell className='font-medium'>
                  {profile.student_name || 'Unnamed student'}
                </TableCell>
              )}
              <TableCell>{formatDateOnly(profile.date_of_evaluation)}</TableCell>
              <TableCell>{profile.clinician_name || '—'}</TableCell>
              <TableCell className='whitespace-nowrap'>
                {format(new Date(profile.updated_at), 'MMM d, yyyy')}
              </TableCell>
              <TableCell onClick={e => e.stopPropagation()}>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant='ghost' size='sm' aria-label='Profile actions'>
                      <MoreHorizontal className='w-4 h-4' />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align='end' className='bg-white'>
                    <DropdownMenuItem onClick={() => handleOpen(profile)}>
                      <Eye className='w-4 h-4 mr-2' />
                      Open
                    </DropdownMenuItem>
                    {canDeleteCompassProfile(profile.created_by, userProfile) && (
                      <DropdownMenuItem
                        className='text-red-600'
                        onClick={() => setProfileToDelete(profile)}>
                        <Trash2 className='w-4 h-4 mr-2' />
                        Delete
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </ResponsiveTableRow>
          ))}
        </TableBody>
      </ResponsiveTable>

      <AlertDialog
        open={!!profileToDelete}
        onOpenChange={open => !open && setProfileToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this Compass profile?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete the Compass profile for{' '}
              {profileToDelete?.student_name || 'this student'}, including its goals and action
              items. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              disabled={deleteProfile.isPending}
              className='bg-red-600 hover:bg-red-700'>
              {deleteProfile.isPending ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

export default CompassProfilesListContent
