import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import {
  Shield,
  Database,
  Lock,
  Eye,
  Cloud,
  Smartphone,
  CheckCircle,
  ArrowLeft,
  Heart,
  Info,
} from "lucide-react";
import { APP_CONFIG } from "@/lib/app-config";

interface PrivacyItemProps {
  icon: typeof Shield;
  title: string;
  description: string;
  status: "private" | "none";
}

function PrivacyItem({ icon: Icon, title, description, status }: PrivacyItemProps) {
  return (
    <div className="flex gap-4 p-4 rounded-lg bg-muted/30">
      <div className="shrink-0">
        <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center">
          <Icon className="w-5 h-5 text-green-600" />
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <h3 className="font-medium">{title}</h3>
          <Badge variant="outline" className="text-green-600 border-green-200 bg-green-50">
            <CheckCircle className="w-3 h-3 mr-1" />
            {status === "private" ? "Private" : "Not Used"}
          </Badge>
        </div>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}

export default function PrivacyNotice() {
  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/settings">
          <Button variant="ghost" size="icon" data-testid="button-back-settings">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-display font-semibold" data-testid="text-page-title">
            Privacy Notice
          </h1>
          <p className="text-muted-foreground">Your data stays on your device</p>
        </div>
      </div>

      <Card className="border-green-200 bg-green-50/50">
        <CardContent className="p-4">
          <div className="flex gap-3">
            <Shield className="w-6 h-6 text-green-600 shrink-0" />
            <div>
              <h2 className="font-medium text-green-800 mb-1">100% Local & Private</h2>
              <p className="text-sm text-green-700">
                {APP_CONFIG.name} is designed with your privacy as the foundation. 
                All your data is stored locally on your device and never leaves it.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-3">
        <h2 className="text-lg font-medium">What This Means</h2>
        
        <PrivacyItem
          icon={Database}
          title="Local Storage Only"
          description="All your cycles, protocols, experiments, and personal notes are stored in your device's local storage. Nothing is sent to external servers."
          status="private"
        />
        
        <PrivacyItem
          icon={Cloud}
          title="No Cloud Sync"
          description="Your data is not synced to any cloud service. This means your data exists only on this device."
          status="none"
        />
        
        <PrivacyItem
          icon={Lock}
          title="No Account Required"
          description="You don't need to create an account or sign in. There's no username, email, or password stored anywhere."
          status="none"
        />
        
        <PrivacyItem
          icon={Eye}
          title="No Tracking or Analytics"
          description="We don't track how you use the app, what features you access, or any behavioral data. There are no analytics services running."
          status="none"
        />
        
        <PrivacyItem
          icon={Smartphone}
          title="No Data Collection"
          description="We don't collect any personal information, health data, or usage statistics. Your self-regulation journey is entirely private."
          status="none"
        />
      </div>

      <Separator />

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Info className="w-4 h-4" />
            Important Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <h3 className="font-medium text-sm">Data Backup</h3>
            <p className="text-sm text-muted-foreground">
              Since your data is stored locally, it's important to use the Export feature 
              in Settings to create backups. If you uninstall the app or clear app data, 
              your information will be lost unless you have a backup.
            </p>
          </div>
          
          <div className="space-y-2">
            <h3 className="font-medium text-sm">Device Transfer</h3>
            <p className="text-sm text-muted-foreground">
              To move your data to a new device, use the Export feature to save your data, 
              then Import it on your new device. We cannot restore your data for you.
            </p>
          </div>
          
          <div className="space-y-2">
            <h3 className="font-medium text-sm">Optional Password Protection</h3>
            <p className="text-sm text-muted-foreground">
              You can set a password in Settings to protect access to the app on your device. 
              This password is stored locally and cannot be recovered if forgotten.
            </p>
          </div>
        </CardContent>
      </Card>

      <Card className="bg-muted/30">
        <CardContent className="p-4">
          <div className="flex gap-3">
            <Heart className="w-5 h-5 text-pink-500 shrink-0" />
            <p className="text-sm text-muted-foreground">
              <strong className="text-foreground">{APP_CONFIG.contentRating.disclaimer}</strong>
              {" "}This app is designed to support your self-regulation journey, not replace 
              professional support. Please reach out to a healthcare provider for medical concerns.
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="text-center text-xs text-muted-foreground space-y-1">
        <p>Last updated: {APP_CONFIG.releaseDate}</p>
        <p>{APP_CONFIG.name} v{APP_CONFIG.version}</p>
      </div>
    </div>
  );
}
