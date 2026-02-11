declare module 'react-qr-scanner' {
  import { Component } from 'react';
  
  interface QrScannerProps {
    delay?: number;
    style?: React.CSSProperties;
    onError?: (error: Error) => void;
    onScan?: (result: { text?: string } | null) => void;
    constraints?: MediaTrackConstraints;
    className?: string;
  }
  
  export default class QrScanner extends Component<QrScannerProps> {}
}