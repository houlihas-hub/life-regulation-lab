import { useSettings, usePractitionerMode, useSubscription, TIER_INFO, useAppPreferences, useContextAwareFlow, useMultiModalExpression, useDeepReflection, useEcosystemLinking, useAppStability, useEmotionalAttunement, useCompanionIdentity, useRitualsRhythms, useFlowIntelligence, useSensoryIntelligence, useLongArcGrowth, useAdaptiveGuidance, useInternalWisdom, useAppResilience, useIdentityUnderstanding, useTransitionSupport, useRenewalSupport, useDeepIntegration, useDeepCompanionContinuity, useMeaningOrientation, usePossibilityHorizons, useDeepGrounding, useLifeArcContinuity, useCompanionWisdom, useExistentialGrounding, useGrowthEdges, useRestoration, useInnerSpaciousness, useCompanionStillness, useWholeSelfIntegration, useEmotionalElegance, useInnerHarmony, useFlowContinuity, useCompanionCoherence, useMicroRefinement, useNarrativeCohesion, useAdaptiveIntelligenceV88, useEmotionalResonance, useLongArcStability, useDecadeScaleReflection, useEvolvingIdentity, useDeepStillnessV93, useCompanionMaturity, useLifeArcIntegration, useToneMastery, useArchitecturalStability, useCompanionIdentityCompletion, useFinalIntegration, useEcosystemMaturity } from "@/hooks/use-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { TierBadge } from "@/components/PaywallGate";
import { AlertTriangle, Download, Upload, Moon, Sun, Contrast, Palette, Lock, Shield, Info, Users, Heart, Crown, ArrowRight, FileText, ChevronRight, Sliders, Eye, Zap, Type, Focus, Sparkles, Flower, Flame, Clock, Palette as PaletteIcon, BookOpen, Link2, Activity, Bookmark, Star, Lightbulb, Volume2, VolumeX, Glasses, MessageCircle, TrendingUp, Compass, Brain, Wrench, HeartHandshake, Timer, ListChecks, Save, User, Repeat, RefreshCw, Anchor, Infinity, Target, Wand2, Wind, History, GraduationCap, Circle, Expand, BedDouble, CloudFog, Pause, Layers, Feather, Scale, GitMerge, Fingerprint, Sparkle, ScrollText, Cpu, Waves, Database, Calendar, Leaf, Volume, Award, ArrowUpRight, Settings2, Building2, UserCircle, Grid3X3, Globe } from "lucide-react";
import { Link } from "wouter";
import { useState, useEffect, useRef } from "react";
import { useMicroMessage } from "@/components/ui/micro-message";
import { APP_CONFIG } from "@/lib/app-config";

export default function Settings() {
  const { showMessage } = useMicroMessage();
  const { theme, setTheme, resetAllData } = useSettings();
  const { isPractitionerMode, setIsPractitionerMode } = usePractitionerMode();
  const { currentTier, getTierInfo, canAccess } = useSubscription();
  const { preferences, setPreference, applyPreferencesToDocument } = useAppPreferences();
  const { settings: contextSettings, updateSettings: updateContextSettings, slowModeActive, gentlerMode, toggleSlowMode, toggleGentlerMode } = useContextAwareFlow();
  const { preferences: expressionPrefs, updatePreferences: updateExpressionPrefs } = useMultiModalExpression();
  const { settings: emotionalSettings, updateSettings: updateEmotionalSettings } = useEmotionalAttunement();
  const { settings: companionSettings, updateSettings: updateCompanionSettings } = useCompanionIdentity();
  const { rhythmSettings, updateRhythmSettings, tinyStepModeActive, toggleTinyStepMode } = useRitualsRhythms();
  const { enableFlowSuggestions, toggleFlowSuggestions } = useFlowIntelligence();
  const { enableRelatedSuggestions, enableContextualHints, toggleRelatedSuggestions, toggleContextualHints } = useEcosystemLinking();
  const { healthStatus, runHealthCheck } = useAppStability();
  
  // v56-v60 hooks
  const { settings: sensorySettings, updateSettings: updateSensorySettings } = useSensoryIntelligence();
  const { enableGrowthTracking, setEnableGrowthTracking } = useLongArcGrowth();
  const { settings: guidanceSettings, updateSettings: updateGuidanceSettings } = useAdaptiveGuidance();
  const { enableWisdomInsights, setEnableWisdomInsights } = useInternalWisdom();
  const { health: resilienceHealth, autoRepairEnabled, setAutoRepairEnabled, performHealthCheck, createBackup } = useAppResilience();
  
  // v66-v70 hooks
  const { enableIdentityTools, setEnableIdentityTools } = useIdentityUnderstanding();
  const { settings: transitionSettings, updateSettings: updateTransitionSettings } = useTransitionSupport();
  const { settings: renewalSettings, updateSettings: updateRenewalSettings } = useRenewalSupport();
  const { enableIntegration, setEnableIntegration } = useDeepIntegration();
  const { enableDeepContinuity, setEnableDeepContinuity } = useDeepCompanionContinuity();
  
  // v71-v75 hooks
  const { enableMeaningTools, setEnableMeaningTools } = useMeaningOrientation();
  const { enablePossibilityTools, setEnablePossibilityTools } = usePossibilityHorizons();
  const { enableDeepGrounding, setEnableDeepGrounding, enableSlowDownMode, setEnableSlowDownMode } = useDeepGrounding();
  const { enableLifeArcTools, setEnableLifeArcTools } = useLifeArcContinuity();
  const { enableDeepWisdom, setEnableDeepWisdom } = useCompanionWisdom();
  
  // v76-v80 hooks
  const { enableExistentialGrounding, setEnableExistentialGrounding } = useExistentialGrounding();
  const { enableGrowthEdges, setEnableGrowthEdges } = useGrowthEdges();
  const { enableRestoration, setEnableRestoration } = useRestoration();
  const { enableSpaciousness, setEnableSpaciousness } = useInnerSpaciousness();
  const { enableDeepStillness, setEnableDeepStillness } = useCompanionStillness();
  
  // v81-v85 hooks
  const { enableWholeSelf, setEnableWholeSelf } = useWholeSelfIntegration();
  const { enableEmotionalElegance, setEnableEmotionalElegance } = useEmotionalElegance();
  const { enableInnerHarmony, setEnableInnerHarmony } = useInnerHarmony();
  const { enableFlowContinuity, setEnableFlowContinuity } = useFlowContinuity();
  const { enableCompanionCoherence, setEnableCompanionCoherence } = useCompanionCoherence();
  
  // v86-v90 hooks
  const { enableMicroRefinement, setEnableMicroRefinement } = useMicroRefinement();
  const { enableNarrativeCohesion, setEnableNarrativeCohesion } = useNarrativeCohesion();
  const { enableAdaptiveIntelligence, setEnableAdaptiveIntelligence } = useAdaptiveIntelligenceV88();
  const { enableEmotionalResonance, setEnableEmotionalResonance } = useEmotionalResonance();
  const { enableLongArcStability, setEnableLongArcStability } = useLongArcStability();
  
  // v91-v95 hooks
  const { enableDecadeScale, setEnableDecadeScale } = useDecadeScaleReflection();
  const { enableEvolvingIdentity, setEnableEvolvingIdentity } = useEvolvingIdentity();
  const { enableDeepStillnessV93, setEnableDeepStillnessV93 } = useDeepStillnessV93();
  const { enableCompanionMaturity, setEnableCompanionMaturity } = useCompanionMaturity();
  const { enableLifeArcIntegration, setEnableLifeArcIntegration } = useLifeArcIntegration();
  
  // v96-v100 hooks
  const { enableToneMastery, setEnableToneMastery } = useToneMastery();
  const { enableArchitecturalStability, setEnableArchitecturalStability } = useArchitecturalStability();
  const { enableCompanionIdentityCompletion, setEnableCompanionIdentityCompletion } = useCompanionIdentityCompletion();
  const { enableFinalIntegration, setEnableFinalIntegration } = useFinalIntegration();
  const { enableEcosystemMaturity, setEnableEcosystemMaturity, isFullyMature } = useEcosystemMaturity();
  
  useEffect(() => {
    applyPreferencesToDocument();
  }, [preferences]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const tierInfo = getTierInfo();
  
  const [passwordEnabled, setPasswordEnabled] = useState(() => {
    return localStorage.getItem('life-lab-password-enabled') === 'true';
  });
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [showPasswordForm, setShowPasswordForm] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'high-contrast', 'soft', 'warm');
    if (theme === 'dark') {
      root.classList.add('dark');
    } else if (theme === 'high-contrast') {
      root.classList.add('dark', 'high-contrast');
    } else if (theme === 'soft') {
      root.classList.add('soft');
    } else if (theme === 'warm') {
      root.classList.add('warm');
    }
  }, [theme]);

  const exportData = () => {
    const data = {
      manual: localStorage.getItem('life-lab-manual'),
      cycles: localStorage.getItem('life-lab-cycles'),
      experiments: localStorage.getItem('life-lab-experiments'),
      bodyFactors: localStorage.getItem('life-lab-body-factors'),
      protocols: localStorage.getItem('life-lab-protocols'),
      insights: localStorage.getItem('life-lab-insights'),
      exportedAt: new Date().toISOString(),
      version: APP_CONFIG.version,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `life-lab-export-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        
        if (data.manual) localStorage.setItem('life-lab-manual', data.manual);
        if (data.cycles) localStorage.setItem('life-lab-cycles', data.cycles);
        if (data.experiments) localStorage.setItem('life-lab-experiments', data.experiments);
        if (data.bodyFactors) localStorage.setItem('life-lab-body-factors', data.bodyFactors);
        if (data.protocols) localStorage.setItem('life-lab-protocols', data.protocols);
        if (data.insights) localStorage.setItem('life-lab-insights', data.insights);
        
        alert('Data imported successfully! The page will reload.');
        window.location.reload();
      } catch (err) {
        alert('Error importing data. Please check the file format.');
      }
    };
    reader.readAsText(file);
  };

  const handleSetPassword = () => {
    if (password.length < 4) {
      setPasswordError("Password must be at least 4 characters");
      return;
    }
    if (password !== confirmPassword) {
      setPasswordError("Passwords do not match");
      return;
    }
    localStorage.setItem('life-lab-password', password);
    localStorage.setItem('life-lab-password-enabled', 'true');
    setPasswordEnabled(true);
    setShowPasswordForm(false);
    setPassword("");
    setConfirmPassword("");
    setPasswordError("");
  };

  const handleDisablePassword = () => {
    localStorage.removeItem('life-lab-password');
    localStorage.setItem('life-lab-password-enabled', 'false');
    setPasswordEnabled(false);
  };

  return (
    <div className="p-4 md:p-8 max-w-3xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div>
        <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground" data-testid="text-page-title">Settings</h1>
        <p className="text-muted-foreground mt-2">Manage your data and preferences.</p>
      </div>

      <div className="space-y-6">
        {/* Appearance */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Palette className="w-5 h-5 text-primary" />
              Appearance
            </CardTitle>
            <CardDescription>Choose a theme that works best for you.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 md:grid-cols-5 gap-2 md:gap-3">
              <Button 
                variant={theme === 'calm' ? 'default' : 'outline'} 
                onClick={() => { setTheme('calm'); showMessage('settings_save'); }}
                className="flex flex-col gap-2 h-auto py-4"
                data-testid="button-theme-calm"
              >
                <Sun className="w-5 h-5" />
                <span className="text-xs">Calm Light</span>
              </Button>
              <Button 
                variant={theme === 'soft' ? 'default' : 'outline'} 
                onClick={() => { setTheme('soft'); showMessage('settings_save'); }}
                className="flex flex-col gap-2 h-auto py-4"
                data-testid="button-theme-soft"
              >
                <Flower className="w-5 h-5" />
                <span className="text-xs">Soft</span>
              </Button>
              <Button 
                variant={theme === 'warm' ? 'default' : 'outline'} 
                onClick={() => { setTheme('warm'); showMessage('settings_save'); }}
                className="flex flex-col gap-2 h-auto py-4"
                data-testid="button-theme-warm"
              >
                <Flame className="w-5 h-5" />
                <span className="text-xs">Warm</span>
              </Button>
              <Button 
                variant={theme === 'dark' ? 'default' : 'outline'} 
                onClick={() => { setTheme('dark'); showMessage('settings_save'); }}
                className="flex flex-col gap-2 h-auto py-4"
                data-testid="button-theme-dark"
              >
                <Moon className="w-5 h-5" />
                <span className="text-xs">Dark</span>
              </Button>
              <Button 
                variant={theme === 'high-contrast' ? 'default' : 'outline'} 
                onClick={() => { setTheme('high-contrast'); showMessage('settings_save'); }}
                className="flex flex-col gap-2 h-auto py-4"
                data-testid="button-theme-contrast"
              >
                <Contrast className="w-5 h-5" />
                <span className="text-xs">High Contrast</span>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Personalisation (v43) */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sliders className="w-5 h-5 text-primary" />
              Personalisation
            </CardTitle>
            <CardDescription>Adjust how the app feels and responds to you.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Pace Preference */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-muted-foreground" />
                <Label>Pace</Label>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <Button
                  variant={preferences.pacePreference === 'slow' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => { setPreference('pacePreference', 'slow'); showMessage('settings_save'); }}
                  data-testid="button-pace-slow"
                >
                  Slow
                </Button>
                <Button
                  variant={preferences.pacePreference === 'medium' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => { setPreference('pacePreference', 'medium'); showMessage('settings_save'); }}
                  data-testid="button-pace-medium"
                >
                  Medium
                </Button>
                <Button
                  variant={preferences.pacePreference === 'fast' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => { setPreference('pacePreference', 'fast'); showMessage('settings_save'); }}
                  data-testid="button-pace-fast"
                >
                  Fast
                </Button>
              </div>
            </div>

            {/* Visual Density */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-muted-foreground" />
                <Label>Visual Density</Label>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <Button
                  variant={preferences.visualDensity === 'spacious' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => { setPreference('visualDensity', 'spacious'); showMessage('settings_save'); }}
                  data-testid="button-density-spacious"
                >
                  Spacious
                </Button>
                <Button
                  variant={preferences.visualDensity === 'standard' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => { setPreference('visualDensity', 'standard'); showMessage('settings_save'); }}
                  data-testid="button-density-standard"
                >
                  Standard
                </Button>
                <Button
                  variant={preferences.visualDensity === 'compact' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => { setPreference('visualDensity', 'compact'); showMessage('settings_save'); }}
                  data-testid="button-density-compact"
                >
                  Compact
                </Button>
              </div>
            </div>

            {/* Tone Preference */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Heart className="w-4 h-4 text-muted-foreground" />
                <Label>Supportive Messages</Label>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <Button
                  variant={preferences.tonePreference === 'minimal' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => { setPreference('tonePreference', 'minimal'); showMessage('settings_save'); }}
                  data-testid="button-tone-minimal"
                >
                  Minimal
                </Button>
                <Button
                  variant={preferences.tonePreference === 'supportive' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => { setPreference('tonePreference', 'supportive'); showMessage('settings_save'); }}
                  data-testid="button-tone-supportive"
                >
                  Supportive
                </Button>
                <Button
                  variant={preferences.tonePreference === 'very-supportive' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => { setPreference('tonePreference', 'very-supportive'); showMessage('settings_save'); }}
                  data-testid="button-tone-very"
                >
                  Very Supportive
                </Button>
              </div>
            </div>

            {/* Toggle Options */}
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Sparkles className="w-4 h-4 text-muted-foreground" />
                  <div>
                    <Label>Reduced Motion</Label>
                    <p className="text-xs text-muted-foreground">Minimise animations</p>
                  </div>
                </div>
                <Switch
                  checked={preferences.reducedMotion}
                  onCheckedChange={(checked) => { setPreference('reducedMotion', checked); showMessage('settings_save'); }}
                  data-testid="switch-reduced-motion"
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Focus className="w-4 h-4 text-muted-foreground" />
                  <div>
                    <Label>Focus Mode</Label>
                    <p className="text-xs text-muted-foreground">Reduce visual noise</p>
                  </div>
                </div>
                <Switch
                  checked={preferences.focusMode}
                  onCheckedChange={(checked) => { setPreference('focusMode', checked); showMessage('settings_save'); }}
                  data-testid="switch-focus-mode"
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Type className="w-4 h-4 text-muted-foreground" />
                  <div>
                    <Label>Larger Text</Label>
                    <p className="text-xs text-muted-foreground">Increase text size</p>
                  </div>
                </div>
                <Switch
                  checked={preferences.largeText}
                  onCheckedChange={(checked) => { setPreference('largeText', checked); showMessage('settings_save'); }}
                  data-testid="switch-large-text"
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Eye className="w-4 h-4 text-muted-foreground" />
                  <div>
                    <Label>Simplified UI</Label>
                    <p className="text-xs text-muted-foreground">Hide advanced features</p>
                  </div>
                </div>
                <Switch
                  checked={preferences.simplifiedUI}
                  onCheckedChange={(checked) => { setPreference('simplifiedUI', checked); showMessage('settings_save'); }}
                  data-testid="switch-simplified-ui"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Context-Aware Flow (v46) */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" />
              Context-Aware Flow
            </CardTitle>
            <CardDescription>Optional gentle adjustments based on your state.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Zap className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Slow Mode</Label>
                  <p className="text-xs text-muted-foreground">Reduce pace when needed</p>
                </div>
              </div>
              <Switch
                checked={slowModeActive}
                onCheckedChange={() => { toggleSlowMode(); showMessage('settings_save'); }}
                data-testid="switch-slow-mode"
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Heart className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Gentler Version</Label>
                  <p className="text-xs text-muted-foreground">Softer colors and larger text</p>
                </div>
              </div>
              <Switch
                checked={gentlerMode}
                onCheckedChange={() => { toggleGentlerMode(); showMessage('settings_save'); }}
                data-testid="switch-gentler-mode"
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Clock className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Time-of-Day Tone</Label>
                  <p className="text-xs text-muted-foreground">Adjust tone based on time</p>
                </div>
              </div>
              <Switch
                checked={contextSettings.timeOfDayToneShifts}
                onCheckedChange={(checked) => { updateContextSettings({ timeOfDayToneShifts: checked }); showMessage('settings_save'); }}
                data-testid="switch-time-tone"
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Bookmark className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Continue Where Left Off</Label>
                  <p className="text-xs text-muted-foreground">Show prompts to resume</p>
                </div>
              </div>
              <Switch
                checked={contextSettings.continueWhereLeftOff}
                onCheckedChange={(checked) => { updateContextSettings({ continueWhereLeftOff: checked }); showMessage('settings_save'); }}
                data-testid="switch-continue"
              />
            </div>
          </CardContent>
        </Card>

        {/* Emotional Attunement (v51) */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="w-5 h-5 text-primary" />
              Emotional Attunement
            </CardTitle>
            <CardDescription>Optional gentle responses based on how you're feeling.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Lightbulb className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Grounding Lines</Label>
                  <p className="text-xs text-muted-foreground">Show "I'm here with you" messages</p>
                </div>
              </div>
              <Switch
                checked={emotionalSettings.groundingLines}
                onCheckedChange={(checked) => { updateEmotionalSettings({ groundingLines: checked }); showMessage('settings_save'); }}
                data-testid="switch-grounding"
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Heart className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Softer Responses</Label>
                  <p className="text-xs text-muted-foreground">Gentler tone when overwhelmed</p>
                </div>
              </div>
              <Switch
                checked={emotionalSettings.softerResponsesWhenOverwhelmed}
                onCheckedChange={(checked) => { updateEmotionalSettings({ softerResponsesWhenOverwhelmed: checked }); showMessage('settings_save'); }}
                data-testid="switch-softer"
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Zap className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Energising Responses</Label>
                  <p className="text-xs text-muted-foreground">Gentle encouragement when low</p>
                </div>
              </div>
              <Switch
                checked={emotionalSettings.energizingResponsesWhenLow}
                onCheckedChange={(checked) => { updateEmotionalSettings({ energizingResponsesWhenLow: checked }); showMessage('settings_save'); }}
                data-testid="switch-energising"
              />
            </div>
          </CardContent>
        </Card>

        {/* Rhythms & Rituals (v53) */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary" />
              Rhythms & Rituals
            </CardTitle>
            <CardDescription>Optional grounding routines and transition moments.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Sun className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Morning Grounding</Label>
                  <p className="text-xs text-muted-foreground">Gentle start to the day</p>
                </div>
              </div>
              <Switch
                checked={rhythmSettings.enableMorningGrounding}
                onCheckedChange={(checked) => { updateRhythmSettings({ enableMorningGrounding: checked }); showMessage('settings_save'); }}
                data-testid="switch-morning"
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Moon className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Evening Decompression</Label>
                  <p className="text-xs text-muted-foreground">Wind down before sleep</p>
                </div>
              </div>
              <Switch
                checked={rhythmSettings.enableEveningDecompression}
                onCheckedChange={(checked) => { updateRhythmSettings({ enableEveningDecompression: checked }); showMessage('settings_save'); }}
                data-testid="switch-evening"
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Star className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Micro-Rituals</Label>
                  <p className="text-xs text-muted-foreground">30-second grounding steps</p>
                </div>
              </div>
              <Switch
                checked={rhythmSettings.enableMicroRituals}
                onCheckedChange={(checked) => { updateRhythmSettings({ enableMicroRituals: checked }); showMessage('settings_save'); }}
                data-testid="switch-micro-rituals"
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Focus className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Tiny Step Mode</Label>
                  <p className="text-xs text-muted-foreground">When even small feels big</p>
                </div>
              </div>
              <Switch
                checked={tinyStepModeActive}
                onCheckedChange={() => { toggleTinyStepMode(); showMessage('settings_save'); }}
                data-testid="switch-tiny-step"
              />
            </div>
          </CardContent>
        </Card>

        {/* Companion Presence (v55) */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-primary" />
              Companion Presence
            </CardTitle>
            <CardDescription>A gentle, consistent presence throughout the app.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Heart className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Enable Companion</Label>
                  <p className="text-xs text-muted-foreground">Gentle greetings and encouragements</p>
                </div>
              </div>
              <Switch
                checked={companionSettings.enableCompanionPresence}
                onCheckedChange={(checked) => { updateCompanionSettings({ enableCompanionPresence: checked }); showMessage('settings_save'); }}
                data-testid="switch-companion"
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Eye className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Visual Cues</Label>
                  <p className="text-xs text-muted-foreground">Subtle visual grounding</p>
                </div>
              </div>
              <Switch
                checked={companionSettings.showVisualCues}
                onCheckedChange={(checked) => { updateCompanionSettings({ showVisualCues: checked }); showMessage('settings_save'); }}
                data-testid="switch-visual-cues"
              />
            </div>
          </CardContent>
        </Card>

        {/* Internal Linking (v49/v54) */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Link2 className="w-5 h-5 text-primary" />
              Suggestions & Linking
            </CardTitle>
            <CardDescription>Optional hints and related content suggestions.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Lightbulb className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Flow Suggestions</Label>
                  <p className="text-xs text-muted-foreground">"You might want this next"</p>
                </div>
              </div>
              <Switch
                checked={enableFlowSuggestions}
                onCheckedChange={() => { toggleFlowSuggestions(); showMessage('settings_save'); }}
                data-testid="switch-flow-suggestions"
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Link2 className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Related Guides</Label>
                  <p className="text-xs text-muted-foreground">Show related content</p>
                </div>
              </div>
              <Switch
                checked={enableRelatedSuggestions}
                onCheckedChange={() => { toggleRelatedSuggestions(); showMessage('settings_save'); }}
                data-testid="switch-related"
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <BookOpen className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Contextual Hints</Label>
                  <p className="text-xs text-muted-foreground">"This might help right now"</p>
                </div>
              </div>
              <Switch
                checked={enableContextualHints}
                onCheckedChange={() => { toggleContextualHints(); showMessage('settings_save'); }}
                data-testid="switch-hints"
              />
            </div>
          </CardContent>
        </Card>

        {/* v56: Sensory Intelligence */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Eye className="w-5 h-5 text-primary" />
              Sensory Support
            </CardTitle>
            <CardDescription>Gentle adjustments for different sensory needs.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <VolumeX className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Low Sensory Mode</Label>
                  <p className="text-xs text-muted-foreground">Simplifies visuals and reduces stimulation</p>
                </div>
              </div>
              <Switch
                checked={sensorySettings.lowSensoryMode}
                onCheckedChange={(checked) => { updateSensorySettings({ lowSensoryMode: checked }); showMessage('settings_save'); }}
                data-testid="switch-low-sensory"
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Palette className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Soft Colour Mode</Label>
                  <p className="text-xs text-muted-foreground">Reduces colour intensity for overstimulation</p>
                </div>
              </div>
              <Switch
                checked={sensorySettings.softColourMode}
                onCheckedChange={(checked) => { updateSensorySettings({ softColourMode: checked }); showMessage('settings_save'); }}
                data-testid="switch-soft-colour"
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Volume2 className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Quiet UI</Label>
                  <p className="text-xs text-muted-foreground">Minimal interface for shutdown/freeze states</p>
                </div>
              </div>
              <Switch
                checked={sensorySettings.quietUI}
                onCheckedChange={(checked) => { updateSensorySettings({ quietUI: checked }); showMessage('settings_save'); }}
                data-testid="switch-quiet-ui"
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Glasses className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>High Clarity Mode</Label>
                  <p className="text-xs text-muted-foreground">Enhanced contrast for foggy or low-focus days</p>
                </div>
              </div>
              <Switch
                checked={sensorySettings.highClarityMode}
                onCheckedChange={(checked) => { updateSensorySettings({ highClarityMode: checked }); showMessage('settings_save'); }}
                data-testid="switch-high-clarity"
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <MessageCircle className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Fewer Words</Label>
                  <p className="text-xs text-muted-foreground">"I need fewer words right now"</p>
                </div>
              </div>
              <Switch
                checked={sensorySettings.fewerWordsMode}
                onCheckedChange={(checked) => { updateSensorySettings({ fewerWordsMode: checked }); showMessage('settings_save'); }}
                data-testid="switch-fewer-words"
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <BookOpen className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>More Guidance</Label>
                  <p className="text-xs text-muted-foreground">"I need more guidance right now"</p>
                </div>
              </div>
              <Switch
                checked={sensorySettings.moreGuidanceMode}
                onCheckedChange={(checked) => { updateSensorySettings({ moreGuidanceMode: checked }); showMessage('settings_save'); }}
                data-testid="switch-more-guidance"
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Focus className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Minimal Interface</Label>
                  <p className="text-xs text-muted-foreground">Extreme simplification for overwhelm</p>
                </div>
              </div>
              <Switch
                checked={sensorySettings.minimalInterfaceMode}
                onCheckedChange={(checked) => { updateSensorySettings({ minimalInterfaceMode: checked }); showMessage('settings_save'); }}
                data-testid="switch-minimal-interface"
              />
            </div>
          </CardContent>
        </Card>

        {/* v57: Long-Arc Growth */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Growth & Progression
            </CardTitle>
            <CardDescription>Optional long-term growth scaffolding without pressure.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Sparkles className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Growth Tracking</Label>
                  <p className="text-xs text-muted-foreground">Track themes you're growing into, what's becoming easier</p>
                </div>
              </div>
              <Switch
                checked={enableGrowthTracking}
                onCheckedChange={(checked) => { setEnableGrowthTracking(checked); showMessage('settings_save'); }}
                data-testid="switch-growth-tracking"
              />
            </div>
          </CardContent>
        </Card>

        {/* v58: Adaptive Guidance */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Compass className="w-5 h-5 text-primary" />
              Adaptive Guidance
            </CardTitle>
            <CardDescription>Guidance that matches your current capacity.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Timer className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>30 Seconds Mode</Label>
                  <p className="text-xs text-muted-foreground">"I only have 30 seconds"</p>
                </div>
              </div>
              <Switch
                checked={guidanceSettings.thirtySecondsMode}
                onCheckedChange={(checked) => { updateGuidanceSettings({ thirtySecondsMode: checked }); showMessage('settings_save'); }}
                data-testid="switch-thirty-seconds"
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <ListChecks className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>One Step Mode</Label>
                  <p className="text-xs text-muted-foreground">"I can do one step"</p>
                </div>
              </div>
              <Switch
                checked={guidanceSettings.oneStepMode}
                onCheckedChange={(checked) => { updateGuidanceSettings({ oneStepMode: checked }); showMessage('settings_save'); }}
                data-testid="switch-one-step"
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Zap className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Simplest Version</Label>
                  <p className="text-xs text-muted-foreground">"Give me the simplest version"</p>
                </div>
              </div>
              <Switch
                checked={guidanceSettings.simplestVersionMode}
                onCheckedChange={(checked) => { updateGuidanceSettings({ simplestVersionMode: checked }); showMessage('settings_save'); }}
                data-testid="switch-simplest"
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <BookOpen className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Full Version</Label>
                  <p className="text-xs text-muted-foreground">"Give me the full version"</p>
                </div>
              </div>
              <Switch
                checked={guidanceSettings.fullVersionMode}
                onCheckedChange={(checked) => { updateGuidanceSettings({ fullVersionMode: checked }); showMessage('settings_save'); }}
                data-testid="switch-full-version"
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <HeartHandshake className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Softer Approach</Label>
                  <p className="text-xs text-muted-foreground">"I need a softer approach"</p>
                </div>
              </div>
              <Switch
                checked={guidanceSettings.softerApproachMode}
                onCheckedChange={(checked) => { updateGuidanceSettings({ softerApproachMode: checked }); showMessage('settings_save'); }}
                data-testid="switch-softer-approach"
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <ListChecks className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>More Structure</Label>
                  <p className="text-xs text-muted-foreground">"I need more structure today"</p>
                </div>
              </div>
              <Switch
                checked={guidanceSettings.moreStructureMode}
                onCheckedChange={(checked) => { updateGuidanceSettings({ moreStructureMode: checked }); showMessage('settings_save'); }}
                data-testid="switch-more-structure"
              />
            </div>
          </CardContent>
        </Card>

        {/* v59: Internal Wisdom */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="w-5 h-5 text-primary" />
              Internal Wisdom
            </CardTitle>
            <CardDescription>Insights from your patterns and history.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Lightbulb className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Wisdom Insights</Label>
                  <p className="text-xs text-muted-foreground">Insights from past entries, returning themes, things that help</p>
                </div>
              </div>
              <Switch
                checked={enableWisdomInsights}
                onCheckedChange={(checked) => { setEnableWisdomInsights(checked); showMessage('settings_save'); }}
                data-testid="switch-wisdom-insights"
              />
            </div>
          </CardContent>
        </Card>

        {/* v60: App Resilience */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wrench className="w-5 h-5 text-primary" />
              App Health & Resilience
            </CardTitle>
            <CardDescription>System maintenance and data safety.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Activity className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>System Status</Label>
                  <p className="text-xs text-muted-foreground">
                    {resilienceHealth.dataIntegrity === 'healthy' ? 'Everything is working well' : 
                     resilienceHealth.dataIntegrity === 'warning' ? 'Some items need attention' : 
                     'Please run a health check'}
                  </p>
                </div>
              </div>
              <div className={`system-health-indicator ${resilienceHealth.dataIntegrity}`}>
                <span className="system-health-dot" />
                {resilienceHealth.dataIntegrity}
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Wrench className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Auto-Repair</Label>
                  <p className="text-xs text-muted-foreground">Automatically fix minor issues</p>
                </div>
              </div>
              <Switch
                checked={autoRepairEnabled}
                onCheckedChange={(checked) => { setAutoRepairEnabled(checked); showMessage('settings_save'); }}
                data-testid="switch-auto-repair"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              <Button 
                variant="outline" 
                onClick={() => { performHealthCheck(); showMessage('settings_save'); }}
                className="gap-2"
                data-testid="button-health-check"
              >
                <Activity className="w-4 h-4" />
                Run Health Check
              </Button>
              <Button 
                variant="outline" 
                onClick={() => {
                  const backup = createBackup();
                  const blob = new Blob([backup], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `life-lab-backup-${new Date().toISOString().slice(0, 10)}.json`;
                  document.body.appendChild(a);
                  a.click();
                  document.body.removeChild(a);
                  URL.revokeObjectURL(url);
                  showMessage('settings_save');
                }}
                className="gap-2"
                data-testid="button-create-backup"
              >
                <Save className="w-4 h-4" />
                Create Backup
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* v66: Identity & Self-Understanding */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5 text-primary" />
              Identity & Self-Understanding
            </CardTitle>
            <CardDescription>Gentle tools for understanding parts of yourself.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Sparkles className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Identity Tools</Label>
                  <p className="text-xs text-muted-foreground">Parts of me, roles I move through, inner landscape</p>
                </div>
              </div>
              <Switch
                checked={enableIdentityTools}
                onCheckedChange={(checked) => { setEnableIdentityTools(checked); showMessage('settings_save'); }}
                data-testid="switch-identity-tools"
              />
            </div>
          </CardContent>
        </Card>

        {/* v67: Transitions & Life Shifts */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Repeat className="w-5 h-5 text-primary" />
              Transitions & Shifts
            </CardTitle>
            <CardDescription>Support through transitions, small or significant.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Clock className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Before/After Grounding</Label>
                  <p className="text-xs text-muted-foreground">Grounding before and decompression after transitions</p>
                </div>
              </div>
              <Switch
                checked={transitionSettings.enableBeforeGrounding}
                onCheckedChange={(checked) => { updateTransitionSettings({ enableBeforeGrounding: checked }); showMessage('settings_save'); }}
                data-testid="switch-before-grounding"
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Compass className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Between Things Mode</Label>
                  <p className="text-xs text-muted-foreground">"I'm between things" support</p>
                </div>
              </div>
              <Switch
                checked={transitionSettings.enableBetweenMode}
                onCheckedChange={(checked) => { updateTransitionSettings({ enableBetweenMode: checked }); showMessage('settings_save'); }}
                data-testid="switch-between-mode"
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <RefreshCw className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Shifting Roles Support</Label>
                  <p className="text-xs text-muted-foreground">"I'm shifting roles right now" prompts</p>
                </div>
              </div>
              <Switch
                checked={transitionSettings.enableShiftingSupport}
                onCheckedChange={(checked) => { updateTransitionSettings({ enableShiftingSupport: checked }); showMessage('settings_save'); }}
                data-testid="switch-shifting-support"
              />
            </div>
          </CardContent>
        </Card>

        {/* v68: Renewal & Recovery */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <RefreshCw className="w-5 h-5 text-primary" />
              Renewal & Recovery
            </CardTitle>
            <CardDescription>Gentle support for coming back after difficult times.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Heart className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Gentle Return</Label>
                  <p className="text-xs text-muted-foreground">"Coming back gently" mode</p>
                </div>
              </div>
              <Switch
                checked={renewalSettings.enableGentleReturn}
                onCheckedChange={(checked) => { updateRenewalSettings({ enableGentleReturn: checked }); showMessage('settings_save'); }}
                data-testid="switch-gentle-return"
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Sparkles className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Re-Emergence Support</Label>
                  <p className="text-xs text-muted-foreground">"I'm re-emerging" prompts and reflections</p>
                </div>
              </div>
              <Switch
                checked={renewalSettings.enableReEmergence}
                onCheckedChange={(checked) => { updateRenewalSettings({ enableReEmergence: checked }); showMessage('settings_save'); }}
                data-testid="switch-re-emergence"
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <TrendingUp className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Capacity Rebuilding</Label>
                  <p className="text-xs text-muted-foreground">"I'm rebuilding capacity" reflections</p>
                </div>
              </div>
              <Switch
                checked={renewalSettings.enableCapacityRebuilding}
                onCheckedChange={(checked) => { updateRenewalSettings({ enableCapacityRebuilding: checked }); showMessage('settings_save'); }}
                data-testid="switch-capacity-rebuilding"
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Flower className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Soft Start</Label>
                  <p className="text-xs text-muted-foreground">"Returning after a break" support</p>
                </div>
              </div>
              <Switch
                checked={renewalSettings.enableSoftStart}
                onCheckedChange={(checked) => { updateRenewalSettings({ enableSoftStart: checked }); showMessage('settings_save'); }}
                data-testid="switch-soft-start"
              />
            </div>
          </CardContent>
        </Card>

        {/* v69: Deep Integration */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Anchor className="w-5 h-5 text-primary" />
              Deep Integration
            </CardTitle>
            <CardDescription>Connect patterns across time, roles, and states.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Link2 className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Integration Tools</Label>
                  <p className="text-xs text-muted-foreground">Patterns, anchors, through-lines, recurring themes</p>
                </div>
              </div>
              <Switch
                checked={enableIntegration}
                onCheckedChange={(checked) => { setEnableIntegration(checked); showMessage('settings_save'); }}
                data-testid="switch-integration"
              />
            </div>
          </CardContent>
        </Card>

        {/* v70: Deep Companion Continuity */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Infinity className="w-5 h-5 text-primary" />
              Companion Continuity
            </CardTitle>
            <CardDescription>A steady, warm presence across your journey.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <HeartHandshake className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Deep Continuity</Label>
                  <p className="text-xs text-muted-foreground">Long-arc warmth, seasonal awareness, emotional continuity</p>
                </div>
              </div>
              <Switch
                checked={enableDeepContinuity}
                onCheckedChange={(checked) => { setEnableDeepContinuity(checked); showMessage('settings_save'); }}
                data-testid="switch-deep-continuity"
              />
            </div>
          </CardContent>
        </Card>

        {/* v71: Meaning, Values & Inner Orientation */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5 text-primary" />
              Meaning & Values
            </CardTitle>
            <CardDescription>Gentle tools for exploring what matters to you.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Heart className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Meaning Tools</Label>
                  <p className="text-xs text-muted-foreground">What matters, values, orientation, what to protect/honour</p>
                </div>
              </div>
              <Switch
                checked={enableMeaningTools}
                onCheckedChange={(checked) => { setEnableMeaningTools(checked); showMessage('settings_save'); }}
                data-testid="switch-meaning-tools"
              />
            </div>
          </CardContent>
        </Card>

        {/* v72: Expansion, Possibility & Creative Horizons */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wand2 className="w-5 h-5 text-primary" />
              Possibility & Creative Horizons
            </CardTitle>
            <CardDescription>Playful exploration without pressure.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Sparkles className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Possibility Tools</Label>
                  <p className="text-xs text-muted-foreground">Creative sparks, ideas to explore, tiny experiments</p>
                </div>
              </div>
              <Switch
                checked={enablePossibilityTools}
                onCheckedChange={(checked) => { setEnablePossibilityTools(checked); showMessage('settings_save'); }}
                data-testid="switch-possibility-tools"
              />
            </div>
          </CardContent>
        </Card>

        {/* v73: Deep Grounding, Safety & Inner Stability */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wind className="w-5 h-5 text-primary" />
              Deep Grounding & Safety
            </CardTitle>
            <CardDescription>Tools for feeling anchored and stable.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Anchor className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Deep Grounding</Label>
                  <p className="text-xs text-muted-foreground">Grounding sequences, safety anchors, micro-steps</p>
                </div>
              </div>
              <Switch
                checked={enableDeepGrounding}
                onCheckedChange={(checked) => { setEnableDeepGrounding(checked); showMessage('settings_save'); }}
                data-testid="switch-deep-grounding"
              />
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Clock className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Slow Me Down Mode</Label>
                  <p className="text-xs text-muted-foreground">"Slow me down gently" pacing support</p>
                </div>
              </div>
              <Switch
                checked={enableSlowDownMode}
                onCheckedChange={(checked) => { setEnableSlowDownMode(checked); showMessage('settings_save'); }}
                data-testid="switch-slow-down-mode"
              />
            </div>
          </CardContent>
        </Card>

        {/* v74: Life-Arc Continuity & Long-Term Integration */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <History className="w-5 h-5 text-primary" />
              Life-Arc Continuity
            </CardTitle>
            <CardDescription>Gentle reflection across months, years, and seasons.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <TrendingUp className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Life-Arc Tools</Label>
                  <p className="text-xs text-muted-foreground">How you've shifted, what stayed true, evolving story</p>
                </div>
              </div>
              <Switch
                checked={enableLifeArcTools}
                onCheckedChange={(checked) => { setEnableLifeArcTools(checked); showMessage('settings_save'); }}
                data-testid="switch-life-arc-tools"
              />
            </div>
          </CardContent>
        </Card>

        {/* v75: Deep Companion Wisdom */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <GraduationCap className="w-5 h-5 text-primary" />
              Companion Wisdom
            </CardTitle>
            <CardDescription>A quiet, wise, emotionally coherent presence.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Lightbulb className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Deep Wisdom</Label>
                  <p className="text-xs text-muted-foreground">Subtle wisdom woven through your experience</p>
                </div>
              </div>
              <Switch
                checked={enableDeepWisdom}
                onCheckedChange={(checked) => { setEnableDeepWisdom(checked); showMessage('settings_save'); }}
                data-testid="switch-deep-wisdom"
              />
            </div>
          </CardContent>
        </Card>

        {/* v76: Existential Grounding & Deep Orientation */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Circle className="w-5 h-5 text-primary" />
              Existential Grounding
            </CardTitle>
            <CardDescription>Gentle orientation tools for where you are in life.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Compass className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Existential Tools</Label>
                  <p className="text-xs text-muted-foreground">Where I am, what feels real, my centre, what I return to</p>
                </div>
              </div>
              <Switch
                checked={enableExistentialGrounding}
                onCheckedChange={(checked) => { setEnableExistentialGrounding(checked); showMessage('settings_save'); }}
                data-testid="switch-existential-grounding"
              />
            </div>
          </CardContent>
        </Card>

        {/* v77: Expansion, Growth Edges & Gentle Stretching */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Expand className="w-5 h-5 text-primary" />
              Growth Edges
            </CardTitle>
            <CardDescription>Gentle, pressure-free expansion tools.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <TrendingUp className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Growth Edge Tools</Label>
                  <p className="text-xs text-muted-foreground">Slowly expanding, just-beyond-possible, tiny stretches</p>
                </div>
              </div>
              <Switch
                checked={enableGrowthEdges}
                onCheckedChange={(checked) => { setEnableGrowthEdges(checked); showMessage('settings_save'); }}
                data-testid="switch-growth-edges"
              />
            </div>
          </CardContent>
        </Card>

        {/* v78: Restoration, Rest & Inner Replenishment */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BedDouble className="w-5 h-5 text-primary" />
              Restoration & Rest
            </CardTitle>
            <CardDescription>Deep rest and replenishment support.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Heart className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Restoration Tools</Label>
                  <p className="text-xs text-muted-foreground">Rest mode, soften everything, micro-rituals, what replenishes</p>
                </div>
              </div>
              <Switch
                checked={enableRestoration}
                onCheckedChange={(checked) => { setEnableRestoration(checked); showMessage('settings_save'); }}
                data-testid="switch-restoration"
              />
            </div>
          </CardContent>
        </Card>

        {/* v79: Deep Inner Space, Silence & Spaciousness */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CloudFog className="w-5 h-5 text-primary" />
              Inner Spaciousness
            </CardTitle>
            <CardDescription>Silence, space, and wordless presence.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Wind className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Spaciousness Tools</Label>
                  <p className="text-xs text-muted-foreground">Quiet space, wordless grounding, no words mode</p>
                </div>
              </div>
              <Switch
                checked={enableSpaciousness}
                onCheckedChange={(checked) => { setEnableSpaciousness(checked); showMessage('settings_save'); }}
                data-testid="switch-spaciousness"
              />
            </div>
          </CardContent>
        </Card>

        {/* v80: Deep Companion Stillness & Presence */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Pause className="w-5 h-5 text-primary" />
              Companion Stillness
            </CardTitle>
            <CardDescription>A gentle, steady, non-intrusive presence in stillness.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <HeartHandshake className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Deep Stillness</Label>
                  <p className="text-xs text-muted-foreground">Quiet presence, grounded silence, attuned pacing</p>
                </div>
              </div>
              <Switch
                checked={enableDeepStillness}
                onCheckedChange={(checked) => { setEnableDeepStillness(checked); showMessage('settings_save'); }}
                data-testid="switch-deep-stillness"
              />
            </div>
          </CardContent>
        </Card>

        {/* v81: Whole-Self Integration */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-primary" />
              Whole-Self Integration
            </CardTitle>
            <CardDescription>Tools to see yourself as a coherent whole.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Circle className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Whole-Self Tools</Label>
                  <p className="text-xs text-muted-foreground">How parts relate, what unifies, coherence map</p>
                </div>
              </div>
              <Switch
                checked={enableWholeSelf}
                onCheckedChange={(checked) => { setEnableWholeSelf(checked); showMessage('settings_save'); }}
                data-testid="switch-whole-self"
              />
            </div>
          </CardContent>
        </Card>

        {/* v82: Emotional Elegance */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Feather className="w-5 h-5 text-primary" />
              Emotional Elegance
            </CardTitle>
            <CardDescription>Refined emotional tone and graceful movement.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Sparkle className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Emotional Elegance</Label>
                  <p className="text-xs text-muted-foreground">Smoother transitions, nuanced messages, graceful pacing</p>
                </div>
              </div>
              <Switch
                checked={enableEmotionalElegance}
                onCheckedChange={(checked) => { setEnableEmotionalElegance(checked); showMessage('settings_save'); }}
                data-testid="switch-emotional-elegance"
              />
            </div>
          </CardContent>
        </Card>

        {/* v83: Inner Harmony */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Scale className="w-5 h-5 text-primary" />
              Inner Harmony
            </CardTitle>
            <CardDescription>Gentle internal alignment and balance.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Heart className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Inner Harmony Tools</Label>
                  <p className="text-xs text-muted-foreground">What feels aligned, balance points, harmony check-ins</p>
                </div>
              </div>
              <Switch
                checked={enableInnerHarmony}
                onCheckedChange={(checked) => { setEnableInnerHarmony(checked); showMessage('settings_save'); }}
                data-testid="switch-inner-harmony"
              />
            </div>
          </CardContent>
        </Card>

        {/* v84: Flow Continuity */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <GitMerge className="w-5 h-5 text-primary" />
              Flow Continuity
            </CardTitle>
            <CardDescription>Seamless transitions and adaptive hints.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <ArrowRight className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Flow Intelligence</Label>
                  <p className="text-xs text-muted-foreground">Next-step hints, cross-module transitions, emotional pacing</p>
                </div>
              </div>
              <Switch
                checked={enableFlowContinuity}
                onCheckedChange={(checked) => { setEnableFlowContinuity(checked); showMessage('settings_save'); }}
                data-testid="switch-flow-continuity"
              />
            </div>
          </CardContent>
        </Card>

        {/* v85: Companion Coherence */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Fingerprint className="w-5 h-5 text-primary" />
              Companion Coherence
            </CardTitle>
            <CardDescription>Unified emotional presence across all modes.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <HeartHandshake className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Companion Coherence</Label>
                  <p className="text-xs text-muted-foreground">Unified tone, consistent warmth, grounded presence</p>
                </div>
              </div>
              <Switch
                checked={enableCompanionCoherence}
                onCheckedChange={(checked) => { setEnableCompanionCoherence(checked); showMessage('settings_save'); }}
                data-testid="switch-companion-coherence"
              />
            </div>
          </CardContent>
        </Card>

        {/* v86: Micro-Refinement */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkle className="w-5 h-5 text-primary" />
              Micro-Refinement
            </CardTitle>
            <CardDescription>Subtle polish and sensory-safe refinements.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Sliders className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Micro-Refinement</Label>
                  <p className="text-xs text-muted-foreground">Pacing adjustments, clarity, sensory-safe mode</p>
                </div>
              </div>
              <Switch
                checked={enableMicroRefinement}
                onCheckedChange={(checked) => { setEnableMicroRefinement(checked); showMessage('settings_save'); }}
                data-testid="switch-micro-refinement"
              />
            </div>
          </CardContent>
        </Card>

        {/* v87: Narrative Cohesion */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ScrollText className="w-5 h-5 text-primary" />
              Narrative Cohesion
            </CardTitle>
            <CardDescription>Long-arc story threads and evolving themes.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <BookOpen className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Narrative Tools</Label>
                  <p className="text-xs text-muted-foreground">Unfolding story, theme evolution, long-arc threads</p>
                </div>
              </div>
              <Switch
                checked={enableNarrativeCohesion}
                onCheckedChange={(checked) => { setEnableNarrativeCohesion(checked); showMessage('settings_save'); }}
                data-testid="switch-narrative-cohesion"
              />
            </div>
          </CardContent>
        </Card>

        {/* v88: Adaptive Intelligence */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Cpu className="w-5 h-5 text-primary" />
              Adaptive Intelligence
            </CardTitle>
            <CardDescription>Gentle, capacity-based adaptive behaviour.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Brain className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Adaptive Intelligence</Label>
                  <p className="text-xs text-muted-foreground">Capacity suggestions, state-aware pacing, soft transitions</p>
                </div>
              </div>
              <Switch
                checked={enableAdaptiveIntelligence}
                onCheckedChange={(checked) => { setEnableAdaptiveIntelligence(checked); showMessage('settings_save'); }}
                data-testid="switch-adaptive-intelligence"
              />
            </div>
          </CardContent>
        </Card>

        {/* v89: Emotional Resonance */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Waves className="w-5 h-5 text-primary" />
              Emotional Resonance
            </CardTitle>
            <CardDescription>Deeper emotional presence and rich textures.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Heart className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Emotional Resonance</Label>
                  <p className="text-xs text-muted-foreground">Rich textures, grounded lines, attuned transitions</p>
                </div>
              </div>
              <Switch
                checked={enableEmotionalResonance}
                onCheckedChange={(checked) => { setEnableEmotionalResonance(checked); showMessage('settings_save'); }}
                data-testid="switch-emotional-resonance"
              />
            </div>
          </CardContent>
        </Card>

        {/* v90: Long-Arc Stability */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="w-5 h-5 text-primary" />
              Long-Arc Stability
            </CardTitle>
            <CardDescription>Improved resilience and future-proofing.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Shield className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Long-Arc Stability</Label>
                  <p className="text-xs text-muted-foreground">Improved fallbacks, smooth migrations, refined error handling</p>
                </div>
              </div>
              <Switch
                checked={enableLongArcStability}
                onCheckedChange={(checked) => { setEnableLongArcStability(checked); showMessage('settings_save'); }}
                data-testid="switch-long-arc-stability"
              />
            </div>
          </CardContent>
        </Card>

        {/* v91: Decade-Scale Reflection */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-primary" />
              Decade-Scale Reflection
            </CardTitle>
            <CardDescription>Long-arc reflections across years of life.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <History className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Decade-Scale Tools</Label>
                  <p className="text-xs text-muted-foreground">How you've changed, what stayed true, long-term strengths</p>
                </div>
              </div>
              <Switch
                checked={enableDecadeScale}
                onCheckedChange={(checked) => { setEnableDecadeScale(checked); showMessage('settings_save'); }}
                data-testid="switch-decade-scale"
              />
            </div>
          </CardContent>
        </Card>

        {/* v92: Evolving Identity */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Leaf className="w-5 h-5 text-primary" />
              Evolving Identity
            </CardTitle>
            <CardDescription>Life-phase support and identity evolution.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <TrendingUp className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Evolving Identity Tools</Label>
                  <p className="text-xs text-muted-foreground">How you're evolving, what this phase means, growing into</p>
                </div>
              </div>
              <Switch
                checked={enableEvolvingIdentity}
                onCheckedChange={(checked) => { setEnableEvolvingIdentity(checked); showMessage('settings_save'); }}
                data-testid="switch-evolving-identity"
              />
            </div>
          </CardContent>
        </Card>

        {/* v93: Enhanced Deep Stillness */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Volume className="w-5 h-5 text-primary" />
              Enhanced Stillness
            </CardTitle>
            <CardDescription>Deeper quiet-presence and wordless support.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <VolumeX className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Enhanced Stillness</Label>
                  <p className="text-xs text-muted-foreground">Profound quiet, grounded stillness, wordless support</p>
                </div>
              </div>
              <Switch
                checked={enableDeepStillnessV93}
                onCheckedChange={(checked) => { setEnableDeepStillnessV93(checked); showMessage('settings_save'); }}
                data-testid="switch-deep-stillness-v93"
              />
            </div>
          </CardContent>
        </Card>

        {/* v94: Companion Maturity */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="w-5 h-5 text-primary" />
              Companion Maturity
            </CardTitle>
            <CardDescription>Emotional maturity and subtle wisdom.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <GraduationCap className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Companion Maturity</Label>
                  <p className="text-xs text-muted-foreground">Subtle wisdom, steady tone, emotionally coherent</p>
                </div>
              </div>
              <Switch
                checked={enableCompanionMaturity}
                onCheckedChange={(checked) => { setEnableCompanionMaturity(checked); showMessage('settings_save'); }}
                data-testid="switch-companion-maturity"
              />
            </div>
          </CardContent>
        </Card>

        {/* v95: Life-Arc Integration */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ArrowUpRight className="w-5 h-5 text-primary" />
              Life-Arc Integration
            </CardTitle>
            <CardDescription>Long-arc through-lines and pattern connections.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Infinity className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Life-Arc Integration</Label>
                  <p className="text-xs text-muted-foreground">Through-lines, what you carry forward, pattern connections</p>
                </div>
              </div>
              <Switch
                checked={enableLifeArcIntegration}
                onCheckedChange={(checked) => { setEnableLifeArcIntegration(checked); showMessage('settings_save'); }}
                data-testid="switch-life-arc-integration"
              />
            </div>
          </CardContent>
        </Card>

        {/* v96: Tone Mastery */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings2 className="w-5 h-5 text-primary" />
              Tone Mastery
            </CardTitle>
            <CardDescription>Perfected pacing, tone, and transitions.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Sliders className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Tone Mastery</Label>
                  <p className="text-xs text-muted-foreground">Perfect pacing, perfect tone, perfect transitions</p>
                </div>
              </div>
              <Switch
                checked={enableToneMastery}
                onCheckedChange={(checked) => { setEnableToneMastery(checked); showMessage('settings_save'); }}
                data-testid="switch-tone-mastery"
              />
            </div>
          </CardContent>
        </Card>

        {/* v97: Architectural Stability */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-primary" />
              Architectural Stability
            </CardTitle>
            <CardDescription>Long-term stability and future-proofed structure.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Shield className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Architectural Stability</Label>
                  <p className="text-xs text-muted-foreground">Long-term stability, refined fallbacks, future-proofed</p>
                </div>
              </div>
              <Switch
                checked={enableArchitecturalStability}
                onCheckedChange={(checked) => { setEnableArchitecturalStability(checked); showMessage('settings_save'); }}
                data-testid="switch-architectural-stability"
              />
            </div>
          </CardContent>
        </Card>

        {/* v98: Companion Identity Completion */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserCircle className="w-5 h-5 text-primary" />
              Companion Identity
            </CardTitle>
            <CardDescription>Unified, coherent companion presence.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <User className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Identity Completion</Label>
                  <p className="text-xs text-muted-foreground">Unified presence, coherent voice, wise grounded tone</p>
                </div>
              </div>
              <Switch
                checked={enableCompanionIdentityCompletion}
                onCheckedChange={(checked) => { setEnableCompanionIdentityCompletion(checked); showMessage('settings_save'); }}
                data-testid="switch-companion-identity-completion"
              />
            </div>
          </CardContent>
        </Card>

        {/* v99: Final Integration */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Grid3X3 className="w-5 h-5 text-primary" />
              Final Integration
            </CardTitle>
            <CardDescription>Whole-system coherence and seamless flow.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Layers className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Final Integration</Label>
                  <p className="text-xs text-muted-foreground">Emotional, narrative, sensory unity, seamless flow</p>
                </div>
              </div>
              <Switch
                checked={enableFinalIntegration}
                onCheckedChange={(checked) => { setEnableFinalIntegration(checked); showMessage('settings_save'); }}
                data-testid="switch-final-integration"
              />
            </div>
          </CardContent>
        </Card>

        {/* v100: Ecosystem Maturity */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="w-5 h-5 text-primary" />
              Ecosystem Maturity
            </CardTitle>
            <CardDescription>The fully realised companion ecosystem.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Star className="w-4 h-4 text-muted-foreground" />
                <div>
                  <Label>Ecosystem Maturity</Label>
                  <p className="text-xs text-muted-foreground">Stable, wise, coherent, emotionally mature, ND-aligned, private, offline, timeless</p>
                </div>
              </div>
              <Switch
                checked={enableEcosystemMaturity}
                onCheckedChange={(checked) => { setEnableEcosystemMaturity(checked); showMessage('settings_save'); }}
                data-testid="switch-ecosystem-maturity"
              />
            </div>
            {isFullyMature() && (
              <div className="p-3 bg-muted/20 rounded-md text-center text-sm text-muted-foreground">
                Your companion has reached its intended form.
              </div>
            )}
          </CardContent>
        </Card>

        {/* Subscription */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <CardTitle className="flex items-center gap-2">
                  <Crown className="w-5 h-5 text-primary" />
                  Subscription
                </CardTitle>
                <CardDescription>Your plan and what's available to you.</CardDescription>
              </div>
              <TierBadge tier={currentTier} />
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium">{tierInfo.name} Plan</h4>
                <p className="text-xs text-muted-foreground">{tierInfo.description}</p>
              </div>
              <Link href="/subscription">
                <Button variant="outline" className="gap-2" data-testid="button-manage-subscription">
                  Manage
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Security */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              Security
            </CardTitle>
            <CardDescription>Keep your space private.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Lock className="w-5 h-5 text-muted-foreground" />
                <div>
                  <h4 className="font-medium">Password Lock</h4>
                  <p className="text-xs text-muted-foreground">Require password to access app</p>
                </div>
              </div>
              <Switch 
                checked={passwordEnabled}
                onCheckedChange={(checked) => {
                  if (checked) {
                    setShowPasswordForm(true);
                  } else {
                    handleDisablePassword();
                  }
                }}
                data-testid="switch-password"
              />
            </div>

            {showPasswordForm && !passwordEnabled && (
              <div className="space-y-3 p-4 bg-secondary/50 rounded-lg">
                <div className="space-y-2">
                  <Label htmlFor="password">New Password</Label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password (min 4 characters)"
                    className="h-12"
                    data-testid="input-password"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirm-password">Confirm Password</Label>
                  <Input
                    id="confirm-password"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm password"
                    className="h-12"
                    data-testid="input-confirm-password"
                  />
                </div>
                {passwordError && (
                  <p className="text-sm text-destructive">{passwordError}</p>
                )}
                <div className="flex gap-2">
                  <Button onClick={handleSetPassword} className="flex-1" data-testid="button-set-password">
                    Set Password
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setShowPasswordForm(false);
                      setPassword("");
                      setConfirmPassword("");
                      setPasswordError("");
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            )}

            {passwordEnabled && (
              <div className="p-3 bg-green-50 dark:bg-green-950/30 rounded-lg flex items-center gap-2">
                <Lock className="w-4 h-4 text-green-600 dark:text-green-400" />
                <p className="text-sm text-green-700 dark:text-green-300">Password protection is enabled</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Practitioner Mode */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" />
              Practitioner Mode
            </CardTitle>
            <CardDescription>
              Tools for coaches and helpers who support others.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {canAccess('practitioner_mode') ? (
              <>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Heart className="w-5 h-5 text-muted-foreground" />
                    <div>
                      <h4 className="font-medium">Enable Practitioner Tools</h4>
                      <p className="text-xs text-muted-foreground">View profiles, sessions, and share summaries</p>
                    </div>
                  </div>
                  <Switch 
                    checked={isPractitionerMode}
                    onCheckedChange={setIsPractitionerMode}
                    data-testid="switch-practitioner-mode"
                  />
                </div>

                {isPractitionerMode && (
                  <div className="p-3 bg-blue-50 dark:bg-blue-950/30 rounded-lg">
                    <p className="text-sm text-blue-700 dark:text-blue-300">
                      Shared view tools are now available. You can create profiles, 
                      view sessions, and share summaries with people you're supporting.
                    </p>
                  </div>
                )}
              </>
            ) : (
              <div className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                <div className="flex items-center gap-3">
                  <Heart className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <h4 className="font-medium">Enable Practitioner Tools</h4>
                    <p className="text-xs text-muted-foreground">
                      Available with <TierBadge tier="practitioner" size="sm" />
                    </p>
                  </div>
                </div>
                <Link href="/subscription">
                  <Button variant="outline" size="sm" className="gap-2" data-testid="button-upgrade-practitioner">
                    Upgrade
                    <ArrowRight className="w-3 h-3" />
                  </Button>
                </Link>
              </div>
            )}

            <div className="p-3 bg-amber-50 dark:bg-amber-950/30 rounded-lg border border-amber-200 dark:border-amber-800">
              <p className="text-xs text-amber-700 dark:text-amber-300">
                <strong>Note:</strong> This tool is designed for self-coaching and collaborative support. 
                It is not a diagnostic or treatment system. All data remains local and private.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Data Management */}
        <Card>
          <CardHeader>
            <CardTitle>Data Management</CardTitle>
            <CardDescription>
              All data is stored locally in your browser. Export it regularly for backup.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="font-medium">Export Data</h4>
                <p className="text-xs text-muted-foreground">Download all your entries, guides, and more.</p>
              </div>
              <Button onClick={exportData} variant="outline" className="gap-2 h-12 sm:h-9" data-testid="button-export">
                <Download className="w-4 h-4" /> Export JSON
              </Button>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-border pt-4">
              <div>
                <h4 className="font-medium">Import Data</h4>
                <p className="text-xs text-muted-foreground">Restore from a previous export file.</p>
              </div>
              <div>
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  accept=".json" 
                  onChange={handleImport} 
                  className="hidden" 
                />
                <Button 
                  onClick={() => fileInputRef.current?.click()} 
                  variant="outline" 
                  className="gap-2 h-12 sm:h-9 w-full sm:w-auto"
                  data-testid="button-import"
                >
                  <Upload className="w-4 h-4" /> Import JSON
                </Button>
              </div>
            </div>
            
            <div className="border-t border-border pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="font-medium text-destructive">Danger Zone</h4>
                <p className="text-xs text-muted-foreground">This action cannot be undone.</p>
              </div>
              <Button onClick={resetAllData} variant="destructive" className="gap-2 h-12 sm:h-9" data-testid="button-reset">
                <AlertTriangle className="w-4 h-4" /> Reset Everything
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* App Info */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Info className="w-4 h-4" />
              About
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Link href="/about">
              <Button variant="ghost" className="w-full justify-between" data-testid="link-about">
                <span className="flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  About This App
                </span>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="/privacy-notice">
              <Button variant="ghost" className="w-full justify-between" data-testid="link-privacy">
                <span className="flex items-center gap-2">
                  <Shield className="w-4 h-4" />
                  Privacy Notice
                </span>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </Link>
            <div className="pt-2 border-t border-border">
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <span>Your data is stored locally only</span>
                <span className="font-mono" data-testid="text-version">
                  v{APP_CONFIG.version}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
