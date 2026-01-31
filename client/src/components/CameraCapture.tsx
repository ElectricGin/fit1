import { useState, useRef, useCallback, useEffect } from "react";
import { Camera, X, RefreshCw, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

interface CameraCaptureProps {
  label: string;
  photo: string | null;
  onCapture: (dataUrl: string, file: File) => void;
  onRemove: () => void;
}

export function CameraCapture({
  label,
  photo,
  onCapture,
  onRemove,
}: CameraCaptureProps) {
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const startCamera = useCallback(async () => {
    try {
      setError(null);
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: "user",
          width: { ideal: 1280 },
          height: { ideal: 1920 },
        },
        audio: false,
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setIsStreaming(true);
      }
    } catch (err) {
      console.error("Camera access error:", err);
      if (err instanceof Error) {
        if (err.name === "NotAllowedError") {
          setError("Camera access denied. Please allow camera access in your browser settings.");
        } else if (err.name === "NotFoundError") {
          setError("No camera found. Please connect a camera and try again.");
        } else {
          setError("Failed to access camera. Please try again.");
        }
      }
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsStreaming(false);
  }, []);

  const capturePhoto = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(video, 0, 0);

    canvas.toBlob(
      (blob) => {
        if (!blob) return;

        const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
        const file = new File([blob], `${label.toLowerCase().replace(/\s/g, "-")}.jpg`, {
          type: "image/jpeg",
        });

        onCapture(dataUrl, file);
        stopCamera();
      },
      "image/jpeg",
      0.9
    );
  }, [label, onCapture, stopCamera]);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  const handleClick = () => {
    if (!photo && !isStreaming) {
      startCamera();
    }
  };

  const handleRemove = () => {
    onRemove();
  };

  const handleCancel = () => {
    stopCamera();
  };

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div
        className="aspect-[3/4] rounded-md border-2 border-dashed flex items-center justify-center overflow-hidden cursor-pointer hover-elevate relative bg-muted"
        onClick={!isStreaming && !photo ? handleClick : undefined}
        data-testid={`camera-${label.toLowerCase().replace(/\s/g, "-")}`}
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
                  handleRemove();
                }}
                data-testid={`button-remove-${label.toLowerCase().replace(/\s/g, "-")}`}
              >
                <X className="w-4 h-4" />
              </Button>
              <Button
                variant="secondary"
                size="icon"
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemove();
                  setTimeout(startCamera, 100);
                }}
                data-testid={`button-retake-${label.toLowerCase().replace(/\s/g, "-")}`}
              >
                <RefreshCw className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ) : isStreaming ? (
          <div className="relative w-full h-full">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-4 left-0 right-0 flex justify-center gap-3">
              <Button
                variant="secondary"
                size="icon"
                onClick={(e) => {
                  e.stopPropagation();
                  handleCancel();
                }}
                data-testid={`button-cancel-${label.toLowerCase().replace(/\s/g, "-")}`}
              >
                <X className="w-4 h-4" />
              </Button>
              <Button
                size="icon"
                onClick={(e) => {
                  e.stopPropagation();
                  capturePhoto();
                }}
                className="w-14 h-14 rounded-full"
                data-testid={`button-capture-${label.toLowerCase().replace(/\s/g, "-")}`}
              >
                <Camera className="w-6 h-6" />
              </Button>
            </div>
          </div>
        ) : error ? (
          <div className="text-center p-6">
            <Camera className="w-10 h-10 text-destructive mx-auto mb-2" />
            <p className="text-sm text-destructive">{error}</p>
            <Button
              variant="outline"
              size="sm"
              className="mt-2"
              onClick={(e) => {
                e.stopPropagation();
                startCamera();
              }}
              data-testid={`button-retry-${label.toLowerCase().replace(/\s/g, "-")}`}
            >
              Try Again
            </Button>
          </div>
        ) : (
          <div className="text-center p-6">
            <Camera className="w-10 h-10 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">Click to open camera</p>
          </div>
        )}
      </div>
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}
