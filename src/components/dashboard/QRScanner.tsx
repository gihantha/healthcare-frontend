import React, { useRef, useState } from 'react';
import QrScanner from 'react-qr-scanner';
import { Camera, X } from 'lucide-react';

interface QRScannerProps {
  onScan: (result: string) => void;
  onError?: (error: Error) => void;
  title?: string;
}

export const QRScanner: React.FC<QRScannerProps> = ({ onScan, onError, title = 'Scan QR Code' }) => {
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scannerRef = useRef<any>(null);

  const handleScan = (result: { text?: string } | null) => {
    if (result?.text) {
      onScan(result.text);
      stopScanner();
    }
  };

  const handleError = (err: Error) => {
    setError(err.message);
    if (onError) onError(err);
  };

  const startScanner = () => {
    setIsScanning(true);
    setError(null);
  };

  const stopScanner = () => {
    setIsScanning(false);
    if (scannerRef.current) {
      scannerRef.current.stop();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-slate-900">{title}</h3>
        {isScanning && (
          <button
            onClick={stopScanner}
            className="inline-flex items-center rounded-md bg-red-100 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-200"
          >
            <X className="mr-1 h-3 w-3" />
            Stop
          </button>
        )}
      </div>

      {!isScanning ? (
        <button
          onClick={startScanner}
          className="flex w-full flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-300 p-8 hover:border-slate-400"
        >
          <Camera className="h-12 w-12 text-slate-400" />
          <span className="mt-2 text-sm font-medium text-slate-700">Start Camera</span>
          <span className="mt-1 text-xs text-slate-500">Click to begin scanning QR code</span>
        </button>
      ) : (
        <div className="relative">
          <div className="overflow-hidden rounded-lg">
            <QrScanner
              ref={scannerRef}
              delay={300}
              onError={handleError}
              onScan={handleScan}
              style={{ width: '100%' }}
            />
          </div>
          {error && (
            <div className="mt-2 rounded-md bg-red-50 p-3">
              <p className="text-xs text-red-700">{error}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};