import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { 
  TrendingUp, TrendingDown, Camera, Scale, Target, 
  Calendar, ChevronLeft, ChevronRight, Activity
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/lib/auth-context";
import type { BodyScan, WeightLog } from "@shared/schema";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area,
} from "recharts";

function StatCard({
  title,
  value,
  change,
  changeType,
  icon: Icon,
}: {
  title: string;
  value: string;
  change?: string;
  changeType?: "positive" | "negative" | "neutral";
  icon: React.ElementType;
}) {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-muted-foreground mb-1">{title}</p>
            <p className="text-2xl font-bold">{value}</p>
            {change && (
              <div
                className={`flex items-center gap-1 mt-1 text-sm ${
                  changeType === "positive"
                    ? "text-green-600"
                    : changeType === "negative"
                    ? "text-red-600"
                    : "text-muted-foreground"
                }`}
              >
                {changeType === "positive" ? (
                  <TrendingUp className="w-4 h-4" />
                ) : changeType === "negative" ? (
                  <TrendingDown className="w-4 h-4" />
                ) : null}
                <span>{change}</span>
              </div>
            )}
          </div>
          <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center">
            <Icon className="w-5 h-5 text-primary" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function WeightChart({ data }: { data: WeightLog[] }) {
  const chartData = data
    .slice()
    .reverse()
    .map((log) => ({
      date: new Date(log.loggedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      weight: log.weightLb,
    }));

  if (chartData.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-muted-foreground">
        <div className="text-center">
          <Scale className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p>No weight data yet</p>
        </div>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={256}>
      <AreaChart data={chartData}>
        <defs>
          <linearGradient id="weightGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
            <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
        <XAxis dataKey="date" className="text-xs" />
        <YAxis domain={["dataMin - 2", "dataMax + 2"]} className="text-xs" />
        <Tooltip
          contentStyle={{
            backgroundColor: "hsl(var(--card))",
            border: "1px solid hsl(var(--border))",
            borderRadius: "8px",
          }}
        />
        <Area
          type="monotone"
          dataKey="weight"
          stroke="hsl(var(--primary))"
          strokeWidth={2}
          fill="url(#weightGradient)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

function ProgressPhotos({ scans }: { scans: BodyScan[] }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  if (scans.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-muted-foreground">
        <div className="text-center">
          <Camera className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p>No body scans yet</p>
          <Button variant="outline" className="mt-4" asChild>
            <a href="/body-scan">Take First Scan</a>
          </Button>
        </div>
      </div>
    );
  }

  const currentScan = scans[currentIndex];

  return (
    <div className="space-y-4">
      {/* Photo comparison */}
      <div className="grid grid-cols-2 gap-4">
        {scans.length >= 2 && (
          <>
            <div className="space-y-2">
              <Badge variant="outline">First Scan</Badge>
              <div className="aspect-[3/4] rounded-md bg-muted overflow-hidden">
                {scans[scans.length - 1].frontPhotoUrl ? (
                  <img
                    src={scans[scans.length - 1].frontPhotoUrl!}
                    alt="First scan"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Camera className="w-8 h-8 text-muted-foreground" />
                  </div>
                )}
              </div>
              <p className="text-xs text-muted-foreground text-center">
                {new Date(scans[scans.length - 1].createdAt).toLocaleDateString()}
              </p>
            </div>
            <div className="space-y-2">
              <Badge variant="outline">Latest Scan</Badge>
              <div className="aspect-[3/4] rounded-md bg-muted overflow-hidden">
                {scans[0].frontPhotoUrl ? (
                  <img
                    src={scans[0].frontPhotoUrl!}
                    alt="Latest scan"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Camera className="w-8 h-8 text-muted-foreground" />
                  </div>
                )}
              </div>
              <p className="text-xs text-muted-foreground text-center">
                {new Date(scans[0].createdAt).toLocaleDateString()}
              </p>
            </div>
          </>
        )}
        {scans.length === 1 && (
          <div className="col-span-2 space-y-2">
            <Badge variant="outline">Latest Scan</Badge>
            <div className="aspect-[3/4] max-w-xs mx-auto rounded-md bg-muted overflow-hidden">
              {scans[0].frontPhotoUrl ? (
                <img
                  src={scans[0].frontPhotoUrl!}
                  alt="Latest scan"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Camera className="w-8 h-8 text-muted-foreground" />
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Timeline navigation */}
      {scans.length > 2 && (
        <div className="flex items-center justify-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
            disabled={currentIndex === 0}
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <span className="text-sm text-muted-foreground">
            {currentIndex + 1} of {scans.length} scans
          </span>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setCurrentIndex(Math.min(scans.length - 1, currentIndex + 1))}
            disabled={currentIndex === scans.length - 1}
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      )}
    </div>
  );
}

function PostureScoreChart({ scans }: { scans: BodyScan[] }) {
  const chartData = scans
    .filter((s) => s.postureScore)
    .slice()
    .reverse()
    .map((scan) => ({
      date: new Date(scan.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      score: scan.postureScore,
    }));

  if (chartData.length === 0) {
    return (
      <div className="h-48 flex items-center justify-center text-muted-foreground">
        <div className="text-center">
          <Activity className="w-12 h-12 mx-auto mb-2 opacity-50" />
          <p>No posture data yet</p>
        </div>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={192}>
      <LineChart data={chartData}>
        <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
        <XAxis dataKey="date" className="text-xs" />
        <YAxis domain={[0, 100]} className="text-xs" />
        <Tooltip
          contentStyle={{
            backgroundColor: "hsl(var(--card))",
            border: "1px solid hsl(var(--border))",
            borderRadius: "8px",
          }}
        />
        <Line
          type="monotone"
          dataKey="score"
          stroke="hsl(var(--primary))"
          strokeWidth={2}
          dot={{ fill: "hsl(var(--primary))" }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

export default function ProgressPage() {
  const { profile } = useAuth();

  const { data: weightLogs = [], isLoading: weightLoading } = useQuery<WeightLog[]>({
    queryKey: ["/api/weight-logs"],
  });

  const { data: bodyScans = [], isLoading: scansLoading } = useQuery<BodyScan[]>({
    queryKey: ["/api/body-scans"],
  });

  const latestWeight = weightLogs[0]?.weightLb;
  const startWeight = profile?.weightLb || weightLogs[weightLogs.length - 1]?.weightLb;
  const weightChange = latestWeight && startWeight ? (latestWeight - startWeight).toFixed(1) : null;

  const latestPosture = bodyScans[0]?.postureScore;
  const startPosture = bodyScans[bodyScans.length - 1]?.postureScore;
  const postureChange = latestPosture && startPosture ? latestPosture - startPosture : null;

  const latestBodyFat = bodyScans[0]?.bodyFatEstimate;
  const startBodyFat = bodyScans[bodyScans.length - 1]?.bodyFatEstimate;
  const bodyFatChange = latestBodyFat && startBodyFat ? (latestBodyFat - startBodyFat).toFixed(1) : null;

  if (weightLoading || scansLoading) {
    return (
      <div className="p-6 space-y-6">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
        <Skeleton className="h-64" />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-progress-title">Your Progress</h1>
        <p className="text-muted-foreground">Track your fitness journey over time</p>
      </div>

      {/* Stats overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatCard
          title="Current Weight"
          value={latestWeight ? `${latestWeight} lb` : "—"}
          change={weightChange ? `${parseFloat(weightChange) > 0 ? "+" : ""}${weightChange} lb` : undefined}
          changeType={
            weightChange
              ? parseFloat(weightChange) < 0 && profile?.primaryGoal === "lose_weight"
                ? "positive"
                : parseFloat(weightChange) > 0 && profile?.primaryGoal === "build_muscle"
                ? "positive"
                : "neutral"
              : undefined
          }
          icon={Scale}
        />
        <StatCard
          title="Posture Score"
          value={latestPosture ? `${latestPosture}/100` : "—"}
          change={postureChange ? `${postureChange > 0 ? "+" : ""}${postureChange} pts` : undefined}
          changeType={postureChange ? (postureChange > 0 ? "positive" : "negative") : undefined}
          icon={Activity}
        />
        <StatCard
          title="Body Fat Est."
          value={latestBodyFat ? `${latestBodyFat}%` : "—"}
          change={bodyFatChange ? `${parseFloat(bodyFatChange) > 0 ? "+" : ""}${bodyFatChange}%` : undefined}
          changeType={bodyFatChange ? (parseFloat(bodyFatChange) < 0 ? "positive" : "negative") : undefined}
          icon={Target}
        />
      </div>

      {/* Main content */}
      <Tabs defaultValue="weight" className="space-y-6">
        <TabsList>
          <TabsTrigger value="weight" data-testid="tab-weight">Weight</TabsTrigger>
          <TabsTrigger value="photos" data-testid="tab-photos">Photos</TabsTrigger>
          <TabsTrigger value="metrics" data-testid="tab-metrics">Body Metrics</TabsTrigger>
        </TabsList>

        <TabsContent value="weight">
          <Card>
            <CardHeader>
              <CardTitle>Weight Tracking</CardTitle>
              <CardDescription>Your weight changes over time</CardDescription>
            </CardHeader>
            <CardContent>
              <WeightChart data={weightLogs} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="photos">
          <Card>
            <CardHeader>
              <CardTitle>Progress Photos</CardTitle>
              <CardDescription>Visual comparison of your body transformation</CardDescription>
            </CardHeader>
            <CardContent>
              <ProgressPhotos scans={bodyScans} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="metrics">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Posture Score</CardTitle>
                <CardDescription>Track your posture improvements</CardDescription>
              </CardHeader>
              <CardContent>
                <PostureScoreChart scans={bodyScans} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Focus Areas</CardTitle>
                <CardDescription>Based on your latest body scan</CardDescription>
              </CardHeader>
              <CardContent>
                {bodyScans[0]?.focusAreas ? (
                  <div className="flex flex-wrap gap-2">
                    {bodyScans[0].focusAreas.map((area, i) => (
                      <Badge key={i} variant="secondary">
                        {area}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-center py-8">
                    Complete a body scan to see focus areas
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
