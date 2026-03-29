import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Camera, CameraOff, SwitchCamera } from "lucide-react";
import { useEffect, useRef } from "react";
import { useQRScanner } from "../qr-code/useQRScanner";

interface QRScannerPanelProps {
  onScanComplete: (code: string) => void;
}

export default function QRScannerPanel({
  onScanComplete,
}: QRScannerPanelProps) {
  const {
    qrResults,
    isScanning,
    isActive,
    isSupported,
    error,
    isLoading,
    canStartScanning,
    startScanning,
    stopScanning,
    switchCamera,
    videoRef,
    canvasRef,
  } = useQRScanner({
    facingMode: "environment",
    scanInterval: 100,
    maxResults: 1,
  });

  const onScanCompleteRef = useRef(onScanComplete);
  onScanCompleteRef.current = onScanComplete;

  useEffect(() => {
    if (qrResults.length > 0) {
      const latestResult = qrResults[0];
      onScanCompleteRef.current(latestResult.data);
      stopScanning();
    }
  }, [qrResults, stopScanning]);

  const canStartRef = useRef(canStartScanning);
  canStartRef.current = canStartScanning;
  const isActiveRef = useRef(isActive);
  isActiveRef.current = isActive;
  const startScanningRef = useRef(startScanning);
  startScanningRef.current = startScanning;
  const stopScanningRef = useRef(stopScanning);
  stopScanningRef.current = stopScanning;

  useEffect(() => {
    if (canStartRef.current && !isActiveRef.current) {
      startScanningRef.current();
    }
    return () => {
      if (isActiveRef.current) {
        stopScanningRef.current();
      }
    };
  }, []);

  if (isSupported === false) {
    return (
      <Alert variant="destructive">
        <AlertDescription>
          Camera is not supported on this device or browser.
        </AlertDescription>
      </Alert>
    );
  }

  const isMobile =
    /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent,
    );

  return (
    <div className="space-y-4">
      <div
        className="relative rounded-lg overflow-hidden bg-black"
        style={{ minHeight: "300px", aspectRatio: "4/3" }}
      >
        <video
          ref={videoRef}
          className="w-full h-full object-cover"
          playsInline
          muted
          style={{ display: isActive ? "block" : "none" }}
        />
        <canvas ref={canvasRef} style={{ display: "none" }} />
        {!isActive && !error && (
          <div className="absolute inset-0 flex items-center justify-center text-white">
            <Camera className="w-12 h-12 opacity-50" />
          </div>
        )}
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertDescription>
            {error.type === "permission"
              ? "Camera permission denied. Please allow camera access and try again."
              : error.type === "not-found"
                ? "No camera found on this device."
                : error.message}
          </AlertDescription>
        </Alert>
      )}

      <div className="flex gap-2">
        {!isActive ? (
          <Button
            onClick={startScanning}
            disabled={!canStartScanning || isLoading}
            className="flex-1"
          >
            <Camera className="w-4 h-4 mr-2" />
            {isLoading ? "Starting..." : "Start Camera"}
          </Button>
        ) : (
          <>
            <Button
              onClick={stopScanning}
              disabled={isLoading}
              variant="outline"
              className="flex-1"
            >
              <CameraOff className="w-4 h-4 mr-2" />
              Stop Camera
            </Button>
            {isMobile && (
              <Button
                onClick={switchCamera}
                disabled={isLoading}
                variant="outline"
              >
                <SwitchCamera className="w-4 h-4" />
              </Button>
            )}
          </>
        )}
      </div>

      {isScanning && (
        <p className="text-sm text-center text-muted-foreground">
          Point camera at QR code or barcode...
        </p>
      )}
    </div>
  );
}
