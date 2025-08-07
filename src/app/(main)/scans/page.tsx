'use client';

import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  interpretScan,
  type InterpretScanOutput,
} from '@/ai/flows/interpret-scan';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import Image from 'next/image';
import { FileUploader } from '@/components/file-uploader';

export default function ScansPage() {
  const [scanFile, setScanFile] = useState<File | null>(null);
  const [scanResult, setScanResult] = useState<InterpretScanOutput | null>(
    null
  );
  const [isScanLoading, setIsScanLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = (file: File | null) => {
    if (file) {
      setScanFile(file);
      setScanResult(null);
      setError(null);
    }
  };

  const handleScanInterpretation = async () => {
    if (!scanFile) return;
    setIsScanLoading(true);
    setScanResult(null);
    setError(null);
    try {
      const reader = new FileReader();
      reader.readAsDataURL(scanFile);
      reader.onload = async () => {
        const scanDataUri = reader.result as string;
        const result = await interpretScan({ scanDataUri });
        setScanResult(result);
        setIsScanLoading(false);
      };
      reader.onerror = () => {
         setError('Failed to read the scan file.');
         setIsScanLoading(false);
      }
    } catch (e) {
      setError('Failed to interpret scan. Please try again.');
      setIsScanLoading(false);
    }
  };

  const InterpretationResult = ({
    result,
  }: {
    result: InterpretScanOutput;
  }) => (
    <Alert>
      <CheckCircle2 className="h-4 w-4" />
      <AlertTitle>Interpretation Complete</AlertTitle>
      <AlertDescription>
        <p className="mt-2">{result.interpretation}</p>
      </AlertDescription>
    </Alert>
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-headline">Medical Scan Analysis</h1>
        <p className="text-muted-foreground">
          Upload your MRI or CT scans for an AI-powered interpretation using Med-Gemini.
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="font-headline">
            Medical Scan Uploader
          </CardTitle>
          <CardDescription>
            Upload an MRI or CT scan for an AI-powered interpretation.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <FileUploader
            id="scan-uploader"
            onFileSelect={handleFileSelect}
            acceptedTypes="image/png, image/jpeg, image/dicom"
            description="PNG, JPG, or DICOM files"
          />
          {scanFile && (
            <div className="text-sm text-muted-foreground">
              Selected file: {scanFile.name}
            </div>
          )}
          {isScanLoading && <Skeleton className="h-64 w-full" />}
          {scanFile && !isScanLoading && (
            <div className="w-full h-64 relative mt-4 rounded-lg overflow-hidden border">
              <Image
                src={URL.createObjectURL(scanFile)}
                alt="Scan preview"
                fill
                className="object-contain"
                data-ai-hint="medical scan"
              />
            </div>
          )}
          <Button
            onClick={handleScanInterpretation}
            disabled={!scanFile || isScanLoading}
          >
            {isScanLoading ? 'Interpreting with Med-Gemini...' : 'Interpret Scan'}
          </Button>
          
          {scanResult && <InterpretationResult result={scanResult} />}
        </CardContent>
      </Card>
    </div>
  );
}
