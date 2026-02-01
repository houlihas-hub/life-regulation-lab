import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import {
  ArrowLeft,
  Heart,
  Shield,
  Sparkles,
  BookOpen,
  Activity,
  Users,
  Zap,
  Info,
  FileText,
  Mail,
  ExternalLink,
} from "lucide-react";
import { APP_CONFIG, getVersionString, getPlatform } from "@/lib/app-config";
import { getStoredSchemaVersion } from "@/lib/data-migration";
import lrlLogo from "@/assets/lrl-logo.jpeg";

export default function AboutApp() {
  const platform = getPlatform();
  const schemaVersion = getStoredSchemaVersion();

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
            About This App
          </h1>
        </div>
      </div>

      <Card>
        <CardContent className="p-6 text-center space-y-4">
          <div className="w-24 h-24 mx-auto rounded-2xl overflow-hidden shadow-lg">
            <img 
              src={lrlLogo} 
              alt={APP_CONFIG.name} 
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <h2 className="text-xl font-display font-semibold">{APP_CONFIG.name}</h2>
            <p className="text-muted-foreground">{APP_CONFIG.subtitle}</p>
          </div>
          <div className="flex justify-center gap-2">
            <Badge variant="outline" data-testid="badge-version">
              {getVersionString()}
            </Badge>
            <Badge variant="secondary">
              {platform === 'web' ? 'Web App' : platform === 'ios' ? 'iOS' : 'Android'}
            </Badge>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            Key Features
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex gap-3">
            <Activity className="w-5 h-5 text-primary shrink-0" />
            <div>
              <p className="font-medium text-sm">TRACE → RESET → CLEAR Cycle</p>
              <p className="text-xs text-muted-foreground">Track your regulation patterns and build self-awareness</p>
            </div>
          </div>
          <div className="flex gap-3">
            <BookOpen className="w-5 h-5 text-primary shrink-0" />
            <div>
              <p className="font-medium text-sm">Operating Manual Builder</p>
              <p className="text-xs text-muted-foreground">Document what works for you in your own words</p>
            </div>
          </div>
          <div className="flex gap-3">
            <Zap className="w-5 h-5 text-primary shrink-0" />
            <div>
              <p className="font-medium text-sm">18 Research-Backed Protocols</p>
              <p className="text-xs text-muted-foreground">Step-by-step guidance for regulation techniques</p>
            </div>
          </div>
          <div className="flex gap-3">
            <Heart className="w-5 h-5 text-primary shrink-0" />
            <div>
              <p className="font-medium text-sm">Emergency Support</p>
              <p className="text-xs text-muted-foreground">Ultra-simple mode with grounding scripts for crisis moments</p>
            </div>
          </div>
          <div className="flex gap-3">
            <Users className="w-5 h-5 text-primary shrink-0" />
            <div>
              <p className="font-medium text-sm">Practitioner Dashboard</p>
              <p className="text-xs text-muted-foreground">Tools for coaches to support collaborative self-coaching</p>
            </div>
          </div>
          <div className="flex gap-3">
            <Shield className="w-5 h-5 text-primary shrink-0" />
            <div>
              <p className="font-medium text-sm">100% Private & Offline</p>
              <p className="text-xs text-muted-foreground">All data stays on your device, no accounts needed</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {APP_CONFIG.releaseNotes.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <FileText className="w-4 h-4" />
              What's New in v{APP_CONFIG.version}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {APP_CONFIG.releaseNotes.map((note, index) => (
                <li key={index} className="flex gap-2 text-sm">
                  <span className="text-primary">•</span>
                  <span className="text-muted-foreground">{note}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      <Card className="bg-muted/30">
        <CardContent className="p-4">
          <div className="flex gap-3">
            <Info className="w-5 h-5 text-muted-foreground shrink-0" />
            <p className="text-sm text-muted-foreground">
              {APP_CONFIG.contentRating.disclaimer}
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-2">
        <Link href="/privacy-notice">
          <Button variant="outline" className="w-full justify-between" data-testid="link-privacy">
            <span className="flex items-center gap-2">
              <Shield className="w-4 h-4" />
              Privacy Notice
            </span>
            <ExternalLink className="w-4 h-4" />
          </Button>
        </Link>
        
        <Link href="/contact">
          <Button variant="outline" className="w-full justify-between" data-testid="link-contact">
            <span className="flex items-center gap-2">
              <Mail className="w-4 h-4" />
              Contact & Support
            </span>
            <ExternalLink className="w-4 h-4" />
          </Button>
        </Link>
      </div>

      <Separator />

      <div className="space-y-2 text-center text-xs text-muted-foreground">
        <p>
          <strong>{APP_CONFIG.name}</strong> {getVersionString()}
        </p>
        <p>Data Schema: v{schemaVersion}</p>
        <p>Released: {APP_CONFIG.releaseDate}</p>
        <p className="pt-2">
          Made with <Heart className="w-3 h-3 inline text-pink-500" /> for neurodivergent minds
        </p>
      </div>
    </div>
  );
}
