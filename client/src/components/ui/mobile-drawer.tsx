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
        <div
          data-testid="drawer-overlay"
          onClick={() => onOpenChange(false)}
          aria-hidden="true"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9998,
            backgroundColor: "rgba(0, 0, 0, 0.8)",
            opacity: open ? 1 : 0,
            pointerEvents: open ? "auto" : "none",
            transition: "opacity 300ms ease-in-out",
          }}
        />
        <div
          ref={ref}
          data-state={open ? "open" : "closed"}
          data-side={side}
          data-testid="mobile-drawer"
          style={{
            position: "fixed",
            top: 0,
            left: side === "left" ? 0 : "auto",
            right: side === "right" ? 0 : "auto",
            width: "80vw",
            maxWidth: "320px",
            height: "100vh",
            zIndex: 9999,
            transform: open 
              ? "translateX(0)" 
              : (side === "left" ? "translateX(-100%)" : "translateX(100%)"),
            transition: "transform 0.3s ease-out",
            display: "flex",
            flexDirection: "column",
            visibility: open ? "visible" : "hidden",
            pointerEvents: open ? "auto" : "none",
            willChange: "transform",
            backfaceVisibility: "hidden",
            WebkitBackfaceVisibility: "hidden",
            WebkitTransform: open 
              ? "translateX(0)" 
              : (side === "left" ? "translateX(-100%)" : "translateX(100%)"),
            WebkitTransition: "transform 0.3s ease-out, -webkit-transform 0.3s ease-out",
          }}
          className={cn(
            "bg-sidebar text-sidebar-foreground shadow-lg",
            className
          )}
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
