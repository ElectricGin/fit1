import { useState, useMemo } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { 
  ChevronLeft, ChevronRight, Dumbbell, Heart, Wind, 
  Coffee, CheckCircle, Clock, Flame
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { WorkoutSchedule } from "@shared/schema";

const workoutTypeConfig = {
  strength: { icon: Dumbbell, color: "bg-red-500", label: "Strength" },
  cardio: { icon: Heart, color: "bg-pink-500", label: "Cardio" },
  mobility: { icon: Wind, color: "bg-blue-500", label: "Mobility" },
  rest: { icon: Coffee, color: "bg-gray-400", label: "Rest Day" },
  check_in: { icon: CheckCircle, color: "bg-primary", label: "Check-in" },
};

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number) {
  return new Date(year, month, 1).getDay();
}

function isSameDay(date1: Date, date2: Date) {
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
}

function CalendarDay({ 
  date, 
  workouts, 
  isCurrentMonth, 
  isToday, 
  isSelected,
  onClick 
}: {
  date: Date;
  workouts: WorkoutSchedule[];
  isCurrentMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
  onClick: () => void;
}) {
  const hasWorkouts = workouts.length > 0;
  const isCompleted = workouts.every(w => w.isCompleted);

  return (
    <div
      className={`min-h-24 p-2 border-r border-b cursor-pointer transition-colors ${
        !isCurrentMonth ? "bg-muted/30" : ""
      } ${isSelected ? "bg-accent" : "hover:bg-muted/50"}`}
      onClick={onClick}
      data-testid={`calendar-day-${date.getDate()}`}
    >
      <div className="flex items-center justify-between mb-1">
        <span
          className={`w-7 h-7 flex items-center justify-center rounded-full text-sm ${
            isToday
              ? "bg-primary text-primary-foreground font-bold"
              : !isCurrentMonth
              ? "text-muted-foreground"
              : ""
          }`}
        >
          {date.getDate()}
        </span>
        {hasWorkouts && isCompleted && (
          <CheckCircle className="w-4 h-4 text-primary" />
        )}
      </div>
      <div className="space-y-1">
        {workouts.slice(0, 2).map((workout) => {
          const config = workoutTypeConfig[workout.workoutType as keyof typeof workoutTypeConfig] 
            || workoutTypeConfig.strength;
          return (
            <div
              key={workout.id}
              className={`text-xs px-2 py-1 rounded truncate text-white ${config.color}`}
            >
              {workout.title}
            </div>
          );
        })}
        {workouts.length > 2 && (
          <div className="text-xs text-muted-foreground pl-2">
            +{workouts.length - 2} more
          </div>
        )}
      </div>
    </div>
  );
}

function WorkoutDetails({ 
  date, 
  workouts,
  onComplete,
  onAddWorkout
}: { 
  date: Date | null; 
  workouts: WorkoutSchedule[];
  onComplete: (id: number) => void;
  onAddWorkout: () => void;
}) {
  if (!date) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <Clock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">
            Select a day to view workouts
          </p>
        </CardContent>
      </Card>
    );
  }

  const dateStr = date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  if (workouts.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{dateStr}</CardTitle>
          <CardDescription>No workouts scheduled</CardDescription>
        </CardHeader>
        <CardContent className="text-center py-8">
          <Coffee className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground mb-4">Rest day! Recovery is important.</p>
          <Button variant="outline" data-testid="button-add-workout" onClick={onAddWorkout}>
            Add Workout
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{dateStr}</CardTitle>
        <CardDescription>{workouts.length} workout(s) scheduled</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {workouts.map((workout) => {
          const config = workoutTypeConfig[workout.workoutType as keyof typeof workoutTypeConfig] 
            || workoutTypeConfig.strength;
          const Icon = config.icon;

          return (
            <div
              key={workout.id}
              className={`p-4 rounded-lg border ${
                workout.isCompleted ? "bg-muted/50" : ""
              }`}
              data-testid={`workout-${workout.id}`}
            >
              <div className="flex items-start gap-3">
                <div className={`w-10 h-10 rounded-lg ${config.color} flex items-center justify-center`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium">{workout.title}</h3>
                    {workout.isCompleted && (
                      <Badge variant="outline" className="text-primary">
                        Completed
                      </Badge>
                    )}
                  </div>
                  {workout.description && (
                    <p className="text-sm text-muted-foreground mt-1">
                      {workout.description}
                    </p>
                  )}
                  <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                    {workout.duration && (
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {workout.duration} min
                      </span>
                    )}
                    <Badge variant="secondary" className="capitalize">
                      {config.label}
                    </Badge>
                  </div>
                </div>
              </div>
              {!workout.isCompleted && (
                <Button
                  className="w-full mt-4"
                  onClick={() => onComplete(workout.id)}
                  data-testid={`button-complete-${workout.id}`}
                >
                  <CheckCircle className="w-4 h-4 mr-2" />
                  Mark as Complete
                </Button>
              )}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());
  const { toast } = useToast();
  const [, navigate] = useLocation();

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  // Fetch 2 months of data
  const startDate = new Date(year, month, 1);
  const endDate = new Date(year, month + 2, 0);

  const { data: schedules = [], isLoading } = useQuery<WorkoutSchedule[]>({
    queryKey: ["/api/workouts/schedule", startDate.toISOString(), endDate.toISOString()],
  });

  const completeWorkout = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("PATCH", `/api/workouts/${id}/complete`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/workouts/schedule"] });
      queryClient.invalidateQueries({ queryKey: ["/api/workouts/today"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats/weekly"] });
      queryClient.invalidateQueries({ queryKey: ["/api/skill-tree"] });
      toast({ title: "Workout completed!", description: "Great job! XP earned for your progress." });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to mark workout as complete",
        variant: "destructive",
      });
    },
  });

  const calendarDays = useMemo(() => {
    const daysInMonth = getDaysInMonth(year, month);
    const firstDay = getFirstDayOfMonth(year, month);
    const days: Date[] = [];

    // Previous month days
    const prevMonth = new Date(year, month, 0);
    const prevMonthDays = prevMonth.getDate();
    for (let i = firstDay - 1; i >= 0; i--) {
      days.push(new Date(year, month - 1, prevMonthDays - i));
    }

    // Current month days
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i));
    }

    // Next month days
    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      days.push(new Date(year, month + 1, i));
    }

    return days;
  }, [year, month]);

  const getWorkoutsForDate = (date: Date) => {
    return schedules.filter((s) => {
      const scheduleDate = new Date(s.date);
      return isSameDay(scheduleDate, date);
    });
  };

  const selectedDateWorkouts = selectedDate ? getWorkoutsForDate(selectedDate) : [];

  const navigateMonth = (direction: "prev" | "next") => {
    setCurrentDate(new Date(year, month + (direction === "next" ? 1 : -1), 1));
  };

  const today = new Date();
  const monthName = currentDate.toLocaleDateString("en-US", { month: "long", year: "numeric" });

  if (isLoading) {
    return (
      <div className="p-6">
        <Skeleton className="h-8 w-48 mb-6" />
        <div className="grid grid-cols-7 gap-0">
          {[...Array(35)].map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-calendar-title">Workout Calendar</h1>
          <p className="text-muted-foreground">Plan and track your fitness journey</p>
        </div>
        <div className="flex items-center gap-2">
          <Flame className="w-5 h-5 text-orange-500" />
          <span className="font-medium">
            {schedules.filter(s => s.isCompleted).length} workouts completed
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => navigateMonth("prev")}
                  data-testid="button-prev-month"
                >
                  <ChevronLeft className="w-5 h-5" />
                </Button>
                <CardTitle>{monthName}</CardTitle>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => navigateMonth("next")}
                  data-testid="button-next-month"
                >
                  <ChevronRight className="w-5 h-5" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {/* Weekday headers */}
              <div className="grid grid-cols-7 border-b">
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                  <div
                    key={day}
                    className="py-2 text-center text-sm font-medium text-muted-foreground border-r last:border-r-0"
                  >
                    {day}
                  </div>
                ))}
              </div>

              {/* Calendar grid */}
              <div className="grid grid-cols-7">
                {calendarDays.map((date, index) => (
                  <CalendarDay
                    key={index}
                    date={date}
                    workouts={getWorkoutsForDate(date)}
                    isCurrentMonth={date.getMonth() === month}
                    isToday={isSameDay(date, today)}
                    isSelected={selectedDate ? isSameDay(date, selectedDate) : false}
                    onClick={() => setSelectedDate(date)}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Workout details */}
        <div>
          <WorkoutDetails
            date={selectedDate}
            workouts={selectedDateWorkouts}
            onComplete={(id) => completeWorkout.mutate(id)}
            onAddWorkout={() => navigate("/skill-tree")}
          />
        </div>
      </div>
    </div>
  );
}
