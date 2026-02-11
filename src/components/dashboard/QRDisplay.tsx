import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Copy, Download } from 'lucide-react';

interface QRDisplayProps {
  qrToken: string;
  visitId: string;
  title?: string;
  description?: string;
}

export const QRDisplay: React.FC<QRDisplayProps> = ({
  qrToken,
  visitId,
  title = 'Visit QR Code',
  description = 'Give this QR code to the patient for doctor and pharmacy access'
}) => {
  const handleCopyToken = () => {
    navigator.clipboard.writeText(qrToken);
    // You could show a toast notification here
  };

  const handleDownloadQR = () => {
    const svg = document.getElementById('qr-code');
    if (!svg) return;
    
    const svgData = new XMLSerializer().serializeToString(svg);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const img = new Image();
    
    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx?.drawImage(img, 0, 0);
      const pngFile = canvas.toDataURL('image/png');
      const downloadLink = document.createElement('a');
      downloadLink.download = `visit-${visitId}.png`;
      downloadLink.href = pngFile;
      downloadLink.click();
    };
    
    img.src = 'data:image/svg+xml;base64,' + btoa(svgData);
  };

  return (
    <div className="space-y-4 rounded-lg border border-slate-200 bg-white p-6">
      <div>
        <h3 className="text-sm font-semibold text-slate-900">{title}</h3>
        <p className="mt-1 text-xs text-slate-600">{description}</p>
      </div>

      <div className="flex flex-col items-center space-y-4">
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <QRCodeSVG
            id="qr-code"
            value={qrToken}
            size={200}
            level="H"
            includeMargin
          />
        </div>

        <div className="w-full space-y-2 text-center">
          <p className="text-xs font-medium text-slate-700">Visit ID</p>
          <code className="block rounded-md bg-slate-100 px-3 py-2 text-xs font-mono text-slate-900 break-all">
            {visitId}
          </code>
        </div>

        <div className="flex w-full gap-2">
          <button
            onClick={handleCopyToken}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Copy className="h-3.5 w-3.5" />
            Copy Token
          </button>
          <button
            onClick={handleDownloadQR}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-3.5 w-3.5" />
            Download QR
          </button>
        </div>

        <div className="rounded-md bg-amber-50 p-3">
          <p className="text-xs text-amber-800">
            <span className="font-medium">Note:</span> This QR code expires in 10 hours or when medicine is issued.
          </p>
        </div>
      </div>
    </div>
  );
};