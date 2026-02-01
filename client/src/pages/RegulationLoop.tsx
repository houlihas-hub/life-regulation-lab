import { useState } from "react";
import { useMicroMessage } from "@/components/ui/micro-message";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { 
  Eye, 
  MessageCircle, 
  Heart, 
  Compass, 
  ArrowRight, 
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Check,
  Home
} from "lucide-react";
import { Link } from "wouter";

type LoopStage = 'notice' | 'name' | 'needs' | 'navigate' | 'next-step' | 'return';

interface StageConfig {
  id: LoopStage;
  title: string;
  description: string;
  prompt: string;
  supportiveMessage: string;
  icon: typeof Eye;
  color: string;
}

const STAGES: StageConfig[] = [
  {
    id: 'notice',
    title: 'Notice',
    description: 'Pause and observe what\'s happening right now.',
    prompt: 'What do you notice in your body, mind, or environment right now? There\'s no right answer.',
    supportiveMessage: 'You\'re paying attention. That matters.',
    icon: Eye,
    color: 'text-blue-500'
  },
  {
    id: 'name',
    title: 'Name',
    description: 'Give words to what you\'re experiencing.',
    prompt: 'Can you name what you\'re feeling or experiencing? Even a rough word is enough.',
    supportiveMessage: 'Naming helps. You\'re doing this.',
    icon: MessageCircle,
    color: 'text-green-500'
  },
  {
    id: 'needs',
    title: 'Needs',
    description: 'Identify what might help right now.',
    prompt: 'What do you need? It could be rest, movement, quiet, connection, food, or something else entirely.',
    supportiveMessage: 'Knowing your needs is strength.',
    icon: Heart,
    color: 'text-rose-500'
  },
  {
    id: 'navigate',
    title: 'Navigate',
    description: 'Choose a small action or direction.',
    prompt: 'What\'s one small thing you could do that might help? No pressure to do it perfectly.',
    supportiveMessage: 'You\'re finding your way.',
    icon: Compass,
    color: 'text-amber-500'
  },
  {
    id: 'next-step',
    title: 'Next Step',
    description: 'Commit to just one step.',
    prompt: 'What\'s the very next step you\'ll take? Keep it simple and doable.',
    supportiveMessage: 'One step is enough.',
    icon: ArrowRight,
    color: 'text-purple-500'
  },
  {
    id: 'return',
    title: 'Return',
    description: 'Come back to yourself.',
    prompt: 'Take a moment to return to the present. You\'ve done the work. How do you feel now?',
    supportiveMessage: 'You completed the loop. That\'s real progress.',
    icon: RotateCcw,
    color: 'text-teal-500'
  }
];

export default function RegulationLoop() {
  const { showMessage } = useMicroMessage();
  const [currentStageIndex, setCurrentStageIndex] = useState(0);
  const [notes, setNotes] = useState<Record<LoopStage, string>>({
    'notice': '',
    'name': '',
    'needs': '',
    'navigate': '',
    'next-step': '',
    'return': ''
  });
  const [isComplete, setIsComplete] = useState(false);

  const currentStage = STAGES[currentStageIndex];
  const progress = ((currentStageIndex + 1) / STAGES.length) * 100;

  const handleNext = () => {
    showMessage("regulation_complete");
    
    if (currentStageIndex < STAGES.length - 1) {
      setCurrentStageIndex(prev => prev + 1);
    } else {
      setIsComplete(true);
    }
  };

  const handlePrevious = () => {
    if (currentStageIndex > 0) {
      setCurrentStageIndex(prev => prev - 1);
    }
  };

  const handleRestart = () => {
    setCurrentStageIndex(0);
    setNotes({
      'notice': '',
      'name': '',
      'needs': '',
      'navigate': '',
      'next-step': '',
      'return': ''
    });
    setIsComplete(false);
  };

  if (isComplete) {
    return (
      <div className="min-h-screen p-4 md:p-8 flex items-center justify-center">
        <Card className="max-w-lg w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
          <CardHeader className="text-center space-y-4">
            <div className="mx-auto w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center">
              <Check className="w-8 h-8 text-green-500" />
            </div>
            <CardTitle className="text-2xl">Loop Complete</CardTitle>
            <CardDescription className="text-base">
              You moved through all six stages. That takes intention and care.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="p-4 bg-muted/50 rounded-lg text-center text-muted-foreground">
              You can return to the dashboard, or run through the loop again.
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Button 
                variant="outline" 
                className="flex-1 gap-2"
                onClick={handleRestart}
                data-testid="button-restart-loop"
              >
                <RotateCcw className="w-4 h-4" />
                Run Again
              </Button>
              <Link href="/" className="flex-1">
                <Button className="w-full gap-2" data-testid="button-return-home">
                  <Home className="w-4 h-4" />
                  Return to Dashboard
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const StageIcon = currentStage.icon;

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link href="/">
            <Button variant="ghost" size="sm" className="gap-2" data-testid="button-back-to-dashboard">
              <ChevronLeft className="w-4 h-4" />
              Dashboard
            </Button>
          </Link>
          <Badge variant="secondary" className="text-xs">
            Step {currentStageIndex + 1} of {STAGES.length}
          </Badge>
        </div>

        <div className="h-1.5 bg-muted rounded-full overflow-hidden">
          <div 
            className="h-full bg-primary rounded-full transition-all duration-500"
            style={{ 
              width: `${progress}%`,
              transitionTimingFunction: 'var(--ease-calm, cubic-bezier(0.4, 0, 0.2, 1))'
            }}
          />
        </div>

        <div className="flex justify-center gap-2 py-2">
          {STAGES.map((stage, idx) => (
            <button
              key={stage.id}
              onClick={() => setCurrentStageIndex(idx)}
              className={cn(
                "w-3 h-3 rounded-full transition-all duration-300",
                idx === currentStageIndex 
                  ? "bg-primary scale-125" 
                  : idx < currentStageIndex
                    ? "bg-primary/50"
                    : "bg-muted-foreground/20"
              )}
              style={{ transitionTimingFunction: 'var(--ease-calm)' }}
              aria-label={`Go to ${stage.title}`}
              data-testid={`button-stage-${stage.id}`}
            />
          ))}
        </div>

        <Card 
          className="animate-in fade-in slide-in-from-right-4 duration-500"
          key={currentStage.id}
        >
          <CardHeader className="space-y-4">
            <div className={cn(
              "w-14 h-14 rounded-full flex items-center justify-center",
              "bg-muted"
            )}>
              <StageIcon className={cn("w-7 h-7", currentStage.color)} />
            </div>
            <div>
              <CardTitle className="text-2xl">{currentStage.title}</CardTitle>
              <CardDescription className="text-base mt-2">
                {currentStage.description}
              </CardDescription>
            </div>
          </CardHeader>
          
          <CardContent className="space-y-6">
            <div className="p-4 bg-muted/50 rounded-lg border border-border/50">
              <p className="text-foreground leading-relaxed">
                {currentStage.prompt}
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-sm text-muted-foreground">
                Your notes (optional)
              </label>
              <Textarea
                value={notes[currentStage.id]}
                onChange={(e) => setNotes(prev => ({ 
                  ...prev, 
                  [currentStage.id]: e.target.value 
                }))}
                placeholder="Write anything that comes to mind..."
                className="min-h-[120px] resize-none"
                data-testid={`textarea-notes-${currentStage.id}`}
              />
            </div>

            <p className="text-sm text-muted-foreground italic text-center">
              {currentStage.supportiveMessage}
            </p>
          </CardContent>
        </Card>

        <div className="flex justify-between gap-4">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentStageIndex === 0}
            className="gap-2"
            data-testid="button-previous-stage"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </Button>
          <Button
            onClick={handleNext}
            className="gap-2"
            data-testid="button-next-stage"
          >
            {currentStageIndex === STAGES.length - 1 ? 'Complete' : 'Next'}
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
