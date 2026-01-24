import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { 
  Activity, Calendar, MessageSquare, Camera, Flame, Target, 
  Dumbbell, Apple, TrendingUp, ChevronRight, Clock, Zap
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/lib/auth-context";
import type { WorkoutSchedule, NutritionLog, Profile } from "@shared/schema";

function StatCard({ 
  icon: Icon, 
  label, 
  value, 
  subtext, 
  color = "primary" 
}: { 
  icon: React.ElementType; 
  label: string; 
  value: string | number; 
  subtext?: string;
  color?: "primary" | "blue" | "orange" | "purple";
}) {
  const colorClasses = {
    primary: "bg-primary/10 text-primary",
    blue: "bg-blue-500/10 text-blue-500",
    orange: "bg-orange-500/10 text-orange-500",
    purple: "bg-purple-500/10 text-purple-500",
  };

  return (
    <Card>
      <CardContent className="p-4 flex items-center gap-4">
        <div className={`w-12 h-12 rounded-md flex items-center justify-center ${colorClasses[color]}`}>
          <Icon className="w-6 h-6" />
        </div>
        <div>
          <p className="text-2xl font-bold">{value}</p>
          <p className="text-sm text-muted-foreground">{label}</p>
          {subtext && <p className="text-xs text-muted-foreground">{subtext}</p>}
        </div>
      </CardContent>
    </Card>
  );
}

function TodayWorkoutCard({ workout }: { workout: WorkoutSchedule | null }) {
  if (!workout) {
    return (
      <Card className="col-span-2">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center gap-2">
            <Dumbbell className="w-5 h-5 text-primary" />
            Today's Workout
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
              <Calendar className="w-8 h-8 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground mb-4">No workout scheduled for today</p>
            <Button asChild data-testid="button-schedule-workout">
              <Link href="/calendar">Schedule Workout</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="col-span-2">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <Dumbbell className="w-5 h-5 text-primary" />
            Today's Workout
          </CardTitle>
          {workout.isCompleted && (
            <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full">
              Completed
            </span>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <h3 className="font-semibold text-xl">{workout.title}</h3>
          <p className="text-muted-foreground text-sm">{workout.description}</p>
        </div>
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            {workout.duration} min
          </span>
          <span className="flex items-center gap-1">
            <Zap className="w-4 h-4" />
            {workout.workoutType}
          </span>
        </div>
        {!workout.isCompleted && (
          <Button className="w-full" data-testid="button-start-workout">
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
  const carbsTarget = profile?.carbsTarget || 200;
  const fatTarget = profile?.fatTarget || 65;

  const calorieProgress = Math.min((totalCalories / calorieTarget) * 100, 100);

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <Apple className="w-5 h-5 text-orange-500" />
            Today's Nutrition
          </CardTitle>
          <Button variant="ghost" size="sm" asChild data-testid="link-nutrition">
            <Link href="/nutrition">
              <ChevronRight className="w-4 h-4" />
            </Link>
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <div className="flex justify-between mb-2">
            <span className="text-sm text-muted-foreground">Calories</span>
            <span className="text-sm font-medium">{totalCalories} / {calorieTarget}</span>
          </div>
          <Progress value={calorieProgress} className="h-2" />
        </div>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <p className="text-lg font-semibold">{Math.round(totalProtein)}g</p>
            <p className="text-xs text-muted-foreground">Protein</p>
            <p className="text-xs text-muted-foreground">of {proteinTarget}g</p>
          </div>
          <div>
            <p className="text-lg font-semibold">{Math.round(totalCarbs)}g</p>
            <p className="text-xs text-muted-foreground">Carbs</p>
            <p className="text-xs text-muted-foreground">of {carbsTarget}g</p>
          </div>
          <div>
            <p className="text-lg font-semibold">{Math.round(totalFat)}g</p>
            <p className="text-xs text-muted-foreground">Fat</p>
            <p className="text-xs text-muted-foreground">of {fatTarget}g</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function QuickActionsCard() {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-lg">Quick Actions</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <Button variant="outline" className="w-full justify-start" asChild data-testid="link-chat">
          <Link href="/chat">
            <MessageSquare className="w-4 h-4 mr-2" />
            Chat with AI Coach
          </Link>
        </Button>
        <Button variant="outline" className="w-full justify-start" asChild data-testid="link-body-scan">
          <Link href="/body-scan">
            <Camera className="w-4 h-4 mr-2" />
            New Body Scan
          </Link>
        </Button>
        <Button variant="outline" className="w-full justify-start" asChild data-testid="link-progress">
          <Link href="/progress">
            <TrendingUp className="w-4 h-4 mr-2" />
            View Progress
          </Link>
        </Button>
      </CardContent>
    </Card>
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
      <div className="p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="h-64 col-span-2" />
          <Skeleton className="h-64" />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Welcome header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-dashboard-title">
            Good {new Date().getHours() < 12 ? "morning" : new Date().getHours() < 18 ? "afternoon" : "evening"}!
          </h1>
          <p className="text-muted-foreground">
            Let's crush your goals today
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Flame className="w-5 h-5 text-orange-500" />
          <span className="font-semibold">{stats?.streakDays || 0} day streak</span>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Dumbbell}
          label="Workouts This Week"
          value={stats?.workoutsCompleted || 0}
          color="primary"
        />
        <StatCard
          icon={Flame}
          label="Calories Burned"
          value={stats?.totalCaloriesBurned || 0}
          subtext="This week"
          color="orange"
        />
        <StatCard
          icon={Target}
          label="Goal Progress"
          value="75%"
          subtext={profile?.primaryGoal?.replace("_", " ") || "Set goal"}
          color="purple"
        />
        <StatCard
          icon={Activity}
          label="Active Minutes"
          value={stats?.workoutsCompleted ? stats.workoutsCompleted * 30 : 0}
          subtext="This week"
          color="blue"
        />
      </div>

      {/* Main content grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <TodayWorkoutCard workout={todayWorkout || null} />
        <NutritionCard profile={profile} todayLogs={todayNutrition} />
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <QuickActionsCard />
        
        {/* Recent activity */}
        <Card className="col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Recent Activity</CardTitle>
            <CardDescription>Your fitness journey this week</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex items-center gap-4 p-3 rounded-md bg-muted/50">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Dumbbell className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium">Upper Body Strength</p>
                    <p className="text-sm text-muted-foreground">
                      {i === 1 ? "Today" : i === 2 ? "Yesterday" : "2 days ago"} - 45 min
                    </p>
                  </div>
                  <span className="text-sm text-primary">Completed</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
