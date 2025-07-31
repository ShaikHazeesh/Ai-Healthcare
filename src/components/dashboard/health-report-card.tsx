'use client';

import { useState } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import {
  generateHealthReportCard,
  type GenerateHealthReportCardOutput,
} from '@/ai/flows/health-report-card';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle, Sparkles } from 'lucide-react';

export function HealthReportCardGenerator() {
  const [scanData, setScanData] = useState('');
  const [prescriptionData, setPrescriptionData] = useState('');
  const [report, setReport] =
    useState<GenerateHealthReportCardOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateReport = async () => {
    if (!scanData && !prescriptionData) {
      setError('Please provide either scan data or prescription data.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setReport(null);

    try {
      const result = await generateHealthReportCard({
        scanData,
        prescriptionData,
      });
      setReport(result);
    } catch (e) {
      setError('Failed to generate the report. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-headline flex items-center gap-2">
          <Sparkles className="text-primary" />
          AI Health Report Card
        </CardTitle>
        <CardDescription>
          Generate a summarized health report based on your scan results and
          prescriptions. Paste the text from the Uploads page analysis here.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        <div className="grid md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="scan-data">Scan Interpretation</Label>
            <Textarea
              id="scan-data"
              placeholder="Paste scan interpretation text here..."
              value={scanData}
              onChange={(e) => setScanData(e.target.value)}
              className="h-32"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="prescription-data">Prescription Details</Label>
            <Textarea
              id="prescription-data"
              placeholder="e.g., Medication: Amoxicillin, Dosage: 500mg, Frequency: Twice a day"
              value={prescriptionData}
              onChange={(e) => setPrescriptionData(e.target.value)}
              className="h-32"
            />
          </div>
        </div>
        <Button
          onClick={handleGenerateReport}
          disabled={isLoading || (!scanData && !prescriptionData)}
        >
          {isLoading ? 'Generating...' : 'Generate Report'}
        </Button>

        {isLoading && (
          <div className="space-y-4 pt-4">
            <Skeleton className="h-8 w-1/4" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-8 w-1/4" />
            <Skeleton className="h-16 w-full" />
          </div>
        )}

        {report && (
          <div className="space-y-4 pt-4">
            <div className="p-4 border rounded-lg bg-muted/50">
              <h3 className="font-semibold mb-2 font-headline">Summary</h3>
              <p className="text-muted-foreground">{report.summary}</p>
            </div>
            <div className="p-4 border rounded-lg bg-muted/50">
              <h3 className="font-semibold mb-2 font-headline">
                Recommendations
              </h3>
              <p className="text-muted-foreground">{report.recommendations}</p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
