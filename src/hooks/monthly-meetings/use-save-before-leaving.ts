import { useEffect, useRef } from 'react'

// Covers leaving the page without unmounting it: closing the tab, reloading, typing a new
// address, or the laptop going to sleep. In-app links unmount the page instead, and the
// autosave hooks already save on unmount.
export const useSaveBeforeLeaving = (
  flushSaves: () => void,
  hasUnsavedChanges: () => boolean
) => {
  // Kept in refs so the listeners are added once but always call the latest functions
  const flushSavesRef = useRef(flushSaves)
  flushSavesRef.current = flushSaves

  const hasUnsavedChangesRef = useRef(hasUnsavedChanges)
  hasUnsavedChangesRef.current = hasUnsavedChanges

  useEffect(() => {
    // "hidden" fires on switching tabs, minimising, locking the screen and before closing,
    // while the page is still fully alive, so it's the most reliable moment to send saves
    const handleVisibilityChange = () => {
      if (document.visibilityState !== 'hidden') return
      flushSavesRef.current()
    }

    // Last chance as the page unloads. The browser can still cut off a request started here,
    // which is why beforeunload below also asks the clinician to stay.
    const handlePageHide = () => {
      flushSavesRef.current()
    }

    // Only ask "Leave site?" while something hasn't reached the server yet
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      flushSavesRef.current()

      if (!hasUnsavedChangesRef.current()) return

      event.preventDefault()
      event.returnValue = ''
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    window.addEventListener('pagehide', handlePageHide)
    window.addEventListener('beforeunload', handleBeforeUnload)

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      window.removeEventListener('pagehide', handlePageHide)
      window.removeEventListener('beforeunload', handleBeforeUnload)
    }
  }, [])
}
