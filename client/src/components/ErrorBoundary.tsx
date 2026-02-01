import { Component, ErrorInfo, ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { AlertTriangle, RefreshCw, Home, Shield } from "lucide-react";
import { APP_CONFIG } from "@/lib/app-config";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorCount: number;
}

const ERROR_COUNT_KEY = 'life-lab-error-count';
const ERROR_RESET_THRESHOLD = 3;

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    const storedCount = parseInt(sessionStorage.getItem(ERROR_COUNT_KEY) || '0', 10);
    this.state = { hasError: false, error: null, errorCount: storedCount };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Error caught by boundary:", error, errorInfo);
    
    const newCount = this.state.errorCount + 1;
    sessionStorage.setItem(ERROR_COUNT_KEY, newCount.toString());
    this.setState({ errorCount: newCount });
  }

  handleReset = () => {
    sessionStorage.setItem(ERROR_COUNT_KEY, '0');
    this.setState({ hasError: false, error: null, errorCount: 0 });
  };

  handleReload = () => {
    sessionStorage.setItem(ERROR_COUNT_KEY, '0');
    window.location.reload();
  };

  handleGoHome = () => {
    sessionStorage.setItem(ERROR_COUNT_KEY, '0');
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      const showRecoveryOptions = this.state.errorCount >= ERROR_RESET_THRESHOLD;

      return (
        <div className="min-h-screen flex items-center justify-center p-4 bg-background">
          <Card className="max-w-md w-full">
            <CardContent className="p-6 text-center space-y-4">
              <div className="w-12 h-12 mx-auto rounded-full bg-destructive/10 flex items-center justify-center">
                <AlertTriangle className="w-6 h-6 text-destructive" />
              </div>
              <div>
                <h2 className="text-lg font-semibold">Something went wrong</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  An unexpected error occurred. Your data is safe.
                </p>
              </div>
              
              <div className="space-y-2">
                <Button onClick={this.handleReset} className="w-full gap-2" data-testid="button-try-again">
                  <RefreshCw className="w-4 h-4" />
                  Try Again
                </Button>
                
                {showRecoveryOptions && (
                  <>
                    <Button onClick={this.handleGoHome} variant="outline" className="w-full gap-2" data-testid="button-go-home">
                      <Home className="w-4 h-4" />
                      Return to Dashboard
                    </Button>
                    <p className="text-xs text-muted-foreground pt-2">
                      If the problem persists, try reloading the app or clearing your browser cache.
                    </p>
                  </>
                )}
              </div>
              
              <div className="pt-4 border-t border-border">
                <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                  <Shield className="w-3 h-3" />
                  <span>Your data is stored locally and remains safe</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {APP_CONFIG.name} v{APP_CONFIG.version}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}

export function PageErrorBoundary({ children }: { children: ReactNode }) {
  return (
    <ErrorBoundary
      fallback={
        <div className="p-6 text-center">
          <Card className="max-w-md mx-auto">
            <CardContent className="p-6 space-y-4">
              <AlertTriangle className="w-8 h-8 mx-auto text-amber-500" />
              <div>
                <p className="font-medium">This section encountered an error</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Your data is safe. Please try again.
                </p>
              </div>
              <div className="flex gap-2 justify-center">
                <Button onClick={() => window.location.href = '/'} size="sm" variant="outline" data-testid="button-go-home">
                  <Home className="w-4 h-4 mr-1" />
                  Dashboard
                </Button>
                <Button onClick={() => window.location.reload()} size="sm" data-testid="button-reload">
                  <RefreshCw className="w-4 h-4 mr-1" />
                  Reload
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      }
    >
      {children}
    </ErrorBoundary>
  );
}

export function FeatureFallback({ feature }: { feature: string }) {
  return (
    <div className="p-6 text-center">
      <Card className="max-w-md mx-auto">
        <CardContent className="p-6 space-y-4">
          <AlertTriangle className="w-8 h-8 mx-auto text-amber-500" />
          <div>
            <p className="font-medium">Feature Unavailable</p>
            <p className="text-sm text-muted-foreground mt-1">
              The {feature} feature is temporarily unavailable. 
              Please try again later.
            </p>
          </div>
          <Button onClick={() => window.location.href = '/'} size="sm" variant="outline" data-testid="button-go-home">
            <Home className="w-4 h-4 mr-1" />
            Return to Dashboard
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
