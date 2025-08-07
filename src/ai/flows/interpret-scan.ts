'use server';

/**
 * @fileOverview Interprets medical scan data (MRI/CT) to provide a textual summary.
 *
 * - interpretScan - A function that takes scan data as input and returns a scan interpretation.
 * - InterpretScanInput - The input type for the interpretScan function.
 * - InterpretScanOutput - The return type for the interpretScan function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const InterpretScanInputSchema = z.object({
  scanDataUri: z
    .string()
    .describe(
      "MRI or CT scan data, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'"
    ),
});
export type InterpretScanInput = z.infer<typeof InterpretScanInputSchema>;

const InterpretScanOutputSchema = z.object({
  interpretation: z
    .string()
    .describe('AI-powered interpretation of the scan results.'),
});
export type InterpretScanOutput = z.infer<typeof InterpretScanOutputSchema>;

export async function interpretScan(
  input: InterpretScanInput
): Promise<InterpretScanOutput> {
  return interpretScanFlow(input);
}

const interpretScanPrompt = ai.definePrompt({
  name: 'interpretScanPrompt',
  input: {schema: InterpretScanInputSchema},
  output: {schema: InterpretScanOutputSchema},
  model: 'googleai/gemini-1.5-flash-latest',
  prompt: `You are a medical imaging expert. Analyze the provided medical scan (MRI or CT) and provide a detailed interpretation of the findings. Describe any anomalies, their potential significance, and suggest possible next steps.

  Scan: {{media url=scanDataUri}}`,
});

const interpretScanFlow = ai.defineFlow(
  {
    name: 'interpretScanFlow',
    inputSchema: InterpretScanInputSchema,
    outputSchema: InterpretScanOutputSchema,
  },
  async input => {
    const {output} = await interpretScanPrompt(input);
    return output!;
  }
);
