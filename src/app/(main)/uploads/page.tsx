'use client';

import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import {
  extractPrescriptionData,
  type ExtractPrescriptionDataOutput,
} from '@/ai/flows/extract-prescription-data';
import {
  interpretScan,
  type InterpretScanOutput,
} from '@/ai/flows/interpret-scan';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle, CheckCircle2, FileText, Scan } from 'lucide-react';
import Image from 'next/image';
import { FileUploader } from '@/components/file-uploader';

export default function UploadsPage() {
  const [prescriptionFile, setPrescriptionFile] = useState<File | null>(null);
  const [prescriptionResult, setPrescriptionResult] =
    useState<ExtractPrescriptionDataOutput | null>(null);
  const [isPrescriptionLoading, setIsPrescriptionLoading] = useState(false);

  const [scanFile, setScanFile] = useState<File | null>(null);
  const [scanResult, setScanResult] = useState<InterpretScanOutput | null>(
    null
  );
  const [isScanLoading, setIsScanLoading] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = (
    file: File | null,
    setFile: React.Dispatch<React.SetStateAction<File | null>>,
    setResult: (res: any) => void
  ) => {
    if (file) {
      setFile(file);
      setResult(null);
      setError(null);
    }
  };

  const handlePrescriptionAnalysis = async () => {
    if (!prescriptionFile) return;
    setIsPrescriptionLoading(true);
    setPrescriptionResult(null);
    setError(null);
    try {
      const reader = new FileReader();
      reader.readAsDataURL(prescriptionFile);
      reader.onload = async () => {
        const prescriptionImageDataUri = reader.result as string;
        const result = await extractPrescriptionData({
          prescriptionImageDataUri,
        });
        setPrescriptionResult(result);
        setIsPrescriptionLoading(false);
      };
      reader.onerror = () => {
         setError('Failed to read the prescription file.');
         setIsPrescriptionLoading(false);
      }
    } catch (e) {
      setError('Failed to process prescription. Please try again.');
      setIsPrescriptionLoading(false);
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

  const AnalysisResult = ({
    result,
  }: {
    result: ExtractPrescriptionDataOutput;
  }) => (
    <Alert>
      <CheckCircle2 className="h-4 w-4" />
      <AlertTitle>Analysis Complete</AlertTitle>
      <AlertDescription>
        <ul className="mt-2 space-y-2">
          {result.medicationDetails.map((med, index) => (
            <li key={index} className="border-l-2 pl-4 border-primary">
              <p>
                <strong>Medication:</strong> {med.medicationName}
              </p>
              <p>
                <strong>Dosage:</strong> {med.dosage}
              </p>
              <p>
                <strong>Frequency:</strong> {med.frequency}
              </p>
            </li>
          ))}
        </ul>
      </AlertDescription>
    </Alert>
  );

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
        <h1 className="text-3xl font-headline">Upload Documents</h1>
        <p className="text-muted-foreground">
          Upload your prescriptions and medical scans for AI analysis.
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="prescription" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="prescription">
            <FileText className="mr-2 h-4 w-4" />
            Prescription
          </TabsTrigger>
          <TabsTrigger value="scan">
            <Scan className="mr-2 h-4 w-4" />
            Medical Scan
          </TabsTrigger>
        </TabsList>
        <TabsContent value="prescription">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline">
                Prescription Uploader
              </CardTitle>
              <CardDescription>
                Upload an image of your prescription to extract medication
                details.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FileUploader
                id="prescription-uploader"
                onFileSelect={(file) => handleFileUpload(file, setPrescriptionFile, setPrescriptionResult)}
                acceptedTypes="image/png, image/jpeg"
                description="PNG or JPG files"
              />
              {prescriptionFile && (
                <div className="text-sm text-muted-foreground">
                  Selected file: {prescriptionFile.name}
                </div>
              )}
              <Button
                onClick={handlePrescriptionAnalysis}
                disabled={!prescriptionFile || isPrescriptionLoading}
              >
                {isPrescriptionLoading ? 'Analyzing...' : 'Analyze Prescription'}
              </Button>
              {isPrescriptionLoading && <Skeleton className="h-24 w-full" />}
              {prescriptionResult && (
                <AnalysisResult result={prescriptionResult} />
              )}
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="scan">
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
                onFileSelect={(file) => handleFileUpload(file, setScanFile, setScanResult)}
                acceptedTypes="image/png, image/jpeg"
                description="PNG or JPG files"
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
                  />
                </div>
              )}
              <Button
                onClick={handleScanInterpretation}
                disabled={!scanFile || isScanLoading}
              >
                {isScanLoading ? 'Interpreting...' : 'Interpret Scan'}
              </Button>
              
              {scanResult && <InterpretationResult result={scanResult} />}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
