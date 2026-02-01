import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Plus, 
  FolderKanban,
  Target,
  CheckCircle2,
  Circle,
  Clock,
  AlertCircle,
  Trash2,
  ChevronRight,
  Calendar,
  Battery,
  Brain,
  Sparkles,
  Archive,
  Play,
  Pause,
  Flag
} from 'lucide-react';
import { useProjects, Project, ProjectTask, TaskStatus } from '@/hooks/use-data';
import { format } from 'date-fns';

export default function ProjectWorkspace() {
  const {
    projects,
    activeProjects,
    completedProjects,
    templates,
    createProject,
    createFromTemplate,
    updateProject,
    deleteProject,
    addTask,
    updateTask,
    deleteTask,
    getDefaultTemplates,
  } = useProjects();

  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showTaskDialog, setShowTaskDialog] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [newProject, setNewProject] = useState({
    name: '',
    description: '',
  });
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    priority: 'medium' as ProjectTask['priority'],
    energyRequired: 3 as ProjectTask['energyRequired'],
    sensoryLoad: 2 as ProjectTask['sensoryLoad'],
  });

  const handleCreateProject = () => {
    if (!newProject.name) return;

    if (selectedTemplate) {
      createFromTemplate(selectedTemplate, newProject.name);
    } else {
      createProject({
        name: newProject.name,
        description: newProject.description,
        status: 'planning',
      });
    }

    setNewProject({ name: '', description: '' });
    setSelectedTemplate('');
    setShowCreateDialog(false);
  };

  const handleAddTask = () => {
    if (!selectedProject || !newTask.title) return;

    addTask(selectedProject.id, {
      title: newTask.title,
      description: newTask.description,
      status: 'pending',
      priority: newTask.priority,
      energyRequired: newTask.energyRequired,
      sensoryLoad: newTask.sensoryLoad,
    });

    setNewTask({
      title: '',
      description: '',
      priority: 'medium',
      energyRequired: 3,
      sensoryLoad: 2,
    });
    setShowTaskDialog(false);
  };

  const getStatusIcon = (status: TaskStatus) => {
    switch (status) {
      case 'completed': return CheckCircle2;
      case 'in-progress': return Play;
      case 'blocked': return AlertCircle;
      case 'cancelled': return Trash2;
      default: return Circle;
    }
  };

  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case 'completed': return 'text-green-600';
      case 'in-progress': return 'text-blue-600';
      case 'blocked': return 'text-red-600';
      case 'cancelled': return 'text-muted-foreground';
      default: return 'text-muted-foreground';
    }
  };

  const getPriorityBadge = (priority: ProjectTask['priority']) => {
    switch (priority) {
      case 'urgent': return 'bg-red-500/10 text-red-700 dark:text-red-400';
      case 'high': return 'bg-orange-500/10 text-orange-700 dark:text-orange-400';
      case 'medium': return 'bg-blue-500/10 text-blue-700 dark:text-blue-400';
      case 'low': return 'bg-muted text-muted-foreground';
    }
  };

  const getProjectProgress = (project: Project) => {
    if (project.tasks.length === 0) return 0;
    const completed = project.tasks.filter(t => t.status === 'completed').length;
    return Math.round((completed / project.tasks.length) * 100);
  };

  const getProjectStatusColor = (status: Project['status']) => {
    switch (status) {
      case 'active': return 'bg-green-500/10 text-green-700 dark:text-green-400';
      case 'planning': return 'bg-blue-500/10 text-blue-700 dark:text-blue-400';
      case 'paused': return 'bg-yellow-500/10 text-yellow-700 dark:text-yellow-400';
      case 'completed': return 'bg-purple-500/10 text-purple-700 dark:text-purple-400';
      case 'archived': return 'bg-muted text-muted-foreground';
    }
  };

  const defaultTemplates = getDefaultTemplates();

  return (
    <div className="container max-w-6xl mx-auto p-6 space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-semibold flex items-center gap-2" data-testid="text-page-title">
            <FolderKanban className="h-6 w-6 text-primary" />
            Project Workspace
          </h1>
          <p className="text-muted-foreground mt-1">
            ND-friendly project spaces for goals and long-range plans
          </p>
        </div>

        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button data-testid="button-create-project">
              <Plus className="h-4 w-4 mr-2" />
              New Project
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Create New Project</DialogTitle>
              <DialogDescription>
                Start from scratch or use a template
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="name">Project Name</Label>
                <Input
                  id="name"
                  placeholder="e.g., New Job Transition"
                  value={newProject.name}
                  onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                  data-testid="input-project-name"
                />
              </div>

              <div className="space-y-2">
                <Label>Template (optional)</Label>
                <Select value={selectedTemplate || "_scratch"} onValueChange={(val) => setSelectedTemplate(val === "_scratch" ? "" : val)}>
                  <SelectTrigger data-testid="select-template">
                    <SelectValue placeholder="Start from scratch" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="_scratch">Start from scratch</SelectItem>
                    {[...templates, ...defaultTemplates.map((t, i) => ({ ...t, id: `default-${i}` }))].map((template) => (
                      <SelectItem key={template.id || template.name} value={template.id || template.name}>
                        {template.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {!selectedTemplate && (
                <div className="space-y-2">
                  <Label htmlFor="description">Description (optional)</Label>
                  <Textarea
                    id="description"
                    placeholder="What's this project about?"
                    value={newProject.description}
                    onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                    data-testid="input-project-description"
                  />
                </div>
              )}

              <Button 
                onClick={handleCreateProject} 
                className="w-full"
                disabled={!newProject.name}
                data-testid="button-save-project"
              >
                Create Project
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-primary">{activeProjects.length}</p>
            <p className="text-sm text-muted-foreground">Active</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-blue-600">{projects.filter(p => p.status === 'planning').length}</p>
            <p className="text-sm text-muted-foreground">Planning</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-purple-600">{completedProjects.length}</p>
            <p className="text-sm text-muted-foreground">Completed</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-3xl font-bold text-muted-foreground">
              {projects.reduce((acc, p) => acc + p.tasks.length, 0)}
            </p>
            <p className="text-sm text-muted-foreground">Total Tasks</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="active" className="space-y-4">
        <TabsList>
          <TabsTrigger value="active" data-testid="tab-active">
            Active ({activeProjects.length})
          </TabsTrigger>
          <TabsTrigger value="all" data-testid="tab-all">
            All Projects ({projects.length})
          </TabsTrigger>
          <TabsTrigger value="templates" data-testid="tab-templates">
            Templates
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-4">
          {activeProjects.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No active projects</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Create a project to start tracking your goals
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {activeProjects.map((project) => (
                <Card key={project.id} data-testid={`card-project-${project.id}`}>
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <CardTitle className="text-lg">{project.name}</CardTitle>
                          <Badge className={getProjectStatusColor(project.status)}>
                            {project.status}
                          </Badge>
                        </div>
                        {project.description && (
                          <CardDescription className="mt-1">{project.description}</CardDescription>
                        )}
                      </div>
                      <div className="flex gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => updateProject(project.id, { 
                            status: project.status === 'active' ? 'paused' : 'active' 
                          })}
                          data-testid={`button-toggle-${project.id}`}
                        >
                          {project.status === 'active' ? (
                            <Pause className="h-4 w-4" />
                          ) : (
                            <Play className="h-4 w-4" />
                          )}
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteProject(project.id)}
                          data-testid={`button-delete-${project.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Progress</span>
                        <span className="font-medium">{getProjectProgress(project)}%</span>
                      </div>
                      <Progress value={getProjectProgress(project)} className="h-2" />
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Tasks ({project.tasks.length})</span>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelectedProject(project);
                            setShowTaskDialog(true);
                          }}
                          data-testid={`button-add-task-${project.id}`}
                        >
                          <Plus className="h-4 w-4 mr-1" />
                          Add Task
                        </Button>
                      </div>

                      {project.tasks.length > 0 && (
                        <div className="space-y-1">
                          {project.tasks.slice(0, 5).map((task) => {
                            const StatusIcon = getStatusIcon(task.status);
                            return (
                              <div 
                                key={task.id} 
                                className="flex items-center gap-3 p-2 bg-muted/50 rounded-md"
                                data-testid={`task-${task.id}`}
                              >
                                <Checkbox
                                  checked={task.status === 'completed'}
                                  onCheckedChange={(checked) => {
                                    updateTask(project.id, task.id, {
                                      status: checked ? 'completed' : 'pending'
                                    });
                                  }}
                                  data-testid={`checkbox-task-${task.id}`}
                                />
                                <span className={`flex-1 text-sm ${task.status === 'completed' ? 'line-through text-muted-foreground' : ''}`}>
                                  {task.title}
                                </span>
                                <div className="flex items-center gap-2">
                                  {task.energyRequired && (
                                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                      <Battery className="h-3 w-3" />
                                      {task.energyRequired}
                                    </div>
                                  )}
                                  {task.sensoryLoad && (
                                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                      <Brain className="h-3 w-3" />
                                      {task.sensoryLoad}
                                    </div>
                                  )}
                                  <Badge className={getPriorityBadge(task.priority)}>
                                    {task.priority}
                                  </Badge>
                                </div>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-6 w-6"
                                  onClick={() => deleteTask(project.id, task.id)}
                                  data-testid={`button-delete-task-${task.id}`}
                                >
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              </div>
                            );
                          })}
                          {project.tasks.length > 5 && (
                            <p className="text-xs text-muted-foreground text-center py-1">
                              +{project.tasks.length - 5} more tasks
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="all" className="space-y-4">
          {projects.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <FolderKanban className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No projects yet</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {projects.map((project) => (
                <Card key={project.id} className="hover-elevate" data-testid={`card-all-project-${project.id}`}>
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-base">{project.name}</CardTitle>
                      <Badge className={getProjectStatusColor(project.status)}>
                        {project.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <Progress value={getProjectProgress(project)} className="h-2" />
                      <div className="flex items-center justify-between text-sm text-muted-foreground">
                        <span>{project.tasks.filter(t => t.status === 'completed').length}/{project.tasks.length} tasks</span>
                        <span>{format(new Date(project.createdAt), 'MMM d, yyyy')}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="templates" className="space-y-4">
          <p className="text-muted-foreground">
            Pre-built project structures for common life transitions
          </p>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {defaultTemplates.map((template, index) => (
              <Card key={index} className="hover-elevate" data-testid={`card-template-${index}`}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">{template.name}</CardTitle>
                  <CardDescription>{template.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <CheckCircle2 className="h-4 w-4" />
                        {template.defaultTasks.length} tasks
                      </div>
                      <div className="flex items-center gap-1">
                        <Flag className="h-4 w-4" />
                        {template.defaultMilestones.length} milestones
                      </div>
                    </div>
                    {template.estimatedDays && (
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Calendar className="h-4 w-4" />
                        ~{template.estimatedDays} days
                      </div>
                    )}
                    <Button
                      className="w-full"
                      variant="outline"
                      onClick={() => {
                        setSelectedTemplate(template.name);
                        setShowCreateDialog(true);
                      }}
                      data-testid={`button-use-template-${index}`}
                    >
                      Use Template
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={showTaskDialog} onOpenChange={setShowTaskDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Task</DialogTitle>
            <DialogDescription>
              Add a new task to "{selectedProject?.name}"
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="task-title">Task Title</Label>
              <Input
                id="task-title"
                placeholder="What needs to be done?"
                value={newTask.title}
                onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                data-testid="input-task-title"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="task-description">Description (optional)</Label>
              <Textarea
                id="task-description"
                placeholder="Any additional details..."
                value={newTask.description}
                onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                data-testid="input-task-description"
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Priority</Label>
                <Select value={newTask.priority} onValueChange={(v) => setNewTask({ ...newTask, priority: v as ProjectTask['priority'] })}>
                  <SelectTrigger data-testid="select-priority">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Energy (1-5)</Label>
                <Select 
                  value={String(newTask.energyRequired)} 
                  onValueChange={(v) => setNewTask({ ...newTask, energyRequired: parseInt(v) as ProjectTask['energyRequired'] })}
                >
                  <SelectTrigger data-testid="select-energy">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[1, 2, 3, 4, 5].map(n => (
                      <SelectItem key={n} value={String(n)}>{n}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Sensory (1-5)</Label>
                <Select 
                  value={String(newTask.sensoryLoad)} 
                  onValueChange={(v) => setNewTask({ ...newTask, sensoryLoad: parseInt(v) as ProjectTask['sensoryLoad'] })}
                >
                  <SelectTrigger data-testid="select-sensory">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {[1, 2, 3, 4, 5].map(n => (
                      <SelectItem key={n} value={String(n)}>{n}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button 
              onClick={handleAddTask} 
              className="w-full"
              disabled={!newTask.title}
              data-testid="button-save-task"
            >
              Add Task
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Card className="bg-muted/50">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Sparkles className="h-4 w-4" />
            ND-Friendly Project Tips
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• Break tasks into small, manageable pieces</li>
            <li>• Use energy and sensory ratings to match tasks to your capacity</li>
            <li>• It's okay to pause projects - progress isn't linear</li>
            <li>• Celebrate small wins along the way</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
