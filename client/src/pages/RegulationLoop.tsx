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
  Home,
  HelpCircle,
  Lightbulb,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import { Link } from "wouter";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

type LoopStage = 'notice' | 'name' | 'needs' | 'navigate' | 'next-step' | 'return';

interface MicroStep {
  instruction: string;
  tip?: string;
}

interface StageConfig {
  id: LoopStage;
  title: string;
  description: string;
  prompt: string;
  richGuidance: string;
  microSteps: MicroStep[];
  supportiveMessages: string[];
  stuckOptions: { label: string; action: string }[];
  whyThisHelps: string;
  icon: typeof Eye;
  color: string;
}

const STAGES: StageConfig[] = [
  {
    id: 'notice',
    title: 'Notice',
    description: 'Pause and observe what\'s happening right now.',
    prompt: 'What do you notice in your body, mind, or environment right now? There\'s no right answer.',
    richGuidance: 'This stage is about slowing down enough to observe. You don\'t need to fix anything yet. Just notice. Maybe it\'s tension in your shoulders, racing thoughts, or the temperature of the room. Any observation counts.',
    microSteps: [
      { instruction: 'Take a slow breath', tip: 'This isn\'t about breathing perfectly. Just one breath.' },
      { instruction: 'Notice your body position', tip: 'Are you sitting? Standing? What surfaces are you touching?' },
      { instruction: 'Notice your internal state', tip: 'Is there tension? Fatigue? Restlessness? Just observe.' },
      { instruction: 'Notice your environment', tip: 'What sounds, lights, or temperatures are present?' },
    ],
    supportiveMessages: [
      'You\'re paying attention. That matters.',
      'Noticing is the first step. You\'re doing it.',
      'There\'s no wrong way to notice.',
      'Just being aware is a skill.',
    ],
    stuckOptions: [
      { label: 'I can\'t notice anything', action: 'Try focusing on just one body part—your feet, your hands, or your breath.' },
      { label: 'Everything feels overwhelming', action: 'That\'s okay. "Overwhelmed" is a valid observation. You can write just that.' },
      { label: 'I\'m too numb to feel', action: 'Numbness is also information. You might write: "I notice I feel disconnected."' },
    ],
    whyThisHelps: 'Noticing activates your prefrontal cortex and creates a small pause between stimulus and reaction. This pause is the foundation of self-regulation.',
    icon: Eye,
    color: 'text-blue-500'
  },
  {
    id: 'name',
    title: 'Name',
    description: 'Give words to what you\'re experiencing.',
    prompt: 'Can you name what you\'re feeling or experiencing? Even a rough word is enough.',
    richGuidance: 'Naming feelings reduces their intensity. You don\'t need the perfect word—"bad," "weird," "stuck," or "something" all count. You can also use body words like "tight" or "heavy."',
    microSteps: [
      { instruction: 'Start with a simple word', tip: 'Even "uncomfortable" or "not okay" works.' },
      { instruction: 'Try a body-based word', tip: 'Heavy? Tight? Buzzy? Floaty? Contracted?' },
      { instruction: 'Consider emotion words', tip: 'Anxious? Sad? Frustrated? Overwhelmed? Numb?' },
      { instruction: 'Use a metaphor if that helps', tip: '"Like being underwater" or "like static" are valid names.' },
    ],
    supportiveMessages: [
      'Naming helps. You\'re doing this.',
      'Any word you choose is the right word.',
      'Putting language to feelings is powerful.',
      'You don\'t need to be precise. Close enough counts.',
    ],
    stuckOptions: [
      { label: 'I don\'t have words for this', action: 'Try describing where you feel it in your body, or use a texture/color/weather metaphor.' },
      { label: 'There are too many feelings', action: 'You can name "mixed" or "layered" or just pick whichever feels strongest right now.' },
      { label: 'Nothing comes to mind', action: 'That\'s okay. You might name it as "blank" or "unclear" for now.' },
    ],
    whyThisHelps: 'Research shows that labeling emotions (affect labeling) reduces amygdala reactivity. Naming helps your brain move from reactive mode to processing mode.',
    icon: MessageCircle,
    color: 'text-green-500'
  },
  {
    id: 'needs',
    title: 'Needs',
    description: 'Identify what might help right now.',
    prompt: 'What do you need? It could be rest, movement, quiet, connection, food, or something else entirely.',
    richGuidance: 'Needs don\'t have to be profound. Sometimes you need water. Sometimes you need space. Sometimes you need someone to just be there. All needs are valid.',
    microSteps: [
      { instruction: 'Consider physical needs', tip: 'Water? Food? Rest? Movement? Temperature change?' },
      { instruction: 'Consider sensory needs', tip: 'Quiet? Dimmer lights? A weighted blanket? Fresh air?' },
      { instruction: 'Consider relational needs', tip: 'Connection? Space? Reassurance? To be heard?' },
      { instruction: 'Consider safety needs', tip: 'Predictability? Information? A calm environment?' },
    ],
    supportiveMessages: [
      'Knowing your needs is strength.',
      'Your needs are valid, whatever they are.',
      'You\'re allowed to need things.',
      'Identifying needs is self-awareness in action.',
    ],
    stuckOptions: [
      { label: 'I don\'t know what I need', action: 'Start with basics: water, rest, or a change of position. Sometimes the body knows before the mind.' },
      { label: 'My needs feel impossible', action: 'What\'s a smaller version of that need? If you need rest, can you pause for 2 minutes?' },
      { label: 'I feel guilty for having needs', action: 'Needs are human. Having them doesn\'t make you demanding—it makes you alive.' },
    ],
    whyThisHelps: 'Connecting with needs shifts you from a reactive state to a more embodied, present state. It also prepares you to take meaningful action.',
    icon: Heart,
    color: 'text-rose-500'
  },
  {
    id: 'navigate',
    title: 'Navigate',
    description: 'Choose a small action or direction.',
    prompt: 'What\'s one small thing you could do that might help? No pressure to do it perfectly.',
    richGuidance: 'This isn\'t about solving everything. It\'s about choosing a direction. The action can be tiny—get water, move to a different room, send a text, close your eyes for 30 seconds.',
    microSteps: [
      { instruction: 'Think of one small action', tip: 'What\'s the tiniest thing that might help?' },
      { instruction: 'Consider your capacity', tip: 'Choose something sized to your current energy level.' },
      { instruction: 'Check if it\'s possible right now', tip: 'Is this something you can actually do in this moment?' },
      { instruction: 'Let go of perfection', tip: 'The goal is movement, not mastery.' },
    ],
    supportiveMessages: [
      'You\'re finding your way.',
      'A small step is still a step.',
      'You\'re choosing a direction. That takes courage.',
      'Progress doesn\'t have to look big.',
    ],
    stuckOptions: [
      { label: 'I can\'t think of anything', action: 'Default options: drink water, change position, take 3 breaths, or step outside briefly.' },
      { label: 'Everything feels too hard', action: 'What\'s the smallest version? Even "sit differently" or "close my eyes" counts.' },
      { label: 'I\'m afraid of choosing wrong', action: 'There\'s no wrong choice here. Any action is just information about what helps.' },
    ],
    whyThisHelps: 'Small actions restore a sense of agency. When you feel stuck, even tiny movements can break the freeze response and create momentum.',
    icon: Compass,
    color: 'text-amber-500'
  },
  {
    id: 'next-step',
    title: 'Next Step',
    description: 'Commit to just one step.',
    prompt: 'What\'s the very next step you\'ll take? Keep it simple and doable.',
    richGuidance: 'This is about commitment, not completion. You\'re not committing to solving everything—just to one specific, doable action. Make it so small that it feels almost silly.',
    microSteps: [
      { instruction: 'Make it specific', tip: 'Not "feel better" but "drink a glass of water."' },
      { instruction: 'Make it immediate', tip: 'Something you can do in the next few minutes.' },
      { instruction: 'Make it observable', tip: 'How will you know you did it?' },
      { instruction: 'Say it to yourself', tip: 'Even silently saying "I will..." helps commitment.' },
    ],
    supportiveMessages: [
      'One step is enough.',
      'You\'re committing to yourself. That matters.',
      'Small commitments build trust with yourself.',
      'You don\'t have to do more than this one thing.',
    ],
    stuckOptions: [
      { label: 'I can\'t commit to anything', action: 'Your next step can be "sit here for 60 more seconds." That\'s a valid commitment.' },
      { label: 'I\'m worried I\'ll fail', action: 'Make it smaller. The goal is to succeed at something tiny, not to challenge yourself.' },
      { label: 'I don\'t want to move yet', action: 'Your step can be internal: "I will take 3 slow breaths" or "I will stay present for 1 minute."' },
    ],
    whyThisHelps: 'Commitment activates intention. When you name a specific action, your brain starts preparing to do it, making it more likely you\'ll follow through.',
    icon: ArrowRight,
    color: 'text-purple-500'
  },
  {
    id: 'return',
    title: 'Return',
    description: 'Come back to yourself.',
    prompt: 'Take a moment to return to the present. You\'ve done the work. How do you feel now?',
    richGuidance: 'The loop is complete. This stage is about acknowledging what you\'ve done and checking in with your current state. You don\'t need to feel dramatically different—even subtle shifts count.',
    microSteps: [
      { instruction: 'Acknowledge what you just did', tip: 'You moved through a process. That\'s something.' },
      { instruction: 'Check your body again', tip: 'Has anything shifted, even slightly?' },
      { instruction: 'Notice your breath', tip: 'Is it different than when you started?' },
      { instruction: 'Offer yourself appreciation', tip: 'You showed up for yourself. That matters.' },
    ],
    supportiveMessages: [
      'You completed the loop. That\'s real progress.',
      'You came back to yourself. Well done.',
      'Even if you don\'t feel different, you did something different.',
      'Returning is part of the work. You\'re here.',
    ],
    stuckOptions: [
      { label: 'I don\'t feel any different', action: 'That\'s okay. Sometimes the effects come later. You still did something valuable.' },
      { label: 'I feel worse than before', action: 'Sometimes emotions surface when we slow down. This can be part of processing. Be gentle with yourself.' },
      { label: 'I want to do the loop again', action: 'You can restart anytime. There\'s no limit on how many times you can run through this.' },
    ],
    whyThisHelps: 'Returning completes the cycle. It reinforces that regulation is a loop—you can always come back to yourself, no matter how far you\'ve drifted.',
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
  const [showMicroSteps, setShowMicroSteps] = useState(false);
  const [showStuckOptions, setShowStuckOptions] = useState(false);
  const [showWhyHelps, setShowWhyHelps] = useState(false);
  const [currentMicroStep, setCurrentMicroStep] = useState(0);

  const currentStage = STAGES[currentStageIndex];
  const progress = ((currentStageIndex + 1) / STAGES.length) * 100;

  const handleNext = () => {
    showMessage("regulation_complete");
    setShowMicroSteps(false);
    setShowStuckOptions(false);
    setShowWhyHelps(false);
    setCurrentMicroStep(0);
    
    if (currentStageIndex < STAGES.length - 1) {
      setCurrentStageIndex(prev => prev + 1);
    } else {
      setIsComplete(true);
    }
  };

  const handlePrevious = () => {
    if (currentStageIndex > 0) {
      setShowMicroSteps(false);
      setShowStuckOptions(false);
      setShowWhyHelps(false);
      setCurrentMicroStep(0);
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
    setShowMicroSteps(false);
    setShowStuckOptions(false);
    setShowWhyHelps(false);
    setCurrentMicroStep(0);
  };

  const getRandomSupportiveMessage = () => {
    const messages = currentStage.supportiveMessages;
    return messages[Math.floor(Math.random() * messages.length)];
  };

  if (isComplete) {
    return (
      <div className="min-h-screen p-4 md:p-8 flex items-center justify-center animate-in fade-in duration-500">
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
            <div className="p-4 bg-muted/50 rounded-lg space-y-3">
              <p className="text-center text-muted-foreground">
                You can return to the dashboard, or run through the loop again.
              </p>
              <p className="text-center text-sm text-muted-foreground/80 italic">
                Remember: regulation isn't about feeling perfect. It's about coming back to yourself, again and again.
              </p>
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
    <div className="min-h-screen p-4 md:p-8 animate-in fade-in duration-500">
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
              onClick={() => {
                setCurrentStageIndex(idx);
                setShowMicroSteps(false);
                setShowStuckOptions(false);
                setShowWhyHelps(false);
                setCurrentMicroStep(0);
              }}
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

            <div className="p-3 bg-muted/30 rounded-lg text-sm text-muted-foreground leading-relaxed">
              {currentStage.richGuidance}
            </div>

            <Collapsible open={showMicroSteps} onOpenChange={setShowMicroSteps}>
              <CollapsibleTrigger className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors w-full justify-between p-2 rounded-md hover:bg-muted/50">
                <div className="flex items-center gap-2">
                  <Lightbulb className="w-4 h-4" />
                  <span>Need slower pacing? Try micro-steps</span>
                </div>
                {showMicroSteps ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </CollapsibleTrigger>
              <CollapsibleContent className="animate-in fade-in duration-200">
                <div className="mt-3 space-y-3 p-4 bg-muted/30 rounded-lg border border-border/30">
                  {currentStage.microSteps.map((step, idx) => (
                    <div 
                      key={idx}
                      className={cn(
                        "p-3 rounded-lg transition-all duration-300",
                        idx === currentMicroStep ? "bg-primary/10 border border-primary/30" : "bg-muted/50"
                      )}
                    >
                      <p className="font-medium text-sm">{idx + 1}. {step.instruction}</p>
                      {step.tip && (
                        <p className="text-xs text-muted-foreground mt-1 italic">{step.tip}</p>
                      )}
                    </div>
                  ))}
                  <div className="flex gap-2 pt-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setCurrentMicroStep(Math.max(0, currentMicroStep - 1))}
                      disabled={currentMicroStep === 0}
                    >
                      Previous
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setCurrentMicroStep(Math.min(currentStage.microSteps.length - 1, currentMicroStep + 1))}
                      disabled={currentMicroStep === currentStage.microSteps.length - 1}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              </CollapsibleContent>
            </Collapsible>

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
              {getRandomSupportiveMessage()}
            </p>

            <Collapsible open={showStuckOptions} onOpenChange={setShowStuckOptions}>
              <CollapsibleTrigger className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors w-full justify-between p-2 rounded-md hover:bg-muted/50">
                <div className="flex items-center gap-2">
                  <HelpCircle className="w-4 h-4" />
                  <span>I'm stuck</span>
                </div>
                {showStuckOptions ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </CollapsibleTrigger>
              <CollapsibleContent className="animate-in fade-in duration-200">
                <div className="mt-3 space-y-2 p-4 bg-amber-500/5 rounded-lg border border-amber-500/20">
                  {currentStage.stuckOptions.map((option, idx) => (
                    <div key={idx} className="p-3 bg-background/50 rounded-lg">
                      <p className="font-medium text-sm text-amber-700 dark:text-amber-400">{option.label}</p>
                      <p className="text-sm text-muted-foreground mt-1">{option.action}</p>
                    </div>
                  ))}
                </div>
              </CollapsibleContent>
            </Collapsible>

            <Collapsible open={showWhyHelps} onOpenChange={setShowWhyHelps}>
              <CollapsibleTrigger className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors w-full justify-between p-2 rounded-md hover:bg-muted/50">
                <div className="flex items-center gap-2">
                  <Lightbulb className="w-4 h-4" />
                  <span>Why this helps</span>
                </div>
                {showWhyHelps ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </CollapsibleTrigger>
              <CollapsibleContent className="animate-in fade-in duration-200">
                <div className="mt-3 p-4 bg-blue-500/5 rounded-lg border border-blue-500/20">
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {currentStage.whyThisHelps}
                  </p>
                </div>
              </CollapsibleContent>
            </Collapsible>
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
