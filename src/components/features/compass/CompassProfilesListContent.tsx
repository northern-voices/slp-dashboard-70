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
import { canDeleteCompassProfile, compassProfilesPath } from './compassFormUtils'

interface CompassProfilesListContentProps {
  profiles: CompassProfileSummary[]
  isLoading: boolean
  hideStudentColumn?: boolean
}
