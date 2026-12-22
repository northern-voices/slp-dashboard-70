import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCurrentSchool } from '@/hooks/school/useCurrentSchool'

type SchoolPathBuilder = (schoolId: string | null | undefined) => string

export const useRedirectOnSchoolChange = (buildRedirectPath: SchoolPathBuilder) => {
  const { currentSchool } = useCurrentSchool()
  const navigate = useNavigate()
  const prevSchoolRef = useRef(currentSchool?.id)

  useEffect(() => {
    if (prevSchoolRef.current !== undefined && prevSchoolRef.current !== currentSchool?.id) {
      navigate(buildRedirectPath(currentSchool?.id))
    }

    prevSchoolRef.current = currentSchool?.id
  }, [currentSchool?.id, navigate, buildRedirectPath])
}
