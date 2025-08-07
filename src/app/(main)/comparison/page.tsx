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
import { Textarea } from '@/components/ui/textarea';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertTriangle, Bot } from 'lucide-react';
import { compareModels, CompareModelsOutput } from '@/ai/flows/compare-models';

export default function ComparisonPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<CompareModelsOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCompareModels = async () => {
    if (!query.trim()) {
        setError('Please enter a query to compare.');
        return;
    }
    setIsLoading(true);
    setError(null);
    setResults(null);
    try {
      const response = await compareModels({ query });
      setResults(response);
    } catch (e) {
      setError('Failed to fetch model comparisons. Please try again.');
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
          Get a second opinion. Compare responses from four different AI models.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Query</CardTitle>
          <CardDescription>
            Enter your medical question below to see how different models respond.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            placeholder="e.g., What are the early signs of diabetes?"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="h-24"
            disabled={isLoading}
          />
          <Button onClick={handleCompareModels} disabled={isLoading || !query.trim()}>
            {isLoading ? 'Comparing...' : 'Compare Responses'}
          </Button>
        </CardContent>
      </Card>
      
      {error && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Error</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {isLoading && (
        <div className="grid md:grid-cols-2 gap-6">
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-48 w-full" />
        </div>
      )}

      {results && (
        <div className="space-y-6">
            <h2 className="text-2xl font-headline">Comparison Results</h2>
            <div className="grid md:grid-cols-2 gap-6">
                {results.responses.map((res, index) => (
                    <Card key={index}>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-lg">
                                <Bot className="w-5 h-5 text-primary" />
                                {res.model}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-muted-foreground">{res.response}</p>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
      )}
    </div>
  );
}
