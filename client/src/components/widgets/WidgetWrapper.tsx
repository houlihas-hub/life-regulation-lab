import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MoreVertical, Maximize2, Minimize2, X, GripVertical } from "lucide-react";
import { WidgetProps, WidgetSize, getSizeOptions } from "@/lib/widget-registry";
import { ReactNode } from "react";

interface WidgetWrapperProps {
  title: string;
  icon?: ReactNode;
  children: ReactNode;
  config: WidgetProps['config'];
  onRemove?: () => void;
  onResize?: (size: WidgetSize) => void;
  showControls?: boolean;
  className?: string;
  headerClassName?: string;
  noPadding?: boolean;
}

export function WidgetWrapper({
  title,
  icon,
  children,
  config,
  onRemove,
  onResize,
  showControls = true,
  className = '',
  headerClassName = '',
  noPadding = false,
}: WidgetWrapperProps) {
  const sizeOptions = getSizeOptions();
  const currentSizeIndex = sizeOptions.findIndex(s => s.value === config.size);
  const canGrow = currentSizeIndex < sizeOptions.length - 1;
  const canShrink = currentSizeIndex > 0;

  return (
    <Card className={`relative group transition-all duration-200 animate-in fade-in ${className}`} data-testid={`widget-${config.type}`}>
      <CardHeader className={`flex flex-row items-center justify-between gap-2 pb-2 ${headerClassName}`}>
        <div className="flex items-center gap-2 min-w-0">
          {showControls && (
            <GripVertical className="w-4 h-4 text-muted-foreground/50 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab shrink-0" />
          )}
          {icon && <span className="shrink-0">{icon}</span>}
          <CardTitle className="text-base font-medium truncate">{title}</CardTitle>
        </div>
        
        {showControls && (onRemove || onResize) && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                data-testid={`widget-menu-${config.type}`}
              >
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {onResize && canGrow && (
                <DropdownMenuItem onClick={() => onResize(sizeOptions[currentSizeIndex + 1].value)}>
                  <Maximize2 className="w-4 h-4 mr-2" />
                  Grow
                </DropdownMenuItem>
              )}
              {onResize && canShrink && (
                <DropdownMenuItem onClick={() => onResize(sizeOptions[currentSizeIndex - 1].value)}>
                  <Minimize2 className="w-4 h-4 mr-2" />
                  Shrink
                </DropdownMenuItem>
              )}
              {onRemove && (
                <DropdownMenuItem onClick={onRemove} className="text-destructive">
                  <X className="w-4 h-4 mr-2" />
                  Remove
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </CardHeader>
      <CardContent className={noPadding ? 'p-0' : ''}>
        {children}
      </CardContent>
    </Card>
  );
}
