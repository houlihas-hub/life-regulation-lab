"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

interface MobileDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  children: React.ReactNode
  className?: string
  side?: "left" | "right"
}

const MobileDrawer = React.forwardRef<HTMLDivElement, MobileDrawerProps>(
  ({ open, onOpenChange, children, className, side = "left" }, ref) => {
    React.useEffect(() => {
      const handleEscape = (e: KeyboardEvent) => {
        if (e.key === "Escape" && open) {
          onOpenChange(false)
        }
      }
      
      if (open) {
        document.addEventListener("keydown", handleEscape)
        document.body.style.overflow = "hidden"
      }
      
      return () => {
        document.removeEventListener("keydown", handleEscape)
        document.body.style.overflow = ""
      }
    }, [open, onOpenChange])

    return (
      <>
        {open && (
          <div
            data-testid="drawer-overlay"
            className="fixed inset-0 z-40 bg-black/80 animate-in fade-in-0 duration-300"
            onClick={() => onOpenChange(false)}
            aria-hidden="true"
          />
        )}
        <div
          ref={ref}
          data-state={open ? "open" : "closed"}
          data-side={side}
          className={cn(
            "fixed top-0 z-50 bg-sidebar text-sidebar-foreground shadow-lg transition-transform duration-300 ease-in-out",
            side === "left" ? "left-0" : "right-0",
            side === "left" 
              ? (open ? "translate-x-0" : "-translate-x-full")
              : (open ? "translate-x-0" : "translate-x-full"),
            className
          )}
          style={{
            width: "80vw",
            maxWidth: "320px",
            height: "100vh",
            minHeight: "100vh",
          }}
          aria-modal={open}
          role={open ? "dialog" : undefined}
        >
          <div className="flex flex-col h-full w-full overflow-y-auto">
            {children}
          </div>
        </div>
      </>
    )
  }
)

MobileDrawer.displayName = "MobileDrawer"

interface MobileDrawerHeaderProps extends React.HTMLAttributes<HTMLDivElement> {}

const MobileDrawerHeader = React.forwardRef<HTMLDivElement, MobileDrawerHeaderProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("sr-only", className)}
      {...props}
    />
  )
)
MobileDrawerHeader.displayName = "MobileDrawerHeader"

interface MobileDrawerTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {}

const MobileDrawerTitle = React.forwardRef<HTMLHeadingElement, MobileDrawerTitleProps>(
  ({ className, ...props }, ref) => (
    <h2
      ref={ref}
      className={cn("text-lg font-semibold", className)}
      {...props}
    />
  )
)
MobileDrawerTitle.displayName = "MobileDrawerTitle"

interface MobileDrawerDescriptionProps extends React.HTMLAttributes<HTMLParagraphElement> {}

const MobileDrawerDescription = React.forwardRef<HTMLParagraphElement, MobileDrawerDescriptionProps>(
  ({ className, ...props }, ref) => (
    <p
      ref={ref}
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
)
MobileDrawerDescription.displayName = "MobileDrawerDescription"

export {
  MobileDrawer,
  MobileDrawerHeader,
  MobileDrawerTitle,
  MobileDrawerDescription,
}
