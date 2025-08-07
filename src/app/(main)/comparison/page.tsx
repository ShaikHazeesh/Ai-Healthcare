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
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle, Library } from 'lucide-react';
import {
  compareModels,
  type CompareModelsOutput,
} from '@/ai/flows/compare-models';

export default function ComparisonPage() {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<CompareModelsOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleComparison = async () => {
    if (!query.trim()) {
      setError('Please enter a query to compare.');
      return;
    }
    setIsLoading(true);
    setResult(null);
    setError(null);
    try {
      const response = await compareModels({ query });
      setResult(response);
    } catch (e) {
      setError('Failed to get model comparisons. Please try again.');
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-headline">Model Comparison</h1>
        <p className="text-muted-foreground">
          Compare responses from four different AI models for the same query.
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
          <CardTitle className="font-headline">Submit a Query</CardTitle>
          <CardDescription>
            Enter any question or prompt and see how each model responds.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <Input
              placeholder="e.g., What are the symptoms of diabetes?"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleComparison()}
              disabled={isLoading}
            />
            <Button onClick={handleComparison} disabled={isLoading || !query.trim()}>
              {isLoading ? 'Comparing...' : 'Compare Models'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {isLoading && (
         <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-48 w-full" />
        </div>
      )}

      {result && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {result.responses.map((res) => (
            <Card key={res.modelName}>
              <CardHeader>
                <CardTitle className='flex items-center gap-2'><Library className="w-5 h-5" /> {res.modelName}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">{res.response}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
