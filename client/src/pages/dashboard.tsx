import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { 
  Activity, Calendar, MessageSquare, Camera, Flame, Target, 
  Dumbbell, Apple, TrendingUp, ArrowRight, Clock, Zap,
  ChevronRight, BarChart3
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/lib/auth-context";
import type { WorkoutSchedule, NutritionLog, Profile } from "@shared/schema";

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function GreetingBanner({ 
  profile, 
  stats 
}: { 
  profile: Profile | null; 
  stats: { workoutsCompleted: number; streakDays: number; totalCaloriesBurned: number } | undefined;
}) {
  return (
    <div className="relative overflow-hidden rounded-md gradient-primary p-6">
      <div className="relative z-10">
        <p className="text-white/70 text-sm font-medium">{getGreeting()}</p>
        <h1 className="text-white text-2xl font-bold mt-1" data-testid="text-dashboard-title">
          Ready to train?
        </h1>
        <div className="flex items-center gap-4 mt-4">
          <div className="flex items-center gap-2 text-white/90">
            <Flame className="w-4 h-4" />
            <span className="text-sm font-medium" data-testid="text-streak">{stats?.streakDays || 0} day streak</span>
          </div>
          <div className="flex items-center gap-2 text-white/90">
            <Zap className="w-4 h-4" />
            <span className="text-sm font-medium" data-testid="text-calories-burned">{stats?.totalCaloriesBurned || 0} cal burned</span>
          </div>
        </div>
      </div>
      <div className="absolute -right-8 -bottom-8 w-40 h-40 rounded-full bg-white/5" />
      <div className="absolute -right-4 -top-4 w-24 h-24 rounded-full bg-white/5" />
    </div>
  );
}

function MetricItem({ 
  icon: Icon, 
  label, 
  value, 
  iconClassName 
}: { 
  icon: React.ElementType; 
  label: string; 
  value: string | number; 
  iconClassName?: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <div className={`w-9 h-9 rounded-md flex items-center justify-center ${iconClassName || "bg-primary/10 text-primary"}`}>
        <Icon className="w-4 h-4" />
      </div>
      <div>
        <p className="text-lg font-bold leading-none" data-testid={`text-metric-${label.toLowerCase().replace(/\s/g, "-")}`}>{value}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
      </div>
    </div>
  );
}

function WeeklyStatsCard({ 
  stats 
}: { 
  stats: { workoutsCompleted: number; streakDays: number; totalCaloriesBurned: number } | undefined;
}) {
  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">This Week</CardTitle>
          <BarChart3 className="w-4 h-4 text-muted-foreground" />
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <MetricItem
          icon={Dumbbell}
          label="Workouts"
          value={stats?.workoutsCompleted || 0}
          iconClassName="bg-primary/10 text-primary"
        />
        <MetricItem
          icon={Flame}
          label="Calories burned"
          value={stats?.totalCaloriesBurned || 0}
          iconClassName="bg-orange-500/10 text-orange-500 dark:bg-orange-400/10 dark:text-orange-400"
        />
        <MetricItem
          icon={Activity}
          label="Active minutes"
          value={stats?.workoutsCompleted ? stats.workoutsCompleted * 30 : 0}
          iconClassName="bg-cyan-500/10 text-cyan-500 dark:bg-cyan-400/10 dark:text-cyan-400"
        />
        <MetricItem
          icon={Target}
          label="Goal progress"
          value="75%"
          iconClassName="bg-violet-500/10 text-violet-500 dark:bg-violet-400/10 dark:text-violet-400"
        />
      </CardContent>
    </Card>
  );
}

function TodayWorkoutCard({ workout }: { workout: WorkoutSchedule | null }) {
  if (!workout) {
    return (
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Today's Workout</CardTitle>
            <Dumbbell className="w-4 h-4 text-muted-foreground" />
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-center py-6">
            <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-3">
              <Calendar className="w-6 h-6 text-muted-foreground" />
            </div>
            <p className="text-sm text-muted-foreground mb-4">No workout scheduled</p>
            <Button size="sm" asChild data-testid="button-schedule-workout">
              <Link href="/calendar">Schedule one</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Today's Workout</CardTitle>
          {workout.isCompleted ? (
            <Badge variant="secondary" className="text-xs">Done</Badge>
          ) : (
            <Dumbbell className="w-4 h-4 text-muted-foreground" />
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div>
          <h3 className="font-semibold" data-testid="text-workout-title">{workout.title}</h3>
          <p className="text-sm text-muted-foreground" data-testid="text-workout-description">{workout.description}</p>
        </div>
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            {workout.duration} min
          </span>
          <span className="flex items-center gap-1">
            <Zap className="w-3.5 h-3.5" />
            {workout.workoutType}
          </span>
        </div>
        {!workout.isCompleted && (
          <Button className="w-full" size="sm" data-testid="button-start-workout">
            Start Workout
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

function NutritionCard({ 
  profile, 
  todayLogs 
}: { 
  profile: Profile | null; 
  todayLogs: NutritionLog[];
}) {
  const totalCalories = todayLogs.reduce((sum, log) => sum + (log.calories || 0), 0);
  const totalProtein = todayLogs.reduce((sum, log) => sum + (log.protein || 0), 0);
  const totalCarbs = todayLogs.reduce((sum, log) => sum + (log.carbs || 0), 0);
  const totalFat = todayLogs.reduce((sum, log) => sum + (log.fat || 0), 0);

  const calorieTarget = profile?.dailyCalorieTarget || 2000;
  const proteinTarget = profile?.proteinTarget || 150;

  const calorieProgress = Math.min((totalCalories / calorieTarget) * 100, 100);

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">Nutrition</CardTitle>
          <Button variant="ghost" size="icon" asChild data-testid="link-nutrition">
            <Link href="/nutrition">
              <ChevronRight className="w-4 h-4" />
            </Link>
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <div className="flex justify-between mb-1.5">
            <span className="text-xs text-muted-foreground">Calories</span>
            <span className="text-xs font-medium" data-testid="text-calories-total">{totalCalories} / {calorieTarget}</span>
          </div>
          <Progress value={calorieProgress} className="h-1.5" />
        </div>
        <div className="grid grid-cols-3 gap-3 text-center">
          <div>
            <p className="text-sm font-semibold" data-testid="text-protein">{Math.round(totalProtein)}g</p>
            <p className="text-xs text-muted-foreground">Protein</p>
          </div>
          <div>
            <p className="text-sm font-semibold">{Math.round(totalCarbs)}g</p>
            <p className="text-xs text-muted-foreground">Carbs</p>
          </div>
          <div>
            <p className="text-sm font-semibold">{Math.round(totalFat)}g</p>
            <p className="text-xs text-muted-foreground">Fat</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function QuickLinkCard({ 
  icon: Icon, 
  title, 
  description, 
  href, 
  testId 
}: { 
  icon: React.ElementType; 
  title: string; 
  description: string; 
  href: string; 
  testId: string;
}) {
  return (
    <Link href={href}>
      <Card className="hover-elevate cursor-pointer h-full" data-testid={testId}>
        <CardContent className="p-4 flex items-center gap-3">
          <div className="w-9 h-9 rounded-md bg-primary/10 text-primary flex items-center justify-center flex-shrink-0">
            <Icon className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium">{title}</p>
            <p className="text-xs text-muted-foreground truncate">{description}</p>
          </div>
          <ArrowRight className="w-4 h-4 text-muted-foreground ml-auto flex-shrink-0" />
        </CardContent>
      </Card>
    </Link>
  );
}

export default function DashboardPage() {
  const { profile } = useAuth();

  const { data: todayWorkout, isLoading: workoutLoading } = useQuery<WorkoutSchedule>({
    queryKey: ["/api/workouts/today"],
  });

  const { data: todayNutrition = [], isLoading: nutritionLoading } = useQuery<NutritionLog[]>({
    queryKey: ["/api/nutrition/today"],
  });

  const { data: stats } = useQuery<{
    workoutsCompleted: number;
    streakDays: number;
    totalCaloriesBurned: number;
  }>({
    queryKey: ["/api/stats/weekly"],
  });

  if (workoutLoading || nutritionLoading) {
    return (
      <div className="p-6 space-y-6 max-w-5xl mx-auto">
        <Skeleton className="h-32 rounded-md" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="lg:col-span-2 space-y-4">
            <Skeleton className="h-48" />
            <Skeleton className="h-48" />
          </div>
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto">
      <GreetingBanner profile={profile} stats={stats} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <TodayWorkoutCard workout={todayWorkout || null} />
          <NutritionCard profile={profile} todayLogs={todayNutrition} />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <QuickLinkCard
              icon={MessageSquare}
              title="AI Coach"
              description="Chat with your coach"
              href="/chat"
              testId="link-chat"
            />
            <QuickLinkCard
              icon={Camera}
              title="Body Scan"
              description="Analyze your progress"
              href="/body-scan"
              testId="link-body-scan"
            />
            <QuickLinkCard
              icon={TrendingUp}
              title="Progress"
              description="View your journey"
              href="/progress"
              testId="link-progress"
            />
          </div>
        </div>

        <div className="space-y-4">
          <WeeklyStatsCard stats={stats} />
        </div>
      </div>
    </div>
  );
}
