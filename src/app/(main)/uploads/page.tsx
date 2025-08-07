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
  extractPrescriptionData,
  type ExtractPrescriptionDataOutput,
} from '@/ai/flows/extract-prescription-data';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle, CheckCircle2, FileText } from 'lucide-react';
import { FileUploader } from '@/components/file-uploader';

export default function UploadsPage() {
  const [prescriptionFile, setPrescriptionFile] = useState<File | null>(null);
  const [prescriptionResult, setPrescriptionResult] =
    useState<ExtractPrescriptionDataOutput | null>(null);
  const [isPrescriptionLoading, setIsPrescriptionLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = (file: File | null) => {
    if (file) {
      setPrescriptionFile(file);
      setPrescriptionResult(null);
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

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-headline">Upload Documents</h1>
        <p className="text-muted-foreground">
          Upload your prescriptions for AI analysis.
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
                <div className="flex items-center gap-2">
                    <FileText className="h-6 w-6" />
                    <CardTitle className="font-headline">
                        Prescription Uploader
                    </CardTitle>
                </div>
              <CardDescription>
                Upload an image of your prescription to extract medication
                details.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FileUploader
                id="prescription-uploader"
                onFileSelect={handleFileSelect}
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
    </div>
  );
}
