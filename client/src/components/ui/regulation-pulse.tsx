import * as React from "react"
import { cn } from "@/lib/utils"

interface RegulationPulseProps {
  active?: boolean
  onComplete?: () => void
  className?: string
  children: React.ReactNode
}

export function RegulationPulse({ 
  active = false, 
  onComplete, 
  className,
  children 
}: RegulationPulseProps) {
  const [isPulsing, setIsPulsing] = React.useState(false)

  React.useEffect(() => {
    if (active && !isPulsing) {
      setIsPulsing(true)
      const timer = setTimeout(() => {
        setIsPulsing(false)
        onComplete?.()
      }, 300)
      return () => clearTimeout(timer)
    }
  }, [active, isPulsing, onComplete])

  return (
    <div className={cn("relative", className)}>
      {children}
      {isPulsing && (
        <div 
          className="absolute inset-0 rounded-lg regulation-pulse pointer-events-none"
          aria-hidden="true"
        />
      )}
    </div>
  )
}

interface SuccessGlowProps {
  trigger?: boolean
  className?: string
  children: React.ReactNode
}

export function SuccessGlow({ 
  trigger = false, 
  className,
  children 
}: SuccessGlowProps) {
  const [isGlowing, setIsGlowing] = React.useState(false)

  React.useEffect(() => {
    if (trigger && !isGlowing) {
      setIsGlowing(true)
      const timer = setTimeout(() => {
        setIsGlowing(false)
      }, 500)
      return () => clearTimeout(timer)
    }
  }, [trigger, isGlowing])

  return (
    <div className={cn(isGlowing && "animate-success-glow", className)}>
      {children}
    </div>
  )
}

export function useRegulationPulse() {
  const [shouldPulse, setShouldPulse] = React.useState(false)

  const triggerPulse = React.useCallback(() => {
    setShouldPulse(true)
  }, [])

  const resetPulse = React.useCallback(() => {
    setShouldPulse(false)
  }, [])

  return {
    shouldPulse,
    triggerPulse,
    resetPulse,
  }
}
