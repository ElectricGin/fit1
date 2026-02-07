import { useState, useRef, useCallback, useEffect } from "react";
import { Camera, X, RefreshCw, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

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
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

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
          setError("Failed to access camera. Please try again or upload a photo instead.");
        }
      } else {
        setError("Camera not available. Please upload a photo instead.");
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
        setIsModalOpen(false);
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

  const handleOpenModal = () => {
    setIsModalOpen(true);
    setTimeout(() => {
      startCamera();
    }, 100);
  };

  const handleCloseModal = () => {
    stopCamera();
    setIsModalOpen(false);
    setError(null);
  };

  const handleRemove = () => {
    onRemove();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      onCapture(dataUrl, file);
      setIsModalOpen(false);
      setError(null);
    };
    reader.readAsDataURL(file);
  };

  const triggerFileUpload = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div
        className="aspect-[3/4] rounded-md border-2 border-dashed flex items-center justify-center overflow-hidden cursor-pointer hover-elevate relative bg-muted"
        onClick={!photo ? handleOpenModal : undefined}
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
                  handleOpenModal();
                }}
                data-testid={`button-retake-${label.toLowerCase().replace(/\s/g, "-")}`}
              >
                <RefreshCw className="w-4 h-4" />
              </Button>
            </div>
          </div>
        ) : (
          <div className="text-center p-6">
            <Camera className="w-10 h-10 text-muted-foreground mx-auto mb-2" />
            <p className="text-sm text-muted-foreground mb-3">Click to open camera</p>
            <Button
              variant="outline"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                triggerFileUpload();
              }}
              data-testid={`button-direct-upload-${label.toLowerCase().replace(/\s/g, "-")}`}
            >
              <Upload className="w-3 h-3 mr-1" />
              Upload
            </Button>
          </div>
        )}
      </div>

      <Dialog open={isModalOpen} onOpenChange={(open) => {
        if (!open) handleCloseModal();
      }}>
        <DialogContent className="sm:max-w-md md:max-w-lg lg:max-w-xl p-0 overflow-hidden">
          <DialogHeader className="p-4 pb-0">
            <DialogTitle>Take {label} Photo</DialogTitle>
            <DialogDescription className="sr-only">
              Use your camera to take a photo or upload an existing image
            </DialogDescription>
          </DialogHeader>
          <div className="relative aspect-[3/4] bg-black">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`w-full h-full object-cover ${isStreaming ? "" : "invisible absolute"}`}
            />
            {error ? (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center p-6">
                  <Camera className="w-16 h-16 text-destructive mx-auto mb-4" />
                  <p className="text-destructive mb-4">{error}</p>
                  <div className="flex gap-2 justify-center flex-wrap">
                    <Button
                      variant="outline"
                      onClick={startCamera}
                      data-testid={`button-retry-${label.toLowerCase().replace(/\s/g, "-")}`}
                    >
                      Try Again
                    </Button>
                    <Button
                      variant="default"
                      onClick={triggerFileUpload}
                      data-testid={`button-upload-${label.toLowerCase().replace(/\s/g, "-")}`}
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      Upload Photo
                    </Button>
                  </div>
                </div>
              </div>
            ) : !isStreaming ? (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4" />
                  <p className="text-white">Starting camera...</p>
                </div>
              </div>
            ) : null}
            
            {isStreaming && (
              <div className="absolute bottom-6 left-0 right-0 flex justify-center gap-4">
                <Button
                  variant="secondary"
                  size="icon"
                  onClick={handleCloseModal}
                  data-testid={`button-cancel-${label.toLowerCase().replace(/\s/g, "-")}`}
                >
                  <X className="w-5 h-5" />
                </Button>
                <Button
                  size="icon"
                  onClick={capturePhoto}
                  className="w-16 h-16 rounded-full bg-white hover:bg-gray-100 text-black"
                  data-testid={`button-capture-${label.toLowerCase().replace(/\s/g, "-")}`}
                >
                  <Camera className="w-8 h-8" />
                </Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
      
      <canvas ref={canvasRef} className="hidden" />
      <input
        type="file"
        ref={fileInputRef}
        accept="image/*"
        onChange={handleFileUpload}
        className="hidden"
        data-testid={`input-file-${label.toLowerCase().replace(/\s/g, "-")}`}
      />
    </div>
  );
}
