import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { 
  Dumbbell, Heart, Zap, Wind, Activity, Lock, CheckCircle, 
  ChevronRight, Star, Target, CalendarPlus, Play, ExternalLink, ListOrdered
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar } from "@/components/ui/calendar";
import { 
  Dialog, DialogContent, DialogDescription, DialogFooter, 
  DialogHeader, DialogTitle 
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { SkillTreeNode, UserSkillProgress, Exercise } from "@shared/schema";

interface SkillNodeWithProgress extends SkillTreeNode {
  progress?: UserSkillProgress;
  exercise?: Exercise;
}

function getYouTubeEmbedUrl(url: string): string | null {
  const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
  return match ? `https://www.youtube.com/embed/${match[1]}` : null;
}

const categoryConfig = {
  strength: { icon: Dumbbell, color: "text-red-500", bg: "bg-red-500/10" },
  cardio: { icon: Heart, color: "text-pink-500", bg: "bg-pink-500/10" },
  mobility: { icon: Wind, color: "text-blue-500", bg: "bg-blue-500/10" },
  flexibility: { icon: Activity, color: "text-purple-500", bg: "bg-purple-500/10" },
  balance: { icon: Zap, color: "text-yellow-500", bg: "bg-yellow-500/10" },
};

function SkillNode({ 
  node, 
  isUnlocked, 
  xpProgress, 
  onClick 
}: { 
  node: SkillNodeWithProgress;
  isUnlocked: boolean;
  xpProgress: number;
  onClick: () => void;
}) {
  const config = categoryConfig[node.category as keyof typeof categoryConfig] || categoryConfig.strength;
  const Icon = config.icon;
  const isCompleted = node.progress?.completedAt;

  return (
    <div
      className={`relative p-4 rounded-lg border cursor-pointer transition-all ${
        isCompleted 
          ? "bg-primary/5 border-primary" 
          : isUnlocked 
          ? "hover-elevate bg-card border-border" 
          : "bg-muted/50 border-muted opacity-60"
      }`}
      onClick={onClick}
      data-testid={`skill-node-${node.id}`}
    >
      {/* Status indicator */}
      <div className="absolute -top-2 -right-2">
        {isCompleted ? (
          <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center">
            <CheckCircle className="w-4 h-4 text-primary-foreground" />
          </div>
        ) : !isUnlocked ? (
          <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center">
            <Lock className="w-3 h-3 text-muted-foreground" />
          </div>
        ) : null}
      </div>

      {/* Icon */}
      <div className={`w-12 h-12 rounded-lg ${config.bg} flex items-center justify-center mb-3`}>
        <Icon className={`w-6 h-6 ${config.color}`} />
      </div>

      {/* Name and level */}
      <h3 className="font-medium text-sm mb-1">{node.name}</h3>
      <div className="flex items-center gap-2 mb-2">
        <Badge variant="outline" className="text-xs">
          Level {node.level}
        </Badge>
      </div>

      {/* XP Progress */}
      {isUnlocked && !isCompleted && (
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>{node.progress?.xpEarned || 0} XP</span>
            <span>{node.xpRequired} XP</span>
          </div>
          <Progress value={xpProgress} className="h-1" />
        </div>
      )}

      {isCompleted && (
        <p className="text-xs text-primary">Mastered!</p>
      )}
    </div>
  );
}

function SkillDetails({ 
  node, 
  onClose,
  onAddToCalendar
}: { 
  node: SkillNodeWithProgress | null; 
  onClose: () => void;
  onAddToCalendar: (node: SkillNodeWithProgress) => void;
}) {
  if (!node) return null;

  const config = categoryConfig[node.category as keyof typeof categoryConfig] || categoryConfig.strength;
  const Icon = config.icon;
  const isUnlocked = node.progress?.isUnlocked ?? node.level === 1;
  const isCompleted = node.progress?.completedAt;

  return (
    <Card className="sticky top-6">
      <CardHeader>
        <div className="flex items-start gap-4">
          <div className={`w-14 h-14 rounded-lg ${config.bg} flex items-center justify-center`}>
            <Icon className={`w-7 h-7 ${config.color}`} />
          </div>
          <div className="flex-1">
            <CardTitle>{node.name}</CardTitle>
            <CardDescription className="flex items-center gap-2 mt-1">
              <Badge variant="outline">Level {node.level}</Badge>
              <Badge variant="outline" className="capitalize">{node.category}</Badge>
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {node.description && (
          <p className="text-sm text-muted-foreground">{node.description}</p>
        )}

        {/* Progress */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Progress</span>
            <span className="text-muted-foreground">
              {node.progress?.xpEarned || 0} / {node.xpRequired} XP
            </span>
          </div>
          <Progress 
            value={((node.progress?.xpEarned || 0) / (node.xpRequired || 1)) * 100} 
            className="h-2"
          />
        </div>

        {/* Exercise details */}
        {node.exercise && (
          <div className="space-y-3">
            <h4 className="font-medium text-sm">Exercise Details</h4>
            <div className="text-sm text-muted-foreground space-y-2">
              <p>{node.exercise.description}</p>
              {node.exercise.muscleGroups && (
                <div className="flex flex-wrap gap-1">
                  {node.exercise.muscleGroups.map((muscle, i) => (
                    <Badge key={i} variant="secondary" className="text-xs">
                      {muscle}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Video tutorial */}
        {node.exercise?.videoUrl && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Play className="w-4 h-4" />
              <h4 className="font-medium text-sm">Video Tutorial</h4>
            </div>
            {getYouTubeEmbedUrl(node.exercise.videoUrl) ? (
              <div className="relative w-full rounded-md overflow-hidden" style={{ paddingBottom: "56.25%" }}>
                <iframe
                  className="absolute inset-0 w-full h-full"
                  src={getYouTubeEmbedUrl(node.exercise.videoUrl)!}
                  title={`${node.name} tutorial`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  data-testid="video-tutorial-embed"
                />
              </div>
            ) : null}
            <Button
              variant="outline"
              size="sm"
              asChild
            >
              <a
                href={node.exercise.videoUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="link-video-tutorial"
              >
                <ExternalLink className="w-3.5 h-3.5 mr-1.5" />
                Watch on YouTube
              </a>
            </Button>
          </div>
        )}

        {/* Step-by-step instructions */}
        {node.exercise?.instructions && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <ListOrdered className="w-4 h-4" />
              <h4 className="font-medium text-sm">How to Perform</h4>
            </div>
            <ol className="text-sm text-muted-foreground space-y-1.5 list-decimal list-inside">
              {node.exercise.instructions.split('\n').filter(line => line.trim()).map((step, i) => (
                <li key={i} className="leading-relaxed" data-testid={`instruction-step-${i}`}>
                  {step.replace(/^\d+\.\s*/, '')}
                </li>
              ))}
            </ol>
          </div>
        )}

        {/* Action buttons */}
        {isUnlocked && !isCompleted && (
          <div className="space-y-2">
            <Button 
              className="w-full" 
              onClick={() => onAddToCalendar(node)}
              data-testid="button-add-to-calendar"
            >
              <CalendarPlus className="w-4 h-4 mr-2" />
              Add to Calendar
            </Button>
            <p className="text-xs text-muted-foreground text-center">
              Complete this exercise on the calendar to earn 25 XP
            </p>
          </div>
        )}

        {!isUnlocked && (
          <div className="text-center text-sm text-muted-foreground">
            <Lock className="w-5 h-5 mx-auto mb-2" />
            Complete prerequisite skills to unlock
          </div>
        )}

        {isCompleted && (
          <div className="space-y-3">
            <div className="text-center">
              <div className="inline-flex items-center gap-2 text-primary">
                <Star className="w-5 h-5 fill-current" />
                <span className="font-medium">Skill Mastered!</span>
              </div>
            </div>
            <Button 
              variant="outline"
              className="w-full" 
              onClick={() => onAddToCalendar(node)}
              data-testid="button-practice-again"
            >
              <CalendarPlus className="w-4 h-4 mr-2" />
              Practice Again
            </Button>
            <p className="text-xs text-muted-foreground text-center">
              Continue practicing to maintain your skills
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function SkillTreePage() {
  const [selectedNode, setSelectedNode] = useState<SkillNodeWithProgress | null>(null);
  const [activeCategory, setActiveCategory] = useState("all");
  const [scheduleDialogOpen, setScheduleDialogOpen] = useState(false);
  const [nodeToSchedule, setNodeToSchedule] = useState<SkillNodeWithProgress | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const { toast } = useToast();

  const { data: skillNodes = [], isLoading } = useQuery<SkillNodeWithProgress[]>({
    queryKey: ["/api/skill-tree"],
  });

  const scheduleMutation = useMutation({
    mutationFn: async ({ nodeId, date }: { nodeId: number; date: Date }) => {
      return apiRequest("POST", `/api/skill-tree/${nodeId}/schedule`, {
        date: date.toISOString(),
        xpReward: 25,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/workouts/schedule"] });
      toast({
        title: "Exercise scheduled!",
        description: `${nodeToSchedule?.name} has been added to your calendar. Complete it to earn 25 XP!`,
      });
      setScheduleDialogOpen(false);
      setNodeToSchedule(null);
    },
    onError: () => {
      toast({
        title: "Failed to schedule",
        description: "There was an error adding the exercise to your calendar.",
        variant: "destructive",
      });
    },
  });

  const handleAddToCalendar = (node: SkillNodeWithProgress) => {
    setNodeToSchedule(node);
    setSelectedDate(new Date());
    setScheduleDialogOpen(true);
  };

  const handleScheduleConfirm = () => {
    if (nodeToSchedule && selectedDate) {
      scheduleMutation.mutate({ nodeId: nodeToSchedule.id, date: selectedDate });
    }
  };

  const categories = ["all", "strength", "cardio", "mobility", "flexibility", "balance"];

  const filteredNodes = activeCategory === "all" 
    ? skillNodes 
    : skillNodes.filter(n => n.category === activeCategory);

  // Group by level
  const nodesByLevel: Record<number, SkillNodeWithProgress[]> = {};
  filteredNodes.forEach(node => {
    if (!nodesByLevel[node.level]) {
      nodesByLevel[node.level] = [];
    }
    nodesByLevel[node.level].push(node);
  });

  const levels = Object.keys(nodesByLevel).map(Number).sort((a, b) => a - b);

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-4 gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <Skeleton key={i} className="h-32" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-skill-tree-title">Skill Tree</h1>
          <p className="text-muted-foreground">
            Progress through exercises and unlock new skills
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Star className="w-5 h-5 text-yellow-500 fill-current" />
          <span className="font-semibold">
            {skillNodes.filter(n => n.progress?.completedAt).length} / {skillNodes.length} Mastered
          </span>
        </div>
      </div>

      {/* Category tabs */}
      <Tabs value={activeCategory} onValueChange={setActiveCategory} className="mb-6">
        <TabsList>
          {categories.map((cat) => (
            <TabsTrigger 
              key={cat} 
              value={cat} 
              className="capitalize"
              data-testid={`tab-${cat}`}
            >
              {cat}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Skill tree */}
        <div className="lg:col-span-2 space-y-8">
          {levels.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Activity className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No skills available in this category</p>
              </CardContent>
            </Card>
          ) : (
            levels.map((level) => (
              <div key={level}>
                <div className="flex items-center gap-2 mb-4">
                  <Badge variant="outline">Level {level}</Badge>
                  <div className="flex-1 border-t" />
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {nodesByLevel[level].map((node) => {
                    const isUnlocked = node.progress?.isUnlocked ?? level === 1;
                    const xpProgress = ((node.progress?.xpEarned || 0) / (node.xpRequired || 1)) * 100;
                    
                    return (
                      <SkillNode
                        key={node.id}
                        node={node}
                        isUnlocked={isUnlocked}
                        xpProgress={xpProgress}
                        onClick={() => setSelectedNode(node)}
                      />
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Details panel */}
        <div className="hidden lg:block">
          {selectedNode ? (
            <SkillDetails 
              node={selectedNode} 
              onClose={() => setSelectedNode(null)} 
              onAddToCalendar={handleAddToCalendar}
            />
          ) : (
            <Card>
              <CardContent className="py-12 text-center">
                <Target className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  Select a skill to view details
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>

      {/* Schedule Dialog */}
      <Dialog open={scheduleDialogOpen} onOpenChange={setScheduleDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Schedule Exercise</DialogTitle>
            <DialogDescription>
              Choose a date to add "{nodeToSchedule?.name}" to your calendar. 
              Complete it to earn 25 XP!
            </DialogDescription>
          </DialogHeader>
          
          <div className="flex justify-center py-4">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={setSelectedDate}
              disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
              className="rounded-md border"
              data-testid="schedule-calendar"
            />
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button 
              variant="outline" 
              onClick={() => setScheduleDialogOpen(false)}
              data-testid="button-cancel-schedule"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleScheduleConfirm}
              disabled={!selectedDate || scheduleMutation.isPending}
              data-testid="button-confirm-schedule"
            >
              {scheduleMutation.isPending ? "Scheduling..." : "Add to Calendar"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
