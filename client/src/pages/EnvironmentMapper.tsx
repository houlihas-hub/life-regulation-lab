import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Plus, 
  MapPin,
  Home,
  Briefcase,
  Car,
  ShoppingCart,
  Users,
  Stethoscope,
  Trees,
  Settings,
  Trash2,
  Volume2,
  Sun,
  Thermometer,
  AlertTriangle,
  Heart,
  Activity,
  Eye,
  Wind,
  Shuffle,
  DoorOpen,
  Check,
  X
} from 'lucide-react';
import { useEnvironments, Environment, SensoryProfile } from '@/hooks/use-data';
import { format } from 'date-fns';

const environmentIcons: Record<string, any> = {
  home: Home,
  briefcase: Briefcase,
  car: Car,
  'shopping-cart': ShoppingCart,
  users: Users,
  stethoscope: Stethoscope,
  trees: Trees,
  'map-pin': MapPin,
};

const sensoryFactors = [
  { key: 'noise', label: 'Noise Level', icon: Volume2, description: 'How loud is this environment?' },
  { key: 'lighting', label: 'Lighting', icon: Sun, description: 'Brightness and type of lighting' },
  { key: 'temperature', label: 'Temperature', icon: Thermometer, description: 'Comfort of temperature' },
  { key: 'crowding', label: 'Crowding', icon: Users, description: 'How many people around?' },
  { key: 'smells', label: 'Smells', icon: Wind, description: 'Intensity of odors' },
  { key: 'movement', label: 'Movement', icon: Activity, description: 'Activity and motion around you' },
  { key: 'predictability', label: 'Predictability', icon: Eye, description: 'How predictable is it?' },
  { key: 'escapeRoutes', label: 'Escape Routes', icon: DoorOpen, description: 'Easy to leave if needed?' },
];

export default function EnvironmentMapper() {
  const {
    environments,
    activeEnvironment,
    visits,
    insights,
    highSensoryEnvironments,
    lowSensoryEnvironments,
    createEnvironment,
    updateEnvironment,
    deleteEnvironment,
    setActiveEnvironment,
    endEnvironmentVisit,
    calculateOverallSensoryLoad,
    getDefaultEnvironments,
  } = useEnvironments();

  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEndVisitDialog, setShowEndVisitDialog] = useState(false);
  const [endVisitRating, setEndVisitRating] = useState<number>(3);
  const [endVisitEnergy, setEndVisitEnergy] = useState<number>(3);
  const [newEnvironment, setNewEnvironment] = useState({
    name: '',
    description: '',
    type: 'custom' as Environment['type'],
    icon: 'map-pin',
    color: '#6366F1',
    sensoryProfile: {
      noise: 3,
      lighting: 3,
      temperature: 3,
      crowding: 3,
      smells: 3,
      movement: 3,
      predictability: 3,
      escapeRoutes: 3,
    } as SensoryProfile,
    warnings: [] as string[],
    calmingFeatures: [] as string[],
  });
  const [newWarning, setNewWarning] = useState('');
  const [newCalming, setNewCalming] = useState('');

  const handleCreateEnvironment = () => {
    if (!newEnvironment.name) return;

    createEnvironment({
      name: newEnvironment.name,
      description: newEnvironment.description,
      type: newEnvironment.type,
      icon: newEnvironment.icon,
      color: newEnvironment.color,
      sensoryProfile: newEnvironment.sensoryProfile,
      overallSensoryLoad: calculateOverallSensoryLoad(newEnvironment.sensoryProfile),
      warnings: newEnvironment.warnings,
      calmingFeatures: newEnvironment.calmingFeatures,
      preferredRoutineIds: [],
    });

    setNewEnvironment({
      name: '',
      description: '',
      type: 'custom',
      icon: 'map-pin',
      color: '#6366F1',
      sensoryProfile: { noise: 3, lighting: 3, temperature: 3, crowding: 3, smells: 3, movement: 3, predictability: 3, escapeRoutes: 3 },
      warnings: [],
      calmingFeatures: [],
    });
    setShowCreateDialog(false);
  };

  const handleEndVisit = () => {
    endEnvironmentVisit(
      endVisitRating as 1 | 2 | 3 | 4 | 5,
      endVisitEnergy as 1 | 2 | 3 | 4 | 5
    );
    setShowEndVisitDialog(false);
  };

  const addDefaultEnvironments = () => {
    const defaults = getDefaultEnvironments();
    defaults.forEach(env => createEnvironment(env));
  };

  const getSensoryColor = (load: number) => {
    if (load <= 2) return 'bg-green-500/10 text-green-700 dark:text-green-400 border-green-500/20';
    if (load <= 3) return 'bg-yellow-500/10 text-yellow-700 dark:text-yellow-400 border-yellow-500/20';
    return 'bg-red-500/10 text-red-700 dark:text-red-400 border-red-500/20';
  };

  const getSensoryLabel = (load: number) => {
    if (load <= 2) return 'Low';
    if (load <= 3) return 'Moderate';
    return 'High';
  };

  return (
    <div className="container max-w-6xl mx-auto p-6 space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-semibold flex items-center gap-2" data-testid="text-page-title">
            <MapPin className="h-6 w-6 text-primary" />
            Environment Mapper
          </h1>
          <p className="text-muted-foreground mt-1">
            Map your environments and their sensory profiles
          </p>
        </div>

        <div className="flex gap-2">
          {environments.length === 0 && (
            <Button variant="outline" onClick={addDefaultEnvironments} data-testid="button-add-defaults">
              <Plus className="h-4 w-4 mr-2" />
              Add Defaults
            </Button>
          )}
          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogTrigger asChild>
              <Button data-testid="button-create-environment">
                <Plus className="h-4 w-4 mr-2" />
                Add Environment
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Add New Environment</DialogTitle>
                <DialogDescription>
                  Map a place and its sensory characteristics
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-6 mt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="env-name">Environment Name</Label>
                    <Input
                      id="env-name"
                      placeholder="e.g., Office, Grocery Store"
                      value={newEnvironment.name}
                      onChange={(e) => setNewEnvironment({ ...newEnvironment, name: e.target.value })}
                      data-testid="input-env-name"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Type</Label>
                    <Select 
                      value={newEnvironment.type} 
                      onValueChange={(v) => setNewEnvironment({ ...newEnvironment, type: v as Environment['type'] })}
                    >
                      <SelectTrigger data-testid="select-env-type">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="home">Home</SelectItem>
                        <SelectItem value="work">Work</SelectItem>
                        <SelectItem value="commute">Commute</SelectItem>
                        <SelectItem value="shops">Shops</SelectItem>
                        <SelectItem value="social">Social</SelectItem>
                        <SelectItem value="medical">Medical</SelectItem>
                        <SelectItem value="outdoor">Outdoor</SelectItem>
                        <SelectItem value="custom">Custom</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="env-description">Description (optional)</Label>
                  <Textarea
                    id="env-description"
                    placeholder="Any notes about this place..."
                    value={newEnvironment.description}
                    onChange={(e) => setNewEnvironment({ ...newEnvironment, description: e.target.value })}
                    data-testid="input-env-description"
                  />
                </div>

                <div className="space-y-4">
                  <Label className="text-base">Sensory Profile</Label>
                  <p className="text-sm text-muted-foreground">
                    Rate each factor from 1 (low/good) to 5 (high/challenging)
                  </p>

                  {sensoryFactors.map((factor) => (
                    <div key={factor.key} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <factor.icon className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm font-medium">{factor.label}</span>
                        </div>
                        <span className="text-sm text-muted-foreground">
                          {(newEnvironment.sensoryProfile as any)[factor.key]}/5
                        </span>
                      </div>
                      <Slider
                        value={[(newEnvironment.sensoryProfile as any)[factor.key]]}
                        min={1}
                        max={5}
                        step={1}
                        onValueChange={([value]) => {
                          setNewEnvironment({
                            ...newEnvironment,
                            sensoryProfile: {
                              ...newEnvironment.sensoryProfile,
                              [factor.key]: value,
                            },
                          });
                        }}
                        data-testid={`slider-${factor.key}`}
                      />
                    </div>
                  ))}
                </div>

                <div className="space-y-2">
                  <Label>Warnings</Label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="e.g., Fluorescent lighting"
                      value={newWarning}
                      onChange={(e) => setNewWarning(e.target.value)}
                      data-testid="input-warning"
                    />
                    <Button
                      variant="outline"
                      onClick={() => {
                        if (newWarning) {
                          setNewEnvironment({
                            ...newEnvironment,
                            warnings: [...newEnvironment.warnings, newWarning],
                          });
                          setNewWarning('');
                        }
                      }}
                      data-testid="button-add-warning"
                    >
                      Add
                    </Button>
                  </div>
                  {newEnvironment.warnings.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {newEnvironment.warnings.map((w, i) => (
                        <Badge key={i} variant="destructive" className="cursor-pointer" onClick={() => {
                          setNewEnvironment({
                            ...newEnvironment,
                            warnings: newEnvironment.warnings.filter((_, idx) => idx !== i),
                          });
                        }}>
                          {w} <X className="h-3 w-3 ml-1" />
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Calming Features</Label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="e.g., Quiet corner available"
                      value={newCalming}
                      onChange={(e) => setNewCalming(e.target.value)}
                      data-testid="input-calming"
                    />
                    <Button
                      variant="outline"
                      onClick={() => {
                        if (newCalming) {
                          setNewEnvironment({
                            ...newEnvironment,
                            calmingFeatures: [...newEnvironment.calmingFeatures, newCalming],
                          });
                          setNewCalming('');
                        }
                      }}
                      data-testid="button-add-calming"
                    >
                      Add
                    </Button>
                  </div>
                  {newEnvironment.calmingFeatures.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {newEnvironment.calmingFeatures.map((c, i) => (
                        <Badge key={i} className="bg-green-500/10 text-green-700 cursor-pointer" onClick={() => {
                          setNewEnvironment({
                            ...newEnvironment,
                            calmingFeatures: newEnvironment.calmingFeatures.filter((_, idx) => idx !== i),
                          });
                        }}>
                          {c} <X className="h-3 w-3 ml-1" />
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>

                <Button 
                  onClick={handleCreateEnvironment} 
                  className="w-full"
                  disabled={!newEnvironment.name}
                  data-testid="button-save-environment"
                >
                  Add Environment
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {activeEnvironment && (
        <Card className="bg-primary/5 border-primary/20">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse" />
                Currently In: {activeEnvironment.name}
              </CardTitle>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowEndVisitDialog(true)}
                data-testid="button-end-visit"
              >
                End Visit
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              <Badge className={getSensoryColor(activeEnvironment.overallSensoryLoad)}>
                Sensory: {getSensoryLabel(activeEnvironment.overallSensoryLoad)}
              </Badge>
              {activeEnvironment.warnings.map((w, i) => (
                <Badge key={i} variant="destructive">
                  <AlertTriangle className="h-3 w-3 mr-1" />
                  {w}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-primary">{environments.length}</p>
            <p className="text-sm text-muted-foreground">Mapped</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-green-600">{lowSensoryEnvironments.length}</p>
            <p className="text-sm text-muted-foreground">Low Sensory</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-red-600">{highSensoryEnvironments.length}</p>
            <p className="text-sm text-muted-foreground">High Sensory</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-muted-foreground">{visits.length}</p>
            <p className="text-sm text-muted-foreground">Visits Logged</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="environments" className="space-y-4">
        <TabsList>
          <TabsTrigger value="environments" data-testid="tab-environments">
            Environments ({environments.length})
          </TabsTrigger>
          <TabsTrigger value="insights" data-testid="tab-insights">
            Insights ({insights.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="environments" className="space-y-4">
          {environments.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No environments mapped yet</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Add your common places to track sensory experiences
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {environments.map((env) => {
                const IconComponent = environmentIcons[env.icon] || MapPin;
                return (
                  <Card 
                    key={env.id} 
                    className={`hover-elevate ${activeEnvironment?.id === env.id ? 'ring-2 ring-primary' : ''}`}
                    data-testid={`card-env-${env.id}`}
                  >
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <div 
                            className="p-2 rounded-md"
                            style={{ backgroundColor: `${env.color}20` }}
                          >
                            <IconComponent className="h-4 w-4" style={{ color: env.color }} />
                          </div>
                          <div>
                            <CardTitle className="text-base">{env.name}</CardTitle>
                            <CardDescription className="capitalize">{env.type}</CardDescription>
                          </div>
                        </div>
                        <Badge className={getSensoryColor(env.overallSensoryLoad)}>
                          {env.overallSensoryLoad}/5
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {env.warnings.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {env.warnings.slice(0, 2).map((w, i) => (
                            <Badge key={i} variant="outline" className="text-xs">
                              <AlertTriangle className="h-3 w-3 mr-1 text-amber-500" />
                              {w}
                            </Badge>
                          ))}
                        </div>
                      )}

                      {env.calmingFeatures.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {env.calmingFeatures.slice(0, 2).map((c, i) => (
                            <Badge key={i} variant="outline" className="text-xs">
                              <Heart className="h-3 w-3 mr-1 text-green-500" />
                              {c}
                            </Badge>
                          ))}
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-2">
                        <span className="text-xs text-muted-foreground">
                          {env.visitCount} visit{env.visitCount !== 1 ? 's' : ''}
                        </span>
                        <div className="flex gap-1">
                          {activeEnvironment?.id !== env.id && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setActiveEnvironment(env.id)}
                              data-testid={`button-enter-${env.id}`}
                            >
                              <Check className="h-4 w-4 mr-1" />
                              I'm Here
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => deleteEnvironment(env.id)}
                            data-testid={`button-delete-${env.id}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="insights" className="space-y-4">
          {insights.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Activity className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No insights yet</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Log more environment visits to generate insights
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2">
              {insights.map((insight) => (
                <Card key={insight.id} data-testid={`card-insight-${insight.id}`}>
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-md ${
                        insight.type === 'positive-pattern' ? 'bg-green-500/10' :
                        insight.type === 'warning' ? 'bg-red-500/10' :
                        'bg-muted'
                      }`}>
                        {insight.type === 'positive-pattern' ? (
                          <Heart className="h-4 w-4 text-green-600" />
                        ) : insight.type === 'warning' ? (
                          <AlertTriangle className="h-4 w-4 text-red-600" />
                        ) : (
                          <Activity className="h-4 w-4" />
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium">{insight.environmentName}</p>
                        <p className="text-sm text-muted-foreground">{insight.content}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {format(new Date(insight.createdAt), 'MMM d, yyyy')}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={showEndVisitDialog} onOpenChange={setShowEndVisitDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>End Visit</DialogTitle>
            <DialogDescription>
              How was your time at {activeEnvironment?.name}?
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label>Sensory Experience (1-5)</Label>
              <Slider
                value={[endVisitRating]}
                min={1}
                max={5}
                step={1}
                onValueChange={([value]) => setEndVisitRating(value)}
                data-testid="slider-visit-rating"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Comfortable</span>
                <span>Overwhelming</span>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Energy Level After (1-5)</Label>
              <Slider
                value={[endVisitEnergy]}
                min={1}
                max={5}
                step={1}
                onValueChange={([value]) => setEndVisitEnergy(value)}
                data-testid="slider-visit-energy"
              />
              <div className="flex justify-between text-xs text-muted-foreground">
                <span>Drained</span>
                <span>Energized</span>
              </div>
            </div>

            <Button onClick={handleEndVisit} className="w-full" data-testid="button-confirm-end-visit">
              End Visit
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Card className="bg-muted/50">
        <CardHeader>
          <CardTitle className="text-base">Environment-Aware Features</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            When you're in an environment, the app can adjust suggestions based on the sensory profile.
            High-sensory places trigger more grounding suggestions, while low-sensory safe spaces are tracked for recovery.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
