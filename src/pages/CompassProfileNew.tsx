import { useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import StudentSearchSelector from '@/components/screening/StudentSearchSelector'
import { useOrganization } from '@/contexts/OrganizationContext'
import { useCurrentSchool } from '@/hooks/school/useCurrentSchool'
import { useStudent } from '@/hooks/students/use-students'
import { useToast } from '@/hooks/use-toast'
import { useCreateCompassProfile } from '@/hooks/compass/use-compass-profiles-mutations'
import {
  buildCompassCreateInput,
  compassProfilesPath,
} from '@/components/features/compass/compassFormUtils'
import type { Student } from '@/types/database'
