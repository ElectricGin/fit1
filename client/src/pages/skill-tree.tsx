import { useState, useMemo, useRef, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { 
  Dumbbell, Heart, Zap, Wind, Activity, Lock, CheckCircle, 
  Star, Target, CalendarPlus, ChevronRight, X, Info
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar } from "@/components/ui/calendar";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { 
  Dialog, DialogContent, DialogDescription, DialogFooter, 
  DialogHeader, DialogTitle 
} from "@/components/ui/dialog";
import { 
  Sheet, SheetContent, SheetDescription, SheetHeader, 
  SheetTitle 
} from "@/components/ui/sheet";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { SkillTreeNode, UserSkillProgress, Exercise } from "@shared/schema";

interface SkillNodeWithProgress extends SkillTreeNode {
  progress?: UserSkillProgress;
  exercise?: Exercise;
}

const categoryConfig = {
  strength: { icon: Dumbbell, color: "text-red-500", bg: "bg-red-500/10", stroke: "#ef4444", fill: "rgba(239, 68, 68, 0.1)" },
  cardio: { icon: Heart, color: "text-pink-500", bg: "bg-pink-500/10", stroke: "#ec4899", fill: "rgba(236, 72, 153, 0.1)" },
  mobility: { icon: Wind, color: "text-blue-500", bg: "bg-blue-500/10", stroke: "#3b82f6", fill: "rgba(59, 130, 246, 0.1)" },
  flexibility: { icon: Activity, color: "text-purple-500", bg: "bg-purple-500/10", stroke: "#a855f7", fill: "rgba(168, 85, 247, 0.1)" },
  balance: { icon: Zap, color: "text-yellow-500", bg: "bg-yellow-500/10", stroke: "#eab308", fill: "rgba(234, 179, 8, 0.1)" },
};

const NODE_RADIUS = 32;
const CANVAS_PADDING = 60;
const NODE_SPACING_X = 120;
const NODE_SPACING_Y = 100;

function calculateNodePositions(nodes: SkillNodeWithProgress[]) {
  const nodesByLevel: Record<number, SkillNodeWithProgress[]> = {};
  nodes.forEach(node => {
    const level = node.level || 1;
    if (!nodesByLevel[level]) nodesByLevel[level] = [];
    nodesByLevel[level].push(node);
  });

  const levels = Object.keys(nodesByLevel).map(Number).sort((a, b) => a - b);
  const positionedNodes: (SkillNodeWithProgress & { x: number; y: number })[] = [];

  levels.forEach((level, levelIndex) => {
    const nodesAtLevel = nodesByLevel[level];
    nodesAtLevel.forEach((node, nodeIndex) => {
      let x: number, y: number;
      
      // Only use explicit positions if at least one coordinate is non-zero
      const hasExplicitPosition = (node.positionX !== null && node.positionX !== undefined && node.positionX > 0) ||
                                  (node.positionY !== null && node.positionY !== undefined && node.positionY > 0);
      
      if (hasExplicitPosition) {
        x = (node.positionX || 0) + CANVAS_PADDING;
        y = (node.positionY || 0) + CANVAS_PADDING;
      } else {
        // Calculate positions dynamically based on level and index
        const totalWidth = (nodesAtLevel.length - 1) * NODE_SPACING_X;
        const startX = CANVAS_PADDING + 200;
        x = startX + nodeIndex * NODE_SPACING_X - totalWidth / 2;
        y = CANVAS_PADDING + levelIndex * NODE_SPACING_Y;
      }
      
      positionedNodes.push({ ...node, x, y });
    });
  });

  return positionedNodes;
}

function SkillTreeCanvas({ 
  nodes, 
  onNodeClick,
  selectedNodeId 
}: { 
  nodes: SkillNodeWithProgress[];
  onNodeClick: (node: SkillNodeWithProgress) => void;
  selectedNodeId?: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  
  const { canvasWidth, canvasHeight, scaledNodes } = useMemo(() => {
    if (nodes.length === 0) {
      return { canvasWidth: 600, canvasHeight: 400, scaledNodes: [] };
    }

    const positionedNodes = calculateNodePositions(nodes);
    
    const maxX = Math.max(...positionedNodes.map(n => n.x));
    const maxY = Math.max(...positionedNodes.map(n => n.y));
    
    const width = Math.max(600, maxX + CANVAS_PADDING * 2);
    const height = Math.max(500, maxY + CANVAS_PADDING * 2);

    return { canvasWidth: width, canvasHeight: height, scaledNodes: positionedNodes };
  }, [nodes]);

  const connections = useMemo(() => {
    return scaledNodes
      .filter(node => node.parentNodeId)
      .map(node => {
        const parent = scaledNodes.find(n => n.id === node.parentNodeId);
        if (!parent) return null;
        return {
          id: `${parent.id}-${node.id}`,
          x1: parent.x,
          y1: parent.y,
          x2: node.x,
          y2: node.y,
          parentUnlocked: parent.progress?.isUnlocked ?? parent.level === 1,
          childUnlocked: node.progress?.isUnlocked ?? node.level === 1,
        };
      })
      .filter(Boolean);
  }, [scaledNodes]);

  return (
    <div ref={containerRef} className="relative overflow-auto bg-muted/30 rounded-lg border">
      <ScrollArea className="h-[500px]">
        <svg 
          width={canvasWidth} 
          height={canvasHeight}
          className="min-w-full"
        >
          <defs>
            <marker
              id="arrowhead"
              markerWidth="10"
              markerHeight="7"
              refX="9"
              refY="3.5"
              orient="auto"
            >
              <polygon 
                points="0 0, 10 3.5, 0 7" 
                className="fill-muted-foreground/40"
              />
            </marker>
            <marker
              id="arrowhead-active"
              markerWidth="10"
              markerHeight="7"
              refX="9"
              refY="3.5"
              orient="auto"
            >
              <polygon 
                points="0 0, 10 3.5, 0 7" 
                className="fill-primary"
              />
            </marker>
          </defs>

          {connections.map((conn) => {
            if (!conn) return null;
            const isActive = conn.parentUnlocked;
            const dx = conn.x2 - conn.x1;
            const dy = conn.y2 - conn.y1;
            const len = Math.sqrt(dx * dx + dy * dy);
            if (len === 0) return null;
            const offsetX = (dx / len) * NODE_RADIUS;
            const offsetY = (dy / len) * NODE_RADIUS;
            
            return (
              <line
                key={conn.id}
                x1={conn.x1 + offsetX}
                y1={conn.y1 + offsetY}
                x2={conn.x2 - offsetX}
                y2={conn.y2 - offsetY}
                stroke={isActive ? "hsl(var(--primary))" : "hsl(var(--muted-foreground) / 0.3)"}
                strokeWidth={2}
                strokeDasharray={isActive ? "0" : "5,5"}
                markerEnd={isActive ? "url(#arrowhead-active)" : "url(#arrowhead)"}
              />
            );
          })}

          {scaledNodes.map((node) => {
            const config = categoryConfig[node.category as keyof typeof categoryConfig] || categoryConfig.strength;
            const Icon = config.icon;
            const isUnlocked = node.progress?.isUnlocked ?? node.level === 1;
            const isCompleted = !!node.progress?.completedAt;
            const isSelected = node.id === selectedNodeId;
            const isFundamental = node.isFundamental;
            const isTargetSkill = node.isTargetSkill;
            const xpProgress = ((node.progress?.xpEarned || 0) / (node.xpRequired || 1)) * 100;

            let strokeColor = "hsl(var(--border))";
            let strokeWidth = 2;
            
            if (isCompleted) {
              strokeColor = "hsl(var(--primary))";
              strokeWidth = 3;
            } else if (isFundamental) {
              strokeColor = "#d946ef"; 
              strokeWidth = 3;
            } else if (isTargetSkill) {
              strokeColor = "#84cc16"; 
              strokeWidth = 3;
            } else if (isSelected) {
              strokeColor = "hsl(var(--primary))";
              strokeWidth = 3;
            }

            return (
              <g 
                key={node.id}
                className={`cursor-pointer ${!isUnlocked ? 'opacity-50' : ''}`}
                onClick={() => onNodeClick(node)}
                data-testid={`skill-node-${node.id}`}
                style={{ transition: 'opacity 0.2s ease' }}
              >
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={NODE_RADIUS}
                  fill={isUnlocked ? "hsl(var(--card))" : "hsl(var(--muted))"}
                  stroke={strokeColor}
                  strokeWidth={strokeWidth}
                  className={isUnlocked ? 'hover:brightness-110' : ''}
                />
                
                {isUnlocked && !isCompleted && xpProgress > 0 && (
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={NODE_RADIUS + 4}
                    fill="none"
                    stroke="hsl(var(--primary))"
                    strokeWidth={3}
                    strokeDasharray={`${(xpProgress / 100) * (2 * Math.PI * (NODE_RADIUS + 4))} ${2 * Math.PI * (NODE_RADIUS + 4)}`}
                    strokeLinecap="round"
                    transform={`rotate(-90 ${node.x} ${node.y})`}
                  />
                )}

                <foreignObject
                  x={node.x - 16}
                  y={node.y - 16}
                  width={32}
                  height={32}
                >
                  <div className="w-full h-full flex items-center justify-center">
                    {isCompleted ? (
                      <CheckCircle className="w-6 h-6 text-primary" />
                    ) : !isUnlocked ? (
                      <Lock className="w-5 h-5 text-muted-foreground" />
                    ) : (
                      <Icon className={`w-6 h-6 ${config.color}`} />
                    )}
                  </div>
                </foreignObject>

                <text
                  x={node.x}
                  y={node.y + NODE_RADIUS + 16}
                  textAnchor="middle"
                  className="text-xs fill-foreground font-medium"
                  style={{ fontSize: '11px' }}
                >
                  {node.name.length > 12 ? node.name.substring(0, 12) + '...' : node.name}
                </text>
              </g>
            );
          })}
        </svg>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
    </div>
  );
}

function ProgressionPath({ 
  currentNode, 
  allNodes,
  onNodeClick
}: { 
  currentNode: SkillNodeWithProgress;
  allNodes: SkillNodeWithProgress[];
  onNodeClick: (node: SkillNodeWithProgress) => void;
}) {
  const progression = useMemo(() => {
    const path: SkillNodeWithProgress[] = [];
    
    let current: SkillNodeWithProgress | undefined = currentNode;
    const ancestors: SkillNodeWithProgress[] = [];
    while (current?.parentNodeId) {
      const parent = allNodes.find(n => n.id === current!.parentNodeId);
      if (parent) {
        ancestors.unshift(parent);
        current = parent;
      } else break;
    }
    
    const descendants: SkillNodeWithProgress[] = [];
    const children = allNodes.filter(n => n.parentNodeId === currentNode.id);
    if (children.length > 0) {
      descendants.push(children[0]);
      let nextChild = allNodes.find(n => n.parentNodeId === children[0].id);
      while (nextChild) {
        descendants.push(nextChild);
        const next = allNodes.find(n => n.parentNodeId === nextChild!.id);
        nextChild = next;
      }
    }

    return [...ancestors.slice(-2), currentNode, ...descendants.slice(0, 2)];
  }, [currentNode, allNodes]);

  if (progression.length <= 1) return null;

  return (
    <div className="p-4 bg-muted/30 rounded-lg">
      <h4 className="text-sm font-medium mb-3 flex items-center gap-2">
        <Target className="w-4 h-4" />
        Progression Path
      </h4>
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {progression.map((node, index) => {
          const config = categoryConfig[node.category as keyof typeof categoryConfig] || categoryConfig.strength;
          const Icon = config.icon;
          const isCurrentNode = node.id === currentNode.id;
          const isCompleted = !!node.progress?.completedAt;
          const isUnlocked = node.progress?.isUnlocked ?? node.level === 1;

          return (
            <div key={node.id} className="flex items-center gap-2">
              <div 
                className={`flex flex-col items-center cursor-pointer ${!isUnlocked ? 'opacity-50' : ''}`}
                onClick={() => onNodeClick(node)}
              >
                <div className={`
                  w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all
                  ${isCurrentNode 
                    ? 'border-primary bg-primary/10 ring-2 ring-primary ring-offset-2' 
                    : isCompleted 
                      ? 'border-primary bg-primary/5' 
                      : 'border-border bg-card'
                  }
                `}>
                  {isCompleted ? (
                    <CheckCircle className="w-5 h-5 text-primary" />
                  ) : !isUnlocked ? (
                    <Lock className="w-4 h-4 text-muted-foreground" />
                  ) : (
                    <Icon className={`w-5 h-5 ${config.color}`} />
                  )}
                </div>
                <span className={`text-xs mt-1 text-center max-w-[60px] truncate ${isCurrentNode ? 'font-medium' : 'text-muted-foreground'}`}>
                  {node.name}
                </span>
                <span className="text-[10px] text-muted-foreground">
                  {isCompleted ? 'Mastered' : isCurrentNode ? 'Current' : isUnlocked ? 'Next' : 'Locked'}
                </span>
              </div>
              {index < progression.length - 1 && (
                <ChevronRight className="w-5 h-5 text-muted-foreground flex-shrink-0" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SkillDetailsSheet({ 
  node, 
  allNodes,
  onClose,
  onAddToCalendar,
  onNodeClick
}: { 
  node: SkillNodeWithProgress | null;
  allNodes: SkillNodeWithProgress[];
  onClose: () => void;
  onAddToCalendar: (node: SkillNodeWithProgress) => void;
  onNodeClick: (node: SkillNodeWithProgress) => void;
}) {
  if (!node) return null;

  const config = categoryConfig[node.category as keyof typeof categoryConfig] || categoryConfig.strength;
  const Icon = config.icon;
  const isUnlocked = node.progress?.isUnlocked ?? node.level === 1;
  const isCompleted = !!node.progress?.completedAt;
  const xpProgress = ((node.progress?.xpEarned || 0) / (node.xpRequired || 1)) * 100;

  return (
    <Sheet open={!!node} onOpenChange={() => onClose()}>
      <SheetContent className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader>
          <div className="flex items-start gap-4">
            <div className={`w-16 h-16 rounded-full ${config.bg} flex items-center justify-center border-2 ${isCompleted ? 'border-primary' : 'border-transparent'}`}>
              {isCompleted ? (
                <CheckCircle className={`w-8 h-8 text-primary`} />
              ) : (
                <Icon className={`w-8 h-8 ${config.color}`} />
              )}
            </div>
            <div className="flex-1">
              <SheetTitle className="text-xl">{node.name}</SheetTitle>
              <SheetDescription className="flex items-center gap-2 mt-1">
                <Badge variant="outline">Level {node.level}</Badge>
                <Badge variant="outline" className="capitalize">{node.category}</Badge>
                {node.isFundamental && <Badge className="bg-fuchsia-500">Fundamental</Badge>}
                {node.isTargetSkill && <Badge className="bg-lime-500">Target Skill</Badge>}
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        <div className="space-y-6 mt-6">
          {node.description && (
            <p className="text-muted-foreground">{node.description}</p>
          )}

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="font-medium">Progress</span>
              <span className="text-muted-foreground">
                {node.progress?.xpEarned || 0} / {node.xpRequired} XP
              </span>
            </div>
            <Progress value={xpProgress} className="h-2" />
          </div>

          <ProgressionPath 
            currentNode={node} 
            allNodes={allNodes}
            onNodeClick={onNodeClick}
          />

          {node.exercise && (
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Info className="w-4 h-4 text-primary" />
                <h4 className="font-medium">How to Perform</h4>
              </div>
              
              {node.exercise.instructions && (
                <div className="bg-muted/50 rounded-lg p-4">
                  <pre className="text-sm whitespace-pre-wrap font-sans text-muted-foreground">
                    {node.exercise.instructions}
                  </pre>
                </div>
              )}

              {node.exercise.muscleGroups && node.exercise.muscleGroups.length > 0 && (
                <div className="space-y-2">
                  <h5 className="text-sm font-medium">Target Muscles</h5>
                  <div className="flex flex-wrap gap-1">
                    {node.exercise.muscleGroups.map((muscle, i) => (
                      <Badge key={i} variant="secondary" className="text-xs capitalize">
                        {muscle.replace('_', ' ')}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {node.exercise.difficulty && (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">Difficulty:</span>
                  <Badge 
                    variant="outline" 
                    className={`capitalize ${
                      node.exercise.difficulty === 'beginner' ? 'border-green-500 text-green-600' :
                      node.exercise.difficulty === 'intermediate' ? 'border-yellow-500 text-yellow-600' :
                      'border-red-500 text-red-600'
                    }`}
                  >
                    {node.exercise.difficulty}
                  </Badge>
                </div>
              )}
            </div>
          )}

          {isUnlocked && !isCompleted && (
            <div className="space-y-2 pt-4">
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
            <div className="text-center py-6 text-muted-foreground">
              <Lock className="w-8 h-8 mx-auto mb-2" />
              <p>Complete prerequisite skills to unlock</p>
            </div>
          )}

          {isCompleted && (
            <div className="space-y-3 pt-4">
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
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

export default function SkillTreePage() {
  const [selectedNode, setSelectedNode] = useState<SkillNodeWithProgress | null>(null);
  const [activeCategory, setActiveCategory] = useState("strength");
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

  const handleNodeClick = (node: SkillNodeWithProgress) => {
    setSelectedNode(node);
  };

  const categories = ["strength", "cardio", "mobility", "flexibility", "balance"];

  const filteredNodes = skillNodes.filter(n => n.category === activeCategory);

  const masteredCount = skillNodes.filter(n => n.progress?.completedAt).length;

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-[500px]" />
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
            {masteredCount} / {skillNodes.length} Mastered
          </span>
        </div>
      </div>

      <div className="mb-4 flex items-center gap-4 text-sm text-muted-foreground">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full border-2 border-fuchsia-500" />
          <span>Fundamental Skills</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full border-2 border-lime-500" />
          <span>Target Skills</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full border-2 border-primary" />
          <span>Completed</span>
        </div>
      </div>

      <Tabs value={activeCategory} onValueChange={setActiveCategory} className="mb-6">
        <TabsList>
          {categories.map((cat) => {
            const config = categoryConfig[cat as keyof typeof categoryConfig];
            const Icon = config.icon;
            const categoryNodes = skillNodes.filter(n => n.category === cat);
            const categoryMastered = categoryNodes.filter(n => n.progress?.completedAt).length;
            
            return (
              <TabsTrigger 
                key={cat} 
                value={cat} 
                className="capitalize gap-2"
                data-testid={`tab-${cat}`}
              >
                <Icon className={`w-4 h-4 ${config.color}`} />
                {cat}
                <Badge variant="secondary" className="ml-1 text-xs">
                  {categoryMastered}/{categoryNodes.length}
                </Badge>
              </TabsTrigger>
            );
          })}
        </TabsList>
      </Tabs>

      {filteredNodes.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Activity className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No skills available in this category</p>
          </CardContent>
        </Card>
      ) : (
        <SkillTreeCanvas 
          nodes={filteredNodes}
          onNodeClick={handleNodeClick}
          selectedNodeId={selectedNode?.id}
        />
      )}

      <SkillDetailsSheet 
        node={selectedNode}
        allNodes={skillNodes}
        onClose={() => setSelectedNode(null)}
        onAddToCalendar={handleAddToCalendar}
        onNodeClick={handleNodeClick}
      />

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
