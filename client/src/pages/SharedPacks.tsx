import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Plus, 
  Users, 
  Share2,
  History,
  Lock,
  Eye,
  Edit3,
  Trash2,
  UserPlus,
  Copy,
  Clock,
  Check,
  X,
  Package,
  RefreshCw
} from 'lucide-react';
import { useSharedPacks, SharedPack, CollaboratorRole } from '@/hooks/use-data';
import { format } from 'date-fns';

export default function SharedPacks() {
  const {
    sharedPacks,
    myPacks,
    collaboratingPacks,
    invites,
    createSharedPack,
    updateSharedPack,
    deleteSharedPack,
    addCollaborator,
    removeCollaborator,
    revertToVersion,
    createInvite,
    respondToInvite,
  } = useSharedPacks();

  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showInviteDialog, setShowInviteDialog] = useState(false);
  const [selectedPack, setSelectedPack] = useState<SharedPack | null>(null);
  const [showVersionDialog, setShowVersionDialog] = useState(false);
  const [newPack, setNewPack] = useState({
    name: '',
    description: '',
    type: 'protocol-pack' as SharedPack['type'],
  });
  const [newCollaborator, setNewCollaborator] = useState({
    name: '',
    email: '',
    role: 'viewer' as CollaboratorRole,
  });

  const handleCreatePack = () => {
    if (!newPack.name) return;

    createSharedPack({
      name: newPack.name,
      description: newPack.description,
      type: newPack.type,
      content: {},
      collaborators: [
        { id: 'owner', name: 'You', role: 'owner', addedAt: new Date() }
      ],
      isPublic: false,
      cloudSyncEnabled: false,
    });

    setNewPack({ name: '', description: '', type: 'protocol-pack' });
    setShowCreateDialog(false);
  };

  const handleAddCollaborator = () => {
    if (!selectedPack || !newCollaborator.name) return;

    addCollaborator(selectedPack.id, {
      name: newCollaborator.name,
      email: newCollaborator.email,
      role: newCollaborator.role,
    });

    setNewCollaborator({ name: '', email: '', role: 'viewer' });
    setShowInviteDialog(false);
  };

  const getRoleIcon = (role: CollaboratorRole) => {
    switch (role) {
      case 'owner': return Lock;
      case 'editor': return Edit3;
      case 'viewer': return Eye;
    }
  };

  const getRoleBadgeClass = (role: CollaboratorRole) => {
    switch (role) {
      case 'owner': return 'bg-purple-500/10 text-purple-700 dark:text-purple-400';
      case 'editor': return 'bg-blue-500/10 text-blue-700 dark:text-blue-400';
      case 'viewer': return 'bg-muted text-muted-foreground';
    }
  };

  const getTypeLabel = (type: SharedPack['type']) => {
    switch (type) {
      case 'protocol-pack': return 'Protocol Pack';
      case 'routine': return 'Routine';
      case 'template': return 'Template';
      case 'insight-collection': return 'Insight Collection';
    }
  };

  const pendingInvites = invites.filter(i => i.status === 'pending');

  return (
    <div className="container max-w-6xl mx-auto p-6 space-y-6 animate-in fade-in duration-500">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-semibold flex items-center gap-2" data-testid="text-page-title">
            <Users className="h-6 w-6 text-primary" />
            Shared Packs
          </h1>
          <p className="text-muted-foreground mt-1">
            Collaborate on packs, routines, and templates with trusted people
          </p>
        </div>

        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button data-testid="button-create-pack">
              <Plus className="h-4 w-4 mr-2" />
              Create Shared Pack
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Shared Pack</DialogTitle>
              <DialogDescription>
                Create a new pack that you can share with others
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label htmlFor="name">Pack Name</Label>
                <Input
                  id="name"
                  placeholder="e.g., My Regulation Toolkit"
                  value={newPack.name}
                  onChange={(e) => setNewPack({ ...newPack, name: e.target.value })}
                  data-testid="input-pack-name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description (optional)</Label>
                <Textarea
                  id="description"
                  placeholder="What's in this pack?"
                  value={newPack.description}
                  onChange={(e) => setNewPack({ ...newPack, description: e.target.value })}
                  data-testid="input-pack-description"
                />
              </div>

              <div className="space-y-2">
                <Label>Type</Label>
                <Select value={newPack.type} onValueChange={(v) => setNewPack({ ...newPack, type: v as SharedPack['type'] })}>
                  <SelectTrigger data-testid="select-pack-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="protocol-pack">Protocol Pack</SelectItem>
                    <SelectItem value="routine">Routine</SelectItem>
                    <SelectItem value="template">Template</SelectItem>
                    <SelectItem value="insight-collection">Insight Collection</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button 
                onClick={handleCreatePack} 
                className="w-full"
                disabled={!newPack.name}
                data-testid="button-save-pack"
              >
                Create Pack
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {pendingInvites.length > 0 && (
        <Card className="bg-blue-500/10 border-blue-500/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Share2 className="h-4 w-4" />
              Pending Invites ({pendingInvites.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {pendingInvites.map((invite) => (
                <div key={invite.id} className="flex items-center justify-between gap-4 p-3 bg-background rounded-md">
                  <div>
                    <p className="font-medium">{invite.packName}</p>
                    <p className="text-sm text-muted-foreground">
                      From {invite.fromName} as {invite.role}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => respondToInvite(invite.id, true)}
                      data-testid={`button-accept-${invite.id}`}
                    >
                      <Check className="h-4 w-4 mr-1" />
                      Accept
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => respondToInvite(invite.id, false)}
                      data-testid={`button-decline-${invite.id}`}
                    >
                      <X className="h-4 w-4 mr-1" />
                      Decline
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="my-packs" className="space-y-4">
        <TabsList>
          <TabsTrigger value="my-packs" data-testid="tab-my-packs">
            My Packs ({myPacks.length})
          </TabsTrigger>
          <TabsTrigger value="collaborating" data-testid="tab-collaborating">
            Collaborating ({collaboratingPacks.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="my-packs" className="space-y-4">
          {myPacks.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No shared packs yet</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Create a pack to share with trusted people
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {myPacks.map((pack) => (
                <Card key={pack.id} className="hover-elevate" data-testid={`card-pack-${pack.id}`}>
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <CardTitle className="text-base">{pack.name}</CardTitle>
                        {pack.description && (
                          <CardDescription className="mt-1">{pack.description}</CardDescription>
                        )}
                      </div>
                      <Badge variant="outline">{getTypeLabel(pack.type)}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Users className="h-4 w-4" />
                        {pack.collaborators.length} collaborator{pack.collaborators.length !== 1 ? 's' : ''}
                      </div>

                      <div className="flex flex-wrap gap-1">
                        {pack.collaborators.slice(0, 3).map((collab) => {
                          const Icon = getRoleIcon(collab.role);
                          return (
                            <Badge key={collab.id} className={getRoleBadgeClass(collab.role)}>
                              <Icon className="h-3 w-3 mr-1" />
                              {collab.name}
                            </Badge>
                          );
                        })}
                        {pack.collaborators.length > 3 && (
                          <Badge variant="outline">+{pack.collaborators.length - 3}</Badge>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-2">
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <History className="h-3 w-3" />
                          v{pack.currentVersion}
                        </div>
                        <div className="flex gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setSelectedPack(pack);
                              setShowVersionDialog(true);
                            }}
                            data-testid={`button-versions-${pack.id}`}
                          >
                            <RefreshCw className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setSelectedPack(pack);
                              setShowInviteDialog(true);
                            }}
                            data-testid={`button-invite-${pack.id}`}
                          >
                            <UserPlus className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              const code = createInvite(pack.id, 'viewer');
                              navigator.clipboard.writeText(`invite:${code}`);
                            }}
                            data-testid={`button-share-${pack.id}`}
                          >
                            <Copy className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => deleteSharedPack(pack.id)}
                            data-testid={`button-delete-${pack.id}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="collaborating" className="space-y-4">
          {collaboratingPacks.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Share2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Not collaborating on any packs</p>
                <p className="text-sm text-muted-foreground mt-1">
                  When someone shares a pack with you, it will appear here
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {collaboratingPacks.map((pack) => (
                <Card key={pack.id} data-testid={`card-collab-${pack.id}`}>
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <CardTitle className="text-base">{pack.name}</CardTitle>
                        {pack.description && (
                          <CardDescription className="mt-1">{pack.description}</CardDescription>
                        )}
                      </div>
                      <Badge variant="outline">{getTypeLabel(pack.type)}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Clock className="h-4 w-4" />
                      Updated {pack.updatedAt ? format(new Date(pack.updatedAt), 'MMM d, yyyy') : 'Never'}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={showInviteDialog} onOpenChange={setShowInviteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Collaborator</DialogTitle>
            <DialogDescription>
              Invite someone to collaborate on "{selectedPack?.name}"
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="collab-name">Name</Label>
              <Input
                id="collab-name"
                placeholder="Their name"
                value={newCollaborator.name}
                onChange={(e) => setNewCollaborator({ ...newCollaborator, name: e.target.value })}
                data-testid="input-collab-name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="collab-email">Email (optional)</Label>
              <Input
                id="collab-email"
                type="email"
                placeholder="their@email.com"
                value={newCollaborator.email}
                onChange={(e) => setNewCollaborator({ ...newCollaborator, email: e.target.value })}
                data-testid="input-collab-email"
              />
            </div>

            <div className="space-y-2">
              <Label>Permission Level</Label>
              <Select 
                value={newCollaborator.role} 
                onValueChange={(v) => setNewCollaborator({ ...newCollaborator, role: v as CollaboratorRole })}
              >
                <SelectTrigger data-testid="select-role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="viewer">
                    <div className="flex items-center gap-2">
                      <Eye className="h-4 w-4" />
                      Viewer - Can only view
                    </div>
                  </SelectItem>
                  <SelectItem value="editor">
                    <div className="flex items-center gap-2">
                      <Edit3 className="h-4 w-4" />
                      Editor - Can make changes
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button 
              onClick={handleAddCollaborator} 
              className="w-full"
              disabled={!newCollaborator.name}
              data-testid="button-add-collab"
            >
              Add Collaborator
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={showVersionDialog} onOpenChange={setShowVersionDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Version History</DialogTitle>
            <DialogDescription>
              "{selectedPack?.name}" - Version {selectedPack?.currentVersion}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2 mt-4 max-h-64 overflow-y-auto">
            {selectedPack?.versions.length === 0 ? (
              <p className="text-muted-foreground text-center py-4">No version history yet</p>
            ) : (
              selectedPack?.versions.slice().reverse().map((version) => (
                <div 
                  key={version.id} 
                  className="flex items-center justify-between p-3 bg-muted/50 rounded-md"
                >
                  <div>
                    <p className="font-medium">Version {version.version}</p>
                    <p className="text-sm text-muted-foreground">
                      {version.changes} • {format(new Date(version.createdAt), 'MMM d, h:mm a')}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      if (selectedPack) {
                        revertToVersion(selectedPack.id, version.id);
                        setShowVersionDialog(false);
                      }
                    }}
                    data-testid={`button-revert-${version.id}`}
                  >
                    Revert
                  </Button>
                </div>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>

      <Card className="bg-muted/50">
        <CardHeader>
          <CardTitle className="text-base">Local-Only by Default</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            All shared packs stay on your device unless you explicitly enable cloud sync.
            Share links work by exchanging data directly - your data never passes through external servers.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
