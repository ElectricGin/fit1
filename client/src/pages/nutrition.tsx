import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { 
  Apple, Send, Bot, User, Loader2, Plus, Flame,
  Utensils, Coffee, Sun, Moon, ChevronRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth-context";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { NutritionLog, Profile } from "@shared/schema";

interface ChatMessage {
  id: number;
  role: "user" | "assistant";
  content: string;
  nutritionData?: {
    mealDescription: string;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    mealType: string;
  };
}

const mealTypeConfig = {
  breakfast: { icon: Coffee, label: "Breakfast" },
  lunch: { icon: Sun, label: "Lunch" },
  dinner: { icon: Moon, label: "Dinner" },
  snack: { icon: Utensils, label: "Snack" },
};

function NutritionSummary({ 
  profile, 
  logs 
}: { 
  profile: Profile | null;
  logs: NutritionLog[];
}) {
  const totalCalories = logs.reduce((sum, log) => sum + (log.calories || 0), 0);
  const totalProtein = logs.reduce((sum, log) => sum + (log.protein || 0), 0);
  const totalCarbs = logs.reduce((sum, log) => sum + (log.carbs || 0), 0);
  const totalFat = logs.reduce((sum, log) => sum + (log.fat || 0), 0);

  const calorieTarget = profile?.dailyCalorieTarget || 2000;
  const proteinTarget = profile?.proteinTarget || 150;
  const carbsTarget = profile?.carbsTarget || 200;
  const fatTarget = profile?.fatTarget || 65;

  const remaining = calorieTarget - totalCalories;

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <Flame className="w-5 h-5 text-orange-500" />
            Today's Summary
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Main calorie ring */}
        <div className="text-center">
          <div className="relative inline-flex items-center justify-center">
            <svg className="w-32 h-32 transform -rotate-90">
              <circle
                cx="64"
                cy="64"
                r="56"
                stroke="currentColor"
                strokeWidth="8"
                fill="none"
                className="text-muted"
              />
              <circle
                cx="64"
                cy="64"
                r="56"
                stroke="currentColor"
                strokeWidth="8"
                fill="none"
                strokeDasharray={351.86}
                strokeDashoffset={351.86 * (1 - Math.min(totalCalories / calorieTarget, 1))}
                className="text-primary transition-all duration-500"
              />
            </svg>
            <div className="absolute text-center">
              <p className="text-2xl font-bold">{totalCalories}</p>
              <p className="text-xs text-muted-foreground">of {calorieTarget} kcal</p>
            </div>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            {remaining > 0 ? `${remaining} kcal remaining` : "Goal reached!"}
          </p>
        </div>

        {/* Macro breakdown */}
        <div className="space-y-4">
          <div>
            <div className="flex justify-between mb-1 text-sm">
              <span>Protein</span>
              <span>{Math.round(totalProtein)}g / {proteinTarget}g</span>
            </div>
            <Progress value={(totalProtein / proteinTarget) * 100} className="h-2" />
          </div>
          <div>
            <div className="flex justify-between mb-1 text-sm">
              <span>Carbs</span>
              <span>{Math.round(totalCarbs)}g / {carbsTarget}g</span>
            </div>
            <Progress value={(totalCarbs / carbsTarget) * 100} className="h-2" />
          </div>
          <div>
            <div className="flex justify-between mb-1 text-sm">
              <span>Fat</span>
              <span>{Math.round(totalFat)}g / {fatTarget}g</span>
            </div>
            <Progress value={(totalFat / fatTarget) * 100} className="h-2" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function MealLog({ log }: { log: NutritionLog }) {
  const config = mealTypeConfig[log.mealType as keyof typeof mealTypeConfig] || mealTypeConfig.snack;
  const Icon = config.icon;

  return (
    <div className="flex items-center gap-3 p-3 rounded-md bg-muted/50" data-testid={`meal-log-${log.id}`}>
      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
        <Icon className="w-5 h-5 text-primary" />
      </div>
      <div className="flex-1">
        <p className="font-medium text-sm">{log.mealDescription}</p>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span>{log.calories} kcal</span>
          <span className="w-1 h-1 rounded-full bg-muted-foreground" />
          <span>{log.protein}g protein</span>
        </div>
      </div>
      <Badge variant="outline" className="text-xs capitalize">
        {config.label}
      </Badge>
    </div>
  );
}

function ChatMessage({ 
  message, 
  onLogMeal 
}: { 
  message: ChatMessage;
  onLogMeal?: (data: ChatMessage["nutritionData"]) => void;
}) {
  const isUser = message.role === "user";

  return (
    <div className={`flex gap-3 ${isUser ? "flex-row-reverse" : ""}`}>
      <div
        className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
          isUser ? "bg-primary text-primary-foreground" : "bg-muted"
        }`}
      >
        {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
      </div>
      <div
        className={`max-w-[80%] rounded-lg px-4 py-3 ${
          isUser ? "bg-primary text-primary-foreground" : "bg-muted"
        }`}
      >
        <p className="text-sm whitespace-pre-wrap">{message.content}</p>
        {message.nutritionData && onLogMeal && (
          <div className="mt-3 pt-3 border-t border-current/20">
            <div className="text-xs space-y-1 mb-2">
              <p>Calories: {message.nutritionData.calories}</p>
              <p>Protein: {message.nutritionData.protein}g</p>
              <p>Carbs: {message.nutritionData.carbs}g</p>
              <p>Fat: {message.nutritionData.fat}g</p>
            </div>
            <Button
              size="sm"
              variant={isUser ? "secondary" : "default"}
              onClick={() => onLogMeal(message.nutritionData)}
              data-testid="button-log-meal"
            >
              <Plus className="w-3 h-3 mr-1" />
              Log This Meal
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function NutritionPage() {
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      role: "assistant",
      content: "Hi! I'm your nutrition assistant. Tell me what you ate and I'll estimate the calories and macros. For example:\n\n\"I had 2 eggs, avocado toast, and a coffee for breakfast\"",
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const { profile } = useAuth();

  const { data: todayLogs = [], isLoading: logsLoading } = useQuery<NutritionLog[]>({
    queryKey: ["/api/nutrition/today"],
  });

  const logMeal = useMutation({
    mutationFn: async (data: ChatMessage["nutritionData"]) => {
      await apiRequest("POST", "/api/nutrition", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/nutrition/today"] });
      toast({ title: "Meal logged!", description: "Your nutrition has been tracked." });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to log meal",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now(),
      role: "user",
      content: input.trim(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/nutrition/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ message: userMessage.content }),
      });

      if (!response.ok) throw new Error("Failed to analyze");

      const data = await response.json();

      const assistantMessage: ChatMessage = {
        id: Date.now() + 1,
        role: "assistant",
        content: data.message,
        nutritionData: data.nutritionData,
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to analyze meal. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="p-6 h-full">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-nutrition-title">Nutrition Tracking</h1>
          <p className="text-muted-foreground">Log meals naturally with AI</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-200px)]">
        {/* Chat interface */}
        <div className="lg:col-span-2 flex flex-col">
          <Card className="flex-1 flex flex-col">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <Apple className="w-5 h-5 text-primary" />
                Meal Logger
              </CardTitle>
              <CardDescription>
                Describe what you ate and I'll estimate the nutrition
              </CardDescription>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col p-0">
              <ScrollArea className="flex-1 px-6">
                <div className="space-y-4 py-4">
                  {messages.map((message) => (
                    <ChatMessage
                      key={message.id}
                      message={message}
                      onLogMeal={message.nutritionData ? (data) => logMeal.mutate(data) : undefined}
                    />
                  ))}
                  {isLoading && (
                    <div className="flex gap-3">
                      <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                        <Bot className="w-4 h-4" />
                      </div>
                      <div className="bg-muted rounded-lg px-4 py-3">
                        <div className="flex gap-1">
                          <span className="w-2 h-2 rounded-full bg-foreground/50 animate-bounce" />
                          <span className="w-2 h-2 rounded-full bg-foreground/50 animate-bounce" style={{ animationDelay: "150ms" }} />
                          <span className="w-2 h-2 rounded-full bg-foreground/50 animate-bounce" style={{ animationDelay: "300ms" }} />
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>
              </ScrollArea>

              <div className="p-4 border-t">
                <div className="flex gap-2">
                  <Input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Describe what you ate..."
                    disabled={isLoading}
                    data-testid="input-meal"
                  />
                  <Button
                    onClick={sendMessage}
                    disabled={!input.trim() || isLoading}
                    data-testid="button-send-meal"
                  >
                    {isLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {logsLoading ? (
            <Skeleton className="h-64" />
          ) : (
            <NutritionSummary profile={profile} logs={todayLogs} />
          )}

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">Today's Meals</CardTitle>
            </CardHeader>
            <CardContent>
              {logsLoading ? (
                <div className="space-y-2">
                  {[1, 2, 3].map((i) => (
                    <Skeleton key={i} className="h-16" />
                  ))}
                </div>
              ) : todayLogs.length === 0 ? (
                <div className="text-center py-8">
                  <Utensils className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No meals logged today</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {todayLogs.map((log) => (
                    <MealLog key={log.id} log={log} />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
