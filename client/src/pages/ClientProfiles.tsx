import { useState } from "react";
import { format } from "date-fns";
import { useClientProfiles, usePractitionerMode, useSubscription } from "@/hooks/use-data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { PaywallGate } from "@/components/PaywallGate";
import { Plus, User, Trash2, Eye, Clock, Heart, Info } from "lucide-react";
import { Link } from "wouter";

export default function ClientProfiles() {
  const { isPractitionerMode } = usePractitionerMode();
  const { canAccess } = useSubscription();
  const { profiles, addProfile, deleteProfile, selectProfile, activeProfileId } = useClientProfiles();
  
  if (!canAccess('practitioner_mode')) {
    return <PaywallGate featureId="practitioner_mode"><div /></PaywallGate>;
  }
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newNotes, setNewNotes] = useState("");

  const handleCreate = () => {
    if (!newName.trim()) return;
    addProfile(newName.trim(), newNotes.trim() || undefined);
    setNewName("");
    setNewNotes("");
    setIsCreateOpen(false);
  };

  if (!isPractitionerMode) {
    return (
      <div className="p-4 md:p-8 max-w-3xl mx-auto space-y-6 animate-in fade-in duration-500">
        <div className="text-center py-12">
          <User className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <h2 className="text-xl font-semibold mb-2">Practitioner Mode Required</h2>
          <p className="text-muted-foreground mb-4">
            Enable Practitioner Mode in Settings to access client profiles.
          </p>
          <Link href="/settings">
            <Button data-testid="button-go-settings">Go to Settings</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground" data-testid="text-page-title">
            Client Profiles
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage profiles for people you work with. Each profile has its own data.
          </p>
        </div>
        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2" data-testid="button-new-profile">
              <Plus className="w-4 h-4" />
              New Profile
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Profile</DialogTitle>
              <DialogDescription>
                Add a new profile to track patterns and insights separately.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="profile-name">Name or Identifier</Label>
                <Input
                  id="profile-name"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g., Client A, Alex, or a code"
                  className="h-12"
                  data-testid="input-profile-name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="profile-notes">Notes (optional)</Label>
                <Textarea
                  id="profile-notes"
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  placeholder="Any context or reminders..."
                  className="min-h-[80px]"
                  data-testid="input-profile-notes"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreate} disabled={!newName.trim()} data-testid="button-create-profile">
                Create Profile
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="border-amber-200 dark:border-amber-800 bg-amber-50/50 dark:bg-amber-950/30">
        <CardContent className="p-4 flex items-start gap-3">
          <Info className="w-5 h-5 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
          <div className="text-sm text-amber-700 dark:text-amber-300">
            <p className="font-medium mb-1">Self-Coaching & Collaboration Tool</p>
            <p className="text-xs opacity-80">
              This tool supports self-regulation awareness and collaborative conversations. 
              It is not intended for diagnosis or treatment. All data is stored locally on this device only.
            </p>
          </div>
        </CardContent>
      </Card>

      {profiles.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <User className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No Profiles Yet</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Create your first profile to start tracking patterns for someone you work with.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {profiles.map((profile) => (
            <Card 
              key={profile.id} 
              className={`transition-all ${
                activeProfileId === profile.id 
                  ? "ring-2 ring-primary ring-offset-2" 
                  : "hover:shadow-md"
              }`}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-10 h-10 rounded-full flex items-center justify-center text-white font-semibold"
                      style={{ backgroundColor: profile.color || "#3B82F6" }}
                    >
                      {profile.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <CardTitle className="text-lg" data-testid={`text-profile-name-${profile.id}`}>
                        {profile.name}
                      </CardTitle>
                      {activeProfileId === profile.id && (
                        <Badge variant="secondary" className="text-xs">Active</Badge>
                      )}
                    </div>
                  </div>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button size="icon" variant="ghost" className="text-muted-foreground hover:text-destructive">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Profile?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This will permanently delete "{profile.name}" and all associated data including 
                          their Operating Manual, cycle logs, experiments, and notes. This cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction 
                          onClick={() => deleteProfile(profile.id)}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          Delete Profile
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {profile.notes && (
                  <p className="text-sm text-muted-foreground line-clamp-2">{profile.notes}</p>
                )}
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Last: {format(new Date(profile.lastAccessed), "MMM d")}
                  </span>
                  <span className="flex items-center gap-1">
                    <Heart className="w-3 h-3" />
                    Created: {format(new Date(profile.createdAt), "MMM d")}
                  </span>
                </div>
                <div className="flex gap-2 pt-2">
                  <Link href={`/session/${profile.id}`} className="flex-1">
                    <Button 
                      variant="default" 
                      className="w-full gap-2"
                      onClick={() => selectProfile(profile.id)}
                      data-testid={`button-open-session-${profile.id}`}
                    >
                      <Eye className="w-4 h-4" />
                      Open Session
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
