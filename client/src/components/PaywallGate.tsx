import { ReactNode } from "react";
import { Link } from "wouter";
import { 
  useSubscription, 
  FeatureId, 
  UNLOCK_MESSAGES, 
  TIER_INFO,
  SubscriptionTier 
} from "@/hooks/use-data";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Lock, Sparkles, ArrowRight, Heart } from "lucide-react";

interface PaywallGateProps {
  featureId: FeatureId;
  children: ReactNode;
  fallback?: ReactNode;
  showPreview?: boolean;
}

export function PaywallGate({ 
  featureId, 
  children, 
  fallback,
  showPreview = false 
}: PaywallGateProps) {
  const { canAccess, getRequiredTierForFeature } = useSubscription();
  
  if (canAccess(featureId)) {
    return <>{children}</>;
  }

  if (fallback) {
    return <>{fallback}</>;
  }

  const requiredTier = getRequiredTierForFeature(featureId);
  const tierInfo = TIER_INFO[requiredTier];
  const unlockMessage = UNLOCK_MESSAGES[featureId];

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-2xl mx-auto">
      <Card className="border-dashed">
        <CardHeader className="text-center pb-2">
          <div className="w-16 h-16 mx-auto rounded-full bg-muted flex items-center justify-center mb-4">
            <Lock className="w-8 h-8 text-muted-foreground" />
          </div>
          <CardTitle className="text-xl">{unlockMessage.title}</CardTitle>
          <CardDescription className="text-base">
            {unlockMessage.description}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="bg-muted/50 rounded-lg p-4 text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Sparkles className="w-4 h-4 text-primary" />
              <span className="font-medium">Why this helps</span>
            </div>
            <p className="text-sm text-muted-foreground">
              {unlockMessage.benefit}
            </p>
          </div>

          <div className="text-center space-y-3">
            <p className="text-sm text-muted-foreground">
              This feature is available with{" "}
              <Badge 
                variant="outline" 
                className="font-medium"
                style={{ borderColor: tierInfo.color, color: tierInfo.color }}
              >
                {tierInfo.name}
              </Badge>
            </p>
            
            <Link href="/subscription">
              <Button className="gap-2" data-testid="button-view-plans">
                <Heart className="w-4 h-4" />
                View Plans
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            
            <p className="text-xs text-muted-foreground">
              No pressure. Take your time exploring what works for you.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

interface UpgradeBannerProps {
  featureId: FeatureId;
  variant?: 'subtle' | 'prominent';
}

export function UpgradeBanner({ featureId, variant = 'subtle' }: UpgradeBannerProps) {
  const { canAccess, getRequiredTierForFeature } = useSubscription();
  
  if (canAccess(featureId)) {
    return null;
  }

  const requiredTier = getRequiredTierForFeature(featureId);
  const tierInfo = TIER_INFO[requiredTier];
  const unlockMessage = UNLOCK_MESSAGES[featureId];

  if (variant === 'subtle') {
    return (
      <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 text-sm" data-testid="upgrade-banner">
        <Lock className="w-4 h-4 text-muted-foreground shrink-0" />
        <div className="flex-1 min-w-0">
          <span className="text-muted-foreground">
            {unlockMessage.title} is available with{" "}
            <Badge 
              variant="outline" 
              className="text-xs"
              style={{ borderColor: tierInfo.color, color: tierInfo.color }}
            >
              {tierInfo.name}
            </Badge>
          </span>
        </div>
        <Link href="/subscription">
          <Button size="sm" variant="ghost" className="shrink-0" data-testid="button-upgrade">
            Learn more
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <Card className="border-dashed" data-testid="upgrade-banner-prominent">
      <CardContent className="p-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="font-medium">{unlockMessage.title}</h4>
            <p className="text-sm text-muted-foreground">
              {unlockMessage.benefit}
            </p>
          </div>
          <Link href="/subscription">
            <Button className="shrink-0 gap-2" data-testid="button-upgrade">
              Upgrade to {tierInfo.name}
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

interface TierBadgeProps {
  tier: SubscriptionTier;
  size?: 'sm' | 'default';
}

export function TierBadge({ tier, size = 'default' }: TierBadgeProps) {
  const tierInfo = TIER_INFO[tier];
  
  return (
    <Badge 
      variant="outline"
      className={size === 'sm' ? 'text-xs' : ''}
      style={{ 
        borderColor: tierInfo.color, 
        color: tierInfo.color,
        backgroundColor: `${tierInfo.color}10`
      }}
      data-testid={`badge-tier-${tier}`}
    >
      {tierInfo.name}
    </Badge>
  );
}
