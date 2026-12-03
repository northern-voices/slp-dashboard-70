import { useState } from 'react'
import { Check, FileDown, Loader2, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import LoadingSpinner from '@/components/common/LoadingSpinner'
import { useOrganization } from '@/contexts/OrganizationContext'
import { useToast } from '@/hooks/use-toast'
import { nextSortOrder } from '@/api/compassProfiles'
import { exportCompassProfilePdf } from '@/lib/exportCompassProfilePdf'
import { useCompassProfile } from '@/hooks/compass/use-compass-profiles'
import {
  useAddCompassActionItem,
  useAddCompassGoal,
  useDeleteCompassActionItem,
  useDeleteCompassGoal,
  useDeleteCompassProfile,
  useUpdateCompassActionItem,
  useUpdateCompassGoal,
  useUpdateCompassProfile,
} from '@/hooks/compass/use-compass-profiles-mutations'
import type { CompassProfileUpdate } from '@/types/compass'
import { CompassSection, PrivateReportTextareas } from './CompassSection'
import CompassStudentInfoSection from './CompassStudentInfoSection'
import CompassSupportTeamSection from './CompassSupportTeamSection'
import CompassPrioritiesSection from './CompassPrioritiesSection'
import CompassCommunicationSections from './CompassCommunicationSections'
import CompassSupportCategoriesSection from './CompassSupportCategoriesSection'
import CompassClinicalDirectionSection from './CompassClinicalDirectionSection'
import { canDeleteCompassProfile } from './compassFormUtils'

interface CompassProfileBuilderProps {
  profileId: string
  onDeleted: () => void
}

const CompassProfileBuilder = ({ profileId, onDeleted }: CompassProfileBuilderProps) => {
  const { userProfile } = useOrganization()
  const { toast } = useToast()
  const { data: profile, isLoading, error } = useCompassProfile(profileId)

  const updateProfile = useUpdateCompassProfile()
  const deleteProfile = useDeleteCompassProfile()
  const addGoal = useAddCompassGoal()
  const updateGoal = useUpdateCompassGoal()
  const deleteGoal = useDeleteCompassGoal()
  const addActionItem = useAddCompassActionItem()
  const updateActionItem = useUpdateCompassActionItem()
  const deleteActionItem = useDeleteCompassActionItem()
  const [isExportingPdf, setIsExportingPdf] = useState(false)

  const isSaving = [
    updateProfile,
    addGoal,
    updateGoal,
    deleteGoal,
    addActionItem,
    updateActionItem,
    deleteActionItem,
  ].some(mutation => mutation.isPending)

  const showSaveError = (saveError: Error) => {
    toast({
      title: "Couldn't save your change",
      description: saveError.message,
      variant: 'destructive',
    })
  }

  if (isLoading) {
    return (
      <div className='flex items-center justify-center py-12'>
        <LoadingSpinner size='md' />
      </div>
    )
  }

  if (error || !profile) {
    return <p className='text-gray-600'>Compass profile not found.</p>
  }

  const save = (patch: CompassProfileUpdate) => {
    updateProfile.mutate({ id: profile.id, patch }, { onError: showSaveError })
  }

  const handleDelete = () => {
    deleteProfile.mutate(profile.id, {
      onSuccess: () => {
        toast({ title: 'Compass profile deleted' })
        onDeleted()
      },
      onError: deleteError => {
        toast({
          title: "Couldn't delete this profile",
          description: deleteError.message,
          variant: 'destructive',
        })
      },
    })
  }

  // The PDF prints the saved report fields only (see compassReportData.ts)
  const handleDownloadPdf = async () => {
    setIsExportingPdf(true)
    try {
      await exportCompassProfilePdf(profile)
    } catch (exportError) {
      toast({
        title: "Couldn't create the PDF",
        description: exportError instanceof Error ? exportError.message : undefined,
        variant: 'destructive',
      })
    } finally {
      setIsExportingPdf(false)
    }
  }

  return (
    <div className='space-y-6'>
      <div className='flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between'>
        <div>
          <p className='text-xs font-semibold tracking-wider uppercase text-primary'>
            Compass · Student Communication Profile
          </p>
          <h1 className='text-2xl font-semibold'>{profile.student_name || 'Student'}</h1>
          <p
            className='flex items-center gap-1.5 mt-1 text-sm text-muted-foreground'
            aria-live='polite'>
            {isSaving ? (
              <>
                <Loader2 className='w-3.5 h-3.5 animate-spin' />
                Saving…
              </>
            ) : (
              <>
                <Check className='w-3.5 h-3.5' />
                All changes saved
              </>
            )}
          </p>
        </div>

        <div className='flex flex-wrap gap-2'>
          <Button variant='outline' size='sm' onClick={handleDownloadPdf} disabled={isExportingPdf}>
            {isExportingPdf ? (
              <Loader2 className='w-4 h-4 mr-2 animate-spin' />
            ) : (
              <FileDown className='w-4 h-4 mr-2' />
            )}
            {isExportingPdf ? 'Preparing PDF…' : 'Download PDF'}
          </Button>

          {canDeleteCompassProfile(profile.created_by, userProfile) && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant='outline' size='sm' className='text-red-600'>
                  <Trash2 className='w-4 h-4 mr-2' />
                  Delete Profile
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete this Compass profile?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will permanently delete this profile, including its goals and action items.
                    This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleDelete}
                    disabled={deleteProfile.isPending}
                    className='bg-red-600 hover:bg-red-700'>
                    {deleteProfile.isPending ? 'Deleting...' : 'Delete'}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </div>

      {/* ── A · Student information ── */}
      <CompassStudentInfoSection profile={profile} save={save} />

      <CompassSection
        code='A2 · Diagnoses & clinical considerations'
        title='Diagnoses & Clinical Considerations'
        description='Private notes stay in the database. Only the report box is printed; the section is hidden when it is blank.'>
        <PrivateReportTextareas
          idPrefix='compass-diagnoses'
          privatePlaceholder='Provided via family, school or parent/guardian intake form'
          placeholder='Diagnoses and clinical considerations for the report'
          privateValue={profile.diagnoses_private_notes}
          reportValue={profile.diagnoses_report}
          onSavePrivate={value => save({ diagnoses_private_notes: value })}
          onSaveReport={value => save({ diagnoses_report: value })}
        />
      </CompassSection>

      <CompassSupportTeamSection profile={profile} save={save} />
      <CompassPrioritiesSection profile={profile} save={save} />

      {/* ── B · Communication overview ── */}
      <CompassSection code='B01 · About me' title='About Me'>
        <PrivateReportTextareas
          idPrefix='compass-about-me'
          placeholder='My strengths, interests, favorite activities, and meaningful relationships.'
          privateValue={profile.about_me_private_notes}
          reportValue={profile.about_me_report}
          onSavePrivate={value => save({ about_me_private_notes: value })}
          onSaveReport={value => save({ about_me_report: value })}
        />
      </CompassSection>

      <CompassCommunicationSections profile={profile} save={save} />

      {/* ── C · Support recommendations ── */}
      <CompassSupportCategoriesSection profile={profile} save={save} />

      {/* ── D · Clinical direction ── */}
      <CompassClinicalDirectionSection
        profile={profile}
        save={save}
        isAddingGoal={addGoal.isPending}
        onAddGoal={() =>
          addGoal.mutate(
            { profileId: profile.id, sortOrder: nextSortOrder(profile.goals) },
            { onError: showSaveError }
          )
        }
        onUpdateGoal={(id, patch) =>
          updateGoal.mutate({ id, profileId: profile.id, patch }, { onError: showSaveError })
        }
        onDeleteGoal={id =>
          deleteGoal.mutate({ id, profileId: profile.id }, { onError: showSaveError })
        }
        isAddingActionItem={addActionItem.isPending}
        onAddActionItem={() =>
          addActionItem.mutate(
            { profileId: profile.id, sortOrder: nextSortOrder(profile.action_items) },
            { onError: showSaveError }
          )
        }
        onUpdateActionItem={(id, patch) =>
          updateActionItem.mutate({ id, profileId: profile.id, patch }, { onError: showSaveError })
        }
        onDeleteActionItem={id =>
          deleteActionItem.mutate({ id, profileId: profile.id }, { onError: showSaveError })
        }
      />
    </div>
  )
}

export default CompassProfileBuilder
