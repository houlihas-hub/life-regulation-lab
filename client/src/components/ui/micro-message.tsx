import * as React from "react"
import { cn } from "@/lib/utils"
import { X } from "lucide-react"

const MICRO_MESSAGES = [
  "You're here. That's enough for now.",
  "You made a move. Good.",
  "Small steps count.",
  "You're doing this at your pace.",
  "You returned. That matters.",
  "You adjusted something. That's progress.",
  "You're building something steady.",
  "You chose a direction.",
  "You're allowed to take this slowly.",
  "You're doing this with intention.",
  "You're paying attention to yourself.",
  "You showed up. That's something.",
  "You're learning what works for you.",
  "You're being gentle with yourself.",
  "You took a moment. That counts.",
] as const

type MessageTrigger = 
  | "dashboard_load"
  | "settings_save"
  | "task_complete"
  | "app_return"
  | "regulation_complete"
  | "manual_save"
  | "experiment_complete"
  | "protocol_used"

interface MicroMessageContextType {
  showMessage: (trigger?: MessageTrigger) => void
  hideMessage: () => void
  isVisible: boolean
  currentMessage: string | null
}

const MicroMessageContext = React.createContext<MicroMessageContextType | null>(null)

export function useMicroMessage() {
  const context = React.useContext(MicroMessageContext)
  if (!context) {
    throw new Error("useMicroMessage must be used within a MicroMessageProvider")
  }
  return context
}

interface MicroMessageProviderProps {
  children: React.ReactNode
}

export function MicroMessageProvider({ children }: MicroMessageProviderProps) {
  const [isVisible, setIsVisible] = React.useState(false)
  const [currentMessage, setCurrentMessage] = React.useState<string | null>(null)
  const [lastIndex, setLastIndex] = React.useState(-1)
  const timeoutRef = React.useRef<NodeJS.Timeout | null>(null)

  const getNextMessage = React.useCallback(() => {
    let newIndex: number
    do {
      newIndex = Math.floor(Math.random() * MICRO_MESSAGES.length)
    } while (newIndex === lastIndex && MICRO_MESSAGES.length > 1)
    
    setLastIndex(newIndex)
    return MICRO_MESSAGES[newIndex]
  }, [lastIndex])

  const showMessage = React.useCallback((trigger?: MessageTrigger) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }

    const message = getNextMessage()
    setCurrentMessage(message)
    setIsVisible(true)

    timeoutRef.current = setTimeout(() => {
      setIsVisible(false)
      setTimeout(() => {
        setCurrentMessage(null)
      }, 300)
    }, 4000)
  }, [getNextMessage])

  const hideMessage = React.useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }
    setIsVisible(false)
    setTimeout(() => {
      setCurrentMessage(null)
    }, 300)
  }, [])

  React.useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  return (
    <MicroMessageContext.Provider value={{ showMessage, hideMessage, isVisible, currentMessage }}>
      {children}
      <MicroMessageDisplay 
        message={currentMessage} 
        isVisible={isVisible} 
        onDismiss={hideMessage} 
      />
    </MicroMessageContext.Provider>
  )
}

interface MicroMessageDisplayProps {
  message: string | null
  isVisible: boolean
  onDismiss: () => void
}

function MicroMessageDisplay({ message, isVisible, onDismiss }: MicroMessageDisplayProps) {
  if (!message) return null

  return (
    <div
      className={cn(
        "fixed bottom-4 left-1/2 -translate-x-1/2 z-40 pointer-events-none",
        "px-4 py-2.5 rounded-lg",
        "bg-muted/95 backdrop-blur-sm border border-border/50",
        "text-sm text-muted-foreground",
        "max-w-[90vw] sm:max-w-md text-center",
        "shadow-calm",
        "transition-all duration-300",
        isVisible 
          ? "opacity-100 translate-y-0" 
          : "opacity-0 translate-y-2"
      )}
      style={{
        transitionTimingFunction: "var(--ease-calm, cubic-bezier(0.4, 0, 0.2, 1))",
      }}
      role="status"
      aria-live="polite"
      data-testid="micro-message"
    >
      <div className="flex items-center gap-3">
        <span className="flex-1">{message}</span>
        <button
          onClick={onDismiss}
          className="pointer-events-auto p-1 rounded-md hover:bg-foreground/5 transition-colors text-muted-foreground/60 hover:text-muted-foreground"
          aria-label="Dismiss message"
          data-testid="button-dismiss-message"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  )
}

export function useShowMessageOnMount(trigger: MessageTrigger) {
  const { showMessage } = useMicroMessage()
  const hasShown = React.useRef(false)

  React.useEffect(() => {
    if (!hasShown.current) {
      const timer = setTimeout(() => {
        showMessage(trigger)
      }, 800)
      hasShown.current = true
      return () => clearTimeout(timer)
    }
  }, [showMessage, trigger])
}

export function useShowMessageOnReturn() {
  const { showMessage } = useMicroMessage()

  React.useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        const lastVisible = sessionStorage.getItem("lrl-last-visible")
        const now = Date.now()
        
        if (lastVisible) {
          const timeSince = now - parseInt(lastVisible, 10)
          if (timeSince > 60000) {
            setTimeout(() => {
              showMessage("app_return")
            }, 500)
          }
        }
        
        sessionStorage.setItem("lrl-last-visible", now.toString())
      }
    }

    sessionStorage.setItem("lrl-last-visible", Date.now().toString())
    document.addEventListener("visibilitychange", handleVisibilityChange)
    
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange)
    }
  }, [showMessage])
}
