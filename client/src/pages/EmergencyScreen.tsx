import { useState, useEffect } from "react";
import { useEmergencyProfile, useContexts, useRoutines } from "@/hooks/use-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useLocation } from "wouter";
import { 
  Heart,
  Phone,
  MessageSquare,
  Wind,
  Eye,
  HandMetal,
  Ear,
  Sparkles,
  X,
  ChevronRight,
  ChevronLeft,
  Home,
  AlertCircle,
  User,
  Clock,
  CheckCircle
} from "lucide-react";

export default function EmergencyScreen() {
  const [, setLocation] = useLocation();
  const { 
    profile, 
    startEmergencySession, 
    endSession, 
    logAction 
  } = useEmergencyProfile();
  const { activeContext } = useContexts();
  const { routines } = useRoutines();

  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState<'grounding' | 'breathing' | 'cards' | 'contact' | 'aftercare'>('grounding');
  const [groundingIndex, setGroundingIndex] = useState(0);
  const [breathPhase, setBreathPhase] = useState<'inhale' | 'hold' | 'exhale'>('inhale');
  const [breathCount, setBreathCount] = useState(0);
  const [showCards, setShowCards] = useState<'cantSpeak' | 'whatHelps' | null>(null);
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    const sessionId = startEmergencySession(activeContext?.id);
    setCurrentSessionId(sessionId);
  }, []);

  useEffect(() => {
    if (currentStep === 'breathing' && breathCount < 3) {
      const durations = { inhale: 4000, hold: 7000, exhale: 8000 };
      const timer = setTimeout(() => {
        if (breathPhase === 'inhale') setBreathPhase('hold');
        else if (breathPhase === 'hold') setBreathPhase('exhale');
        else {
          setBreathPhase('inhale');
          setBreathCount(prev => prev + 1);
        }
      }, durations[breathPhase]);
      return () => clearTimeout(timer);
    }
  }, [currentStep, breathPhase, breathCount]);

  const handleAction = (action: string) => {
    if (currentSessionId) {
      logAction(currentSessionId, action);
    }
  };

  const handleExit = (reason: 'feeling-better' | 'got-help' | 'crisis-passed' | 'other') => {
    if (currentSessionId) {
      endSession(currentSessionId, reason);
    }
    setLocation('/');
  };

  const nextGrounding = () => {
    if (groundingIndex < profile.groundingPrompts.length - 1) {
      setGroundingIndex(prev => prev + 1);
    }
  };

  const prevGrounding = () => {
    if (groundingIndex > 0) {
      setGroundingIndex(prev => prev - 1);
    }
  };

  const shutdownRoutine = profile.settings.shutdownSafeRoutineId
    ? routines.find(r => r.id === profile.settings.shutdownSafeRoutineId)
    : null;

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 p-4" data-testid="emergency-screen">
      <div className="max-w-lg mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Badge variant="outline" className="border-slate-600 text-slate-300">
            <Heart className="h-3 w-3 mr-1 text-red-400" />
            Emergency Mode
          </Badge>
          <Button
            variant="ghost"
            size="sm"
            className="text-slate-400 hover:text-slate-200"
            onClick={() => setIsExiting(true)}
            data-testid="button-exit-emergency"
          >
            <X className="h-4 w-4 mr-1" />
            Exit
          </Button>
        </div>

        {isExiting ? (
          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="text-lg text-slate-100">How are you feeling?</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                className="w-full justify-start"
                variant="outline"
                onClick={() => handleExit('feeling-better')}
                data-testid="button-exit-better"
              >
                <CheckCircle className="h-4 w-4 mr-2 text-green-400" />
                Feeling better now
              </Button>
              <Button
                className="w-full justify-start"
                variant="outline"
                onClick={() => handleExit('got-help')}
                data-testid="button-exit-help"
              >
                <User className="h-4 w-4 mr-2 text-blue-400" />
                Got help from someone
              </Button>
              <Button
                className="w-full justify-start"
                variant="outline"
                onClick={() => handleExit('crisis-passed')}
                data-testid="button-exit-passed"
              >
                <Clock className="h-4 w-4 mr-2 text-amber-400" />
                Crisis passed with time
              </Button>
              <Button
                className="w-full justify-start"
                variant="ghost"
                onClick={() => setIsExiting(false)}
                data-testid="button-cancel-exit"
              >
                <ChevronLeft className="h-4 w-4 mr-2" />
                Go back
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="flex gap-2 overflow-x-auto pb-2">
              <Button
                variant={currentStep === 'grounding' ? 'default' : 'outline'}
                size="sm"
                onClick={() => { setCurrentStep('grounding'); handleAction('grounding'); }}
                className="shrink-0"
                data-testid="button-step-grounding"
              >
                <Eye className="h-4 w-4 mr-1" />
                Ground
              </Button>
              {profile.settings.showBreathingExercise && (
                <Button
                  variant={currentStep === 'breathing' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => { setCurrentStep('breathing'); handleAction('breathing'); }}
                  className="shrink-0"
                  data-testid="button-step-breathing"
                >
                  <Wind className="h-4 w-4 mr-1" />
                  Breathe
                </Button>
              )}
              <Button
                variant={currentStep === 'cards' ? 'default' : 'outline'}
                size="sm"
                onClick={() => { setCurrentStep('cards'); handleAction('cards'); }}
                className="shrink-0"
                data-testid="button-step-cards"
              >
                <MessageSquare className="h-4 w-4 mr-1" />
                Cards
              </Button>
              {profile.supportPerson && (
                <Button
                  variant={currentStep === 'contact' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => { setCurrentStep('contact'); handleAction('contact'); }}
                  className="shrink-0"
                  data-testid="button-step-contact"
                >
                  <Phone className="h-4 w-4 mr-1" />
                  Contact
                </Button>
              )}
              <Button
                variant={currentStep === 'aftercare' ? 'default' : 'outline'}
                size="sm"
                onClick={() => { setCurrentStep('aftercare'); handleAction('aftercare'); }}
                className="shrink-0"
                data-testid="button-step-aftercare"
              >
                <Sparkles className="h-4 w-4 mr-1" />
                After
              </Button>
            </div>

            {currentStep === 'grounding' && (
              <Card className="bg-slate-800 border-slate-700">
                <CardContent className="p-6 text-center space-y-6">
                  <div className="text-6xl mb-4">
                    {groundingIndex === 0 && <Eye className="h-16 w-16 mx-auto text-blue-400" />}
                    {groundingIndex === 1 && <HandMetal className="h-16 w-16 mx-auto text-green-400" />}
                    {groundingIndex === 2 && <Wind className="h-16 w-16 mx-auto text-purple-400" />}
                    {groundingIndex === 3 && <HandMetal className="h-16 w-16 mx-auto text-amber-400" />}
                    {groundingIndex === 4 && <Ear className="h-16 w-16 mx-auto text-pink-400" />}
                  </div>
                  <p className="text-xl font-medium text-slate-100">
                    {profile.groundingPrompts[groundingIndex]}
                  </p>
                  <p className="text-sm text-slate-400">
                    Take your time. There's no rush.
                  </p>
                  <div className="flex justify-between items-center pt-4">
                    <Button
                      variant="ghost"
                      onClick={prevGrounding}
                      disabled={groundingIndex === 0}
                      data-testid="button-prev-grounding"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      Previous
                    </Button>
                    <span className="text-sm text-slate-500">
                      {groundingIndex + 1} / {profile.groundingPrompts.length}
                    </span>
                    <Button
                      variant="ghost"
                      onClick={nextGrounding}
                      disabled={groundingIndex === profile.groundingPrompts.length - 1}
                      data-testid="button-next-grounding"
                    >
                      Next
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {currentStep === 'breathing' && (
              <Card className="bg-slate-800 border-slate-700">
                <CardContent className="p-6 text-center space-y-6">
                  <div 
                    className={`w-32 h-32 mx-auto rounded-full flex items-center justify-center transition-all duration-1000 ${
                      breathPhase === 'inhale' ? 'scale-110 bg-blue-500/30' :
                      breathPhase === 'hold' ? 'scale-110 bg-purple-500/30' :
                      'scale-90 bg-green-500/30'
                    }`}
                  >
                    <span className="text-2xl font-light text-slate-100">
                      {breathPhase === 'inhale' ? 'Breathe In' :
                       breathPhase === 'hold' ? 'Hold' : 'Breathe Out'}
                    </span>
                  </div>
                  <p className="text-lg text-slate-300">
                    {breathPhase === 'inhale' && '4 seconds'}
                    {breathPhase === 'hold' && '7 seconds'}
                    {breathPhase === 'exhale' && '8 seconds'}
                  </p>
                  <p className="text-sm text-slate-500">
                    Round {Math.min(breathCount + 1, 3)} of 3
                  </p>
                  {breathCount >= 3 && (
                    <p className="text-green-400">
                      Well done. Take another moment if you need.
                    </p>
                  )}
                </CardContent>
              </Card>
            )}

            {currentStep === 'cards' && (
              <div className="space-y-4">
                <Card 
                  className="bg-slate-800 border-slate-700 cursor-pointer hover:bg-slate-750"
                  onClick={() => { setShowCards('cantSpeak'); handleAction('showed-cant-speak-card'); }}
                  data-testid="card-cant-speak"
                >
                  <CardContent className="p-6 text-center">
                    <MessageSquare className="h-8 w-8 mx-auto mb-3 text-blue-400" />
                    <p className="text-lg font-medium text-slate-100">I can't speak right now</p>
                    <p className="text-sm text-slate-400 mt-1">Tap to show full card</p>
                  </CardContent>
                </Card>
                <Card 
                  className="bg-slate-800 border-slate-700 cursor-pointer hover:bg-slate-750"
                  onClick={() => { setShowCards('whatHelps'); handleAction('showed-what-helps-card'); }}
                  data-testid="card-what-helps"
                >
                  <CardContent className="p-6 text-center">
                    <Heart className="h-8 w-8 mx-auto mb-3 text-pink-400" />
                    <p className="text-lg font-medium text-slate-100">What helps me</p>
                    <p className="text-sm text-slate-400 mt-1">Tap to show full card</p>
                  </CardContent>
                </Card>

                {showCards && (
                  <div 
                    className="fixed inset-0 bg-slate-900 z-50 flex items-center justify-center p-4"
                    onClick={() => setShowCards(null)}
                  >
                    <Card className="bg-slate-800 border-slate-700 max-w-md w-full">
                      <CardContent className="p-8 text-center">
                        <p className="text-2xl font-medium text-slate-100 leading-relaxed">
                          {showCards === 'cantSpeak' 
                            ? profile.communicationCards.cantSpeak 
                            : profile.communicationCards.whatHelps}
                        </p>
                        <p className="text-sm text-slate-500 mt-6">Tap anywhere to close</p>
                      </CardContent>
                    </Card>
                  </div>
                )}
              </div>
            )}

            {currentStep === 'contact' && profile.supportPerson && (
              <Card className="bg-slate-800 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-lg text-slate-100 flex items-center gap-2">
                    <User className="h-5 w-5 text-blue-400" />
                    My Support Person
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center p-4 bg-slate-700/50 rounded-lg">
                    <p className="text-xl font-medium text-slate-100">{profile.supportPerson.name}</p>
                    {profile.supportPerson.relationship && (
                      <p className="text-sm text-slate-400">{profile.supportPerson.relationship}</p>
                    )}
                  </div>
                  
                  {profile.supportPerson.phone && (
                    <div className="flex items-center gap-3 p-3 bg-slate-700/30 rounded-lg">
                      <Phone className="h-5 w-5 text-green-400" />
                      <span className="text-slate-100">{profile.supportPerson.phone}</span>
                    </div>
                  )}
                  
                  {profile.supportPerson.email && (
                    <div className="flex items-center gap-3 p-3 bg-slate-700/30 rounded-lg">
                      <MessageSquare className="h-5 w-5 text-blue-400" />
                      <span className="text-slate-100">{profile.supportPerson.email}</span>
                    </div>
                  )}

                  {profile.supportPerson.notes && (
                    <div className="p-3 bg-slate-700/30 rounded-lg">
                      <p className="text-sm text-slate-400">{profile.supportPerson.notes}</p>
                    </div>
                  )}

                  <p className="text-xs text-slate-500 text-center">
                    This information is stored locally on your device only.
                  </p>
                </CardContent>
              </Card>
            )}

            {currentStep === 'aftercare' && (
              <Card className="bg-slate-800 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-lg text-slate-100 flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-amber-400" />
                    Gentle Aftercare
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-sm text-slate-400 mb-4">
                    When you're ready, here are some gentle suggestions:
                  </p>
                  {profile.aftercareSuggestions.map((suggestion, i) => (
                    <div 
                      key={i}
                      className="flex items-start gap-3 p-3 bg-slate-700/30 rounded-lg"
                    >
                      <span className="text-amber-400">•</span>
                      <span className="text-slate-200">{suggestion}</span>
                    </div>
                  ))}
                  
                  {shutdownRoutine && (
                    <>
                      <Separator className="bg-slate-700 my-4" />
                      <div className="p-3 bg-blue-900/20 rounded-lg border border-blue-700/50">
                        <p className="text-sm text-blue-300 mb-2">Suggested routine:</p>
                        <p className="font-medium text-slate-100">{shutdownRoutine.name}</p>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            )}

            <div className="pt-4">
              <Button
                variant="outline"
                className="w-full border-slate-600 text-slate-300"
                onClick={() => setLocation('/')}
                data-testid="button-go-home"
              >
                <Home className="h-4 w-4 mr-2" />
                Return Home When Ready
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
