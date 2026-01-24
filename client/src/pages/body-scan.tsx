import { useState, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { 
  Camera, Upload, CheckCircle, AlertCircle, Loader2, 
  Shield, Trash2, Eye, ImageIcon, ChevronRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { BodyScan } from "@shared/schema";

interface AnalysisResult {
  postureScore: number;
  bodyFatEstimate: number;
  focusAreas: string[];
  insights: string[];
  recommendations: string[];
}

function ConsentDialog({ 
  onAccept, 
  onDecline 
}: { 
  onAccept: () => void; 
  onDecline: () => void;
}) {
  const [accepted, setAccepted] = useState(false);

  return (
    <Card className="max-w-lg mx-auto">
      <CardHeader>
        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4">
          <Shield className="w-6 h-6 text-primary" />
        </div>
        <CardTitle>Privacy Consent</CardTitle>
        <CardDescription>
          Before we analyze your photos, please review our privacy practices
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4 text-sm">
          <div className="flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
            <p>Your photos are processed securely and never shared with third parties</p>
          </div>
          <div className="flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
            <p>You can delete your photos at any time from the settings</p>
          </div>
          <div className="flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
            <p>Analysis is used only to provide personalized fitness recommendations</p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Checkbox 
            id="consent" 
            checked={accepted}
            onCheckedChange={(checked) => setAccepted(checked as boolean)}
            data-testid="checkbox-consent"
          />
          <Label htmlFor="consent" className="text-sm">
            I understand and consent to photo processing
          </Label>
        </div>

        <div className="flex gap-3">
          <Button 
            variant="outline" 
            className="flex-1"
            onClick={onDecline}
            data-testid="button-decline-consent"
          >
            Cancel
          </Button>
          <Button 
            className="flex-1"
            disabled={!accepted}
            onClick={onAccept}
            data-testid="button-accept-consent"
          >
            Continue
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function PhotoUploader({
  label,
  photo,
  onUpload,
  onRemove,
}: {
  label: string;
  photo: string | null;
  onUpload: (file: File) => void;
  onRemove: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUpload(file);
    }
  };

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div 
        className="aspect-[3/4] rounded-md border-2 border-dashed flex items-center justify-center overflow-hidden cursor-pointer hover-elevate"
        onClick={() => inputRef.current?.click()}
        data-testid={`upload-${label.toLowerCase().replace(/\s/g, "-")}`}
      >
        {photo ? (
          <div className="relative w-full h-full group">
            <img 
              src={photo} 
              alt={label} 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
              <Button 
                variant="secondary" 
                size="icon"
                onClick={(e) => {
                  e.stopPropagation();
                  onRemove();
                }}
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ) : (
          <div className="text-center p-6">
            <Camera className="w-10 h-10 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">Click to upload</p>
          </div>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />
    </div>
  );
}

function AnalysisResults({ scan }: { scan: BodyScan }) {
  const analysis = scan.analysisResult as AnalysisResult | null;

  if (!analysis) {
    return (
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Analysis pending</AlertTitle>
        <AlertDescription>
          Your photos are being analyzed. This may take a moment.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-6">
      {/* Scores */}
      <div className="grid grid-cols-2 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-primary mb-1">
                {analysis.postureScore}/100
              </div>
              <p className="text-sm text-muted-foreground">Posture Score</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-primary mb-1">
                {analysis.bodyFatEstimate}%
              </div>
              <p className="text-sm text-muted-foreground">Est. Body Fat</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Focus Areas */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">Focus Areas</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {analysis.focusAreas.map((area, i) => (
              <span 
                key={i}
                className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm"
              >
                {area}
              </span>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Insights */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">Key Insights</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {analysis.insights.map((insight, i) => (
              <li key={i} className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                <span className="text-sm">{insight}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* Recommendations */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">Recommendations</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {analysis.recommendations.map((rec, i) => (
              <li key={i} className="flex items-start gap-2">
                <ChevronRight className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                <span className="text-sm">{rec}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}

export default function BodyScanPage() {
  const [consentGiven, setConsentGiven] = useState(false);
  const [frontPhoto, setFrontPhoto] = useState<string | null>(null);
  const [sidePhoto, setSidePhoto] = useState<string | null>(null);
  const [frontFile, setFrontFile] = useState<File | null>(null);
  const [sideFile, setSideFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const { toast } = useToast();

  const { data: scans = [], isLoading } = useQuery<BodyScan[]>({
    queryKey: ["/api/body-scans"],
  });

  const latestScan = scans[0];

  const uploadAndAnalyze = useMutation({
    mutationFn: async () => {
      setIsAnalyzing(true);
      setAnalysisProgress(0);

      const formData = new FormData();
      if (frontFile) formData.append("frontPhoto", frontFile);
      if (sideFile) formData.append("sidePhoto", sideFile);
      formData.append("consentGiven", "true");

      // Simulate progress
      const progressInterval = setInterval(() => {
        setAnalysisProgress((prev) => Math.min(prev + 10, 90));
      }, 500);

      try {
        const response = await fetch("/api/body-scans", {
          method: "POST",
          credentials: "include",
          body: formData,
        });

        if (!response.ok) {
          throw new Error("Failed to analyze photos");
        }

        clearInterval(progressInterval);
        setAnalysisProgress(100);

        return response.json();
      } catch (error) {
        clearInterval(progressInterval);
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/body-scans"] });
      toast({ title: "Analysis complete!", description: "Check out your results below." });
      setFrontPhoto(null);
      setSidePhoto(null);
      setFrontFile(null);
      setSideFile(null);
    },
    onError: (error) => {
      toast({
        title: "Analysis failed",
        description: error instanceof Error ? error.message : "Please try again",
        variant: "destructive",
      });
    },
    onSettled: () => {
      setIsAnalyzing(false);
      setAnalysisProgress(0);
    },
  });

  const handlePhotoUpload = (type: "front" | "side") => (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      if (type === "front") {
        setFrontPhoto(dataUrl);
        setFrontFile(file);
      } else {
        setSidePhoto(dataUrl);
        setSideFile(file);
      }
    };
    reader.readAsDataURL(file);
  };

  if (isLoading) {
    return (
      <div className="p-6 max-w-4xl mx-auto space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!consentGiven && !latestScan?.consentGiven) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[80vh]">
        <ConsentDialog 
          onAccept={() => setConsentGiven(true)}
          onDecline={() => window.history.back()}
        />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold" data-testid="text-body-scan-title">Body Scan</h1>
        <p className="text-muted-foreground">
          Upload photos for AI-powered body analysis
        </p>
      </div>

      {/* Upload section */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Upload New Scan</CardTitle>
          <CardDescription>
            For best results, use a plain background and wear form-fitting clothing
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-2 gap-6">
            <PhotoUploader
              label="Front View"
              photo={frontPhoto}
              onUpload={handlePhotoUpload("front")}
              onRemove={() => {
                setFrontPhoto(null);
                setFrontFile(null);
              }}
            />
            <PhotoUploader
              label="Side View"
              photo={sidePhoto}
              onUpload={handlePhotoUpload("side")}
              onRemove={() => {
                setSidePhoto(null);
                setSideFile(null);
              }}
            />
          </div>

          {isAnalyzing && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Analyzing your photos...</span>
                <span>{analysisProgress}%</span>
              </div>
              <Progress value={analysisProgress} />
            </div>
          )}

          <Button
            className="w-full"
            disabled={(!frontPhoto && !sidePhoto) || isAnalyzing}
            onClick={() => uploadAndAnalyze.mutate()}
            data-testid="button-analyze"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Camera className="w-4 h-4 mr-2" />
                Analyze Photos
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Latest results */}
      {latestScan && (
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Latest Results</h2>
          <AnalysisResults scan={latestScan} />
        </div>
      )}

      {/* Previous scans */}
      {scans.length > 1 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Previous Scans</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {scans.slice(1).map((scan) => (
                <div 
                  key={scan.id}
                  className="aspect-square rounded-md bg-muted flex items-center justify-center cursor-pointer hover-elevate"
                  data-testid={`scan-${scan.id}`}
                >
                  {scan.frontPhotoUrl ? (
                    <img 
                      src={scan.frontPhotoUrl} 
                      alt="Body scan"
                      className="w-full h-full object-cover rounded-md"
                    />
                  ) : (
                    <ImageIcon className="w-8 h-8 text-muted-foreground" />
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
