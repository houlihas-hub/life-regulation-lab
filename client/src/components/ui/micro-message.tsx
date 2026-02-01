import * as React from "react"
import { cn } from "@/lib/utils"
import { X } from "lucide-react"

const GENERAL_MESSAGES = [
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
  "You're moving forward, even if it doesn't feel like it.",
  "Every small action adds up.",
  "You're taking care of yourself right now.",
  "This is you practicing self-care.",
  "You're doing something different. That's brave.",
  "You noticed something. That's the first step.",
  "You're choosing yourself today.",
  "One thing at a time. That's wisdom.",
  "You're not behind. You're right where you need to be.",
  "This is what self-compassion looks like.",
  "You're giving yourself what you need.",
  "Progress isn't always visible. But it's happening.",
  "You're becoming someone who shows up for themselves.",
  "You're building a habit of care.",
  "This moment matters.",
] as const

const REGULATION_MESSAGES = [
  "You moved through a difficult moment.",
  "You're learning your own patterns.",
  "Regulation is a practice. You're practicing.",
  "You chose to slow down. That's strength.",
  "You're working with your nervous system, not against it.",
  "You gave yourself space. That's self-respect.",
  "You're building capacity, one loop at a time.",
  "This is what returning to yourself looks like.",
  "You're becoming more familiar with your own needs.",
  "Noticing is the foundation. You're building it.",
] as const

const PROTOCOL_MESSAGES = [
  "You used a tool you built for yourself.",
  "You reached for support. That's not weakness.",
  "You remembered what helps. That's wisdom.",
  "You're following through on your own guidance.",
  "You practiced what you prepared for.",
  "This protocol was there when you needed it.",
  "You created this. Now you're using it. Well done.",
  "You trusted your past self's advice.",
  "You're getting better at knowing what works.",
  "Self-knowledge in action.",
] as const

const EMERGENCY_MESSAGES = [
  "You reached out when you needed to.",
  "You used the tools available to you.",
  "You're still here. That matters.",
  "You did what you needed to survive the moment.",
  "You found your way back.",
  "This was hard, and you got through it.",
  "You remembered you have options.",
  "You're taking care of yourself in a difficult moment.",
  "Asking for help is strength.",
  "You're not alone, even when it feels like it.",
] as const

const SETTINGS_MESSAGES = [
  "You're customizing your experience.",
  "You know what works for you.",
  "You're making this yours.",
  "Personalization is self-knowledge.",
  "You're adjusting to fit your needs.",
  "You're fine-tuning your tools.",
  "Settings saved. Your preferences matter.",
  "You're building a system that works for you.",
] as const

const RETURN_MESSAGES = [
  "Welcome back. You're right where you left off.",
  "You came back. That's something.",
  "You returned to yourself.",
  "Picking up where you left off.",
  "You're here again. Good to see you.",
  "Taking breaks and returning is healthy.",
  "You remembered this place exists.",
  "Ready when you are.",
] as const

const EXPERIMENT_MESSAGES = [
  "You're curious about what works.",
  "Experimenting is learning.",
  "You're testing ideas. That's science.",
  "You're gathering data about yourself.",
  "Not all experiments succeed. That's okay.",
  "You're treating yourself with curiosity.",
  "Learning what doesn't work is also progress.",
  "You're your own researcher.",
] as const

const MANUAL_MESSAGES = [
  "You're documenting what you know.",
  "Your operating manual is taking shape.",
  "You're creating a guide for yourself.",
  "This is self-knowledge, written down.",
  "You're building a reference you can trust.",
  "Future you will thank you for this.",
  "You're capturing what matters.",
  "Your manual is uniquely yours.",
] as const

const TASK_MESSAGES = [
  "One thing done. That's movement.",
  "You finished something. Well done.",
  "Completion feels good. You earned it.",
  "You followed through.",
  "That's one less thing on your mind.",
  "You made it happen.",
  "Done is better than perfect.",
  "You're making progress.",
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
  | "emergency_opened"
  | "emergency_exited"
  | "loop_stage_complete"

const TRIGGER_MESSAGES: Record<MessageTrigger, readonly string[]> = {
  dashboard_load: GENERAL_MESSAGES,
  settings_save: SETTINGS_MESSAGES,
  task_complete: TASK_MESSAGES,
  app_return: RETURN_MESSAGES,
  regulation_complete: REGULATION_MESSAGES,
  manual_save: MANUAL_MESSAGES,
  experiment_complete: EXPERIMENT_MESSAGES,
  protocol_used: PROTOCOL_MESSAGES,
  emergency_opened: EMERGENCY_MESSAGES,
  emergency_exited: EMERGENCY_MESSAGES,
  loop_stage_complete: REGULATION_MESSAGES,
}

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
  const [lastIndices, setLastIndices] = React.useState<Record<string, number>>({})
  const timeoutRef = React.useRef<NodeJS.Timeout | null>(null)

  const getNextMessage = React.useCallback((trigger?: MessageTrigger) => {
    const messages = trigger ? TRIGGER_MESSAGES[trigger] : GENERAL_MESSAGES
    const key = trigger || 'general'
    const lastIndex = lastIndices[key] ?? -1
    
    let newIndex: number
    do {
      newIndex = Math.floor(Math.random() * messages.length)
    } while (newIndex === lastIndex && messages.length > 1)
    
    setLastIndices(prev => ({ ...prev, [key]: newIndex }))
    return messages[newIndex]
  }, [lastIndices])

  const showMessage = React.useCallback((trigger?: MessageTrigger) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }

    const message = getNextMessage(trigger)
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

export type { MessageTrigger }
