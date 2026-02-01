import { useState } from "react";
import { 
  useSubscription, 
  SubscriptionTier, 
  TIER_INFO 
} from "@/hooks/use-data";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { 
  Crown, 
  Check, 
  Heart, 
  Sparkles, 
  Users,
  ArrowRight,
  Info
} from "lucide-react";
import { format } from "date-fns";
import { TierBadge } from "@/components/PaywallGate";

const TIER_ICONS: Record<SubscriptionTier, typeof Crown> = {
  free: Heart,
  core: Sparkles,
  premium: Crown,
  practitioner: Users,
};

export default function SubscriptionSettings() {
  const { 
    subscription, 
    currentTier, 
    isTrialing, 
    upgradeTier, 
    startTrial,
    cancelSubscription,
  } = useSubscription();

  const [selectedTier, setSelectedTier] = useState<SubscriptionTier | null>(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [showCancelDialog, setShowCancelDialog] = useState(false);

  const tierOrder: SubscriptionTier[] = ['free', 'core', 'premium', 'practitioner'];
  const currentTierIndex = tierOrder.indexOf(currentTier);

  const handleSelectTier = (tier: SubscriptionTier) => {
    if (tier === currentTier) return;
    setSelectedTier(tier);
    setShowConfirmDialog(true);
  };

  const handleConfirmUpgrade = () => {
    if (selectedTier) {
      upgradeTier(selectedTier);
      setShowConfirmDialog(false);
      setSelectedTier(null);
    }
  };

  const handleStartTrial = (tier: SubscriptionTier) => {
    startTrial(tier, 14);
  };

  const handleCancelSubscription = () => {
    cancelSubscription();
    setShowCancelDialog(false);
  };

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-4xl mx-auto space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-display font-semibold" data-testid="text-page-title">
          Subscription
        </h1>
        <p className="text-muted-foreground">
          Manage your plan and access features that support your self-regulation journey.
        </p>
      </div>

      <Card className="bg-muted/30">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 text-sm">
            <Info className="w-4 h-4 text-muted-foreground" />
            <span className="text-muted-foreground">
              This is a self-coaching tool. All plans support your personal growth at your own pace.
            </span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2">
                Current Plan
                <TierBadge tier={currentTier} />
              </CardTitle>
              <CardDescription>
                {TIER_INFO[currentTier].description}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-sm text-muted-foreground">
            <p>Member since {format(new Date(subscription.startedAt), "MMMM d, yyyy")}</p>
            {isTrialing && subscription.trialEndsAt && (
              <p className="text-primary">
                Trial ends {format(new Date(subscription.trialEndsAt), "MMMM d, yyyy")}
              </p>
            )}
          </div>

          {currentTier !== 'free' && (
            <Button 
              variant="outline" 
              size="sm"
              onClick={() => setShowCancelDialog(true)}
              data-testid="button-cancel-subscription"
            >
              Cancel subscription
            </Button>
          )}
        </CardContent>
      </Card>

      <Separator />

      <div className="space-y-4">
        <h2 className="text-lg font-display font-medium">Available Plans</h2>
        <p className="text-sm text-muted-foreground">
          Choose the plan that fits your needs. You can change anytime.
        </p>

        <div className="grid gap-4 md:grid-cols-2">
          {tierOrder.map((tier, index) => {
            const info = TIER_INFO[tier];
            const Icon = TIER_ICONS[tier];
            const isCurrent = tier === currentTier;
            const isUpgrade = index > currentTierIndex;
            const isDowngrade = index < currentTierIndex;

            return (
              <Card 
                key={tier}
                className={`relative ${isCurrent ? 'ring-2 ring-primary' : ''}`}
                data-testid={`card-tier-${tier}`}
              >
                {isCurrent && (
                  <div className="absolute -top-3 left-4">
                    <Badge className="bg-primary text-primary-foreground">
                      Current
                    </Badge>
                  </div>
                )}
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div 
                      className="w-10 h-10 rounded-full flex items-center justify-center"
                      style={{ backgroundColor: `${info.color}20` }}
                    >
                      <Icon className="w-5 h-5" style={{ color: info.color }} />
                    </div>
                    {info.price && (
                      <span className="text-lg font-semibold">{info.price}</span>
                    )}
                  </div>
                  <CardTitle className="text-lg" style={{ color: info.color }}>
                    {info.name}
                  </CardTitle>
                  <CardDescription>{info.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <ul className="space-y-2 text-sm">
                    {info.features.map((feature, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-primary mt-0.5 shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  {!isCurrent && (
                    <div className="pt-2 space-y-2">
                      {isUpgrade && tier !== 'free' && !isTrialing && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full"
                          onClick={() => handleStartTrial(tier)}
                          data-testid={`button-trial-${tier}`}
                        >
                          Try 14 days free
                        </Button>
                      )}
                      <Button
                        className="w-full gap-2"
                        variant={isUpgrade ? 'default' : 'outline'}
                        onClick={() => handleSelectTier(tier)}
                        data-testid={`button-select-${tier}`}
                      >
                        {isUpgrade ? (
                          <>
                            Upgrade to {info.name}
                            <ArrowRight className="w-4 h-4" />
                          </>
                        ) : (
                          <>Switch to {info.name}</>
                        )}
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      <Card className="bg-muted/30 border-dashed">
        <CardContent className="p-4 text-center text-sm text-muted-foreground space-y-2">
          <p>
            <Heart className="w-4 h-4 inline-block mr-1" />
            All data stays on your device. No cloud sync, no tracking, complete privacy.
          </p>
          <p>
            Subscriptions are managed through your device's app store.
            Changes may take a few moments to sync.
          </p>
          <p className="text-xs">
            Works fully offline once unlocked. No account required.
          </p>
        </CardContent>
      </Card>

      <Dialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {selectedTier && tierOrder.indexOf(selectedTier) > currentTierIndex 
                ? 'Upgrade' 
                : 'Change'} Plan
            </DialogTitle>
            <DialogDescription>
              {selectedTier && (
                <>
                  You're about to switch to{" "}
                  <TierBadge tier={selectedTier} size="sm" />.{" "}
                  {TIER_INFO[selectedTier].description}
                </>
              )}
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm text-muted-foreground">
              This will update your available features immediately. 
              Since payment processing isn't live yet, this is just for testing the experience.
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowConfirmDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleConfirmUpgrade} data-testid="button-confirm-upgrade">
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Cancel Subscription</DialogTitle>
            <DialogDescription>
              Are you sure you want to cancel? You'll be moved to the Free plan.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-3">
            <p className="text-sm text-muted-foreground">
              Your data will remain safe on your device. You can upgrade again anytime.
            </p>
            <Card className="bg-muted/50">
              <CardContent className="p-3 text-sm">
                <p className="font-medium">What you'll keep:</p>
                <ul className="mt-2 space-y-1 text-muted-foreground">
                  <li>• All your logged cycles and entries</li>
                  <li>• Your Operating Manual</li>
                  <li>• Basic protocols and body factors</li>
                </ul>
              </CardContent>
            </Card>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCancelDialog(false)}>
              Keep subscription
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleCancelSubscription}
              data-testid="button-confirm-cancel"
            >
              Cancel subscription
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
