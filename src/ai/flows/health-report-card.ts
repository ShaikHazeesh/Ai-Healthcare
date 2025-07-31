'use server';

/**
 * @fileOverview Generates a summary health report card based on scan/prescription data.
 *
 * - generateHealthReportCard - A function that generates the health report card.
 * - GenerateHealthReportCardInput - The input type for the generateHealthReportCard function.
 * - GenerateHealthReportCardOutput - The return type for the generateHealthReportCard function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateHealthReportCardInputSchema = z.object({
  scanData: z
    .string()
    .optional()
    .describe('Data from the scan, if available.'),
  prescriptionData: z
    .string()
    .optional()
    .describe('Data from the prescription, if available.'),
});
export type GenerateHealthReportCardInput = z.infer<
  typeof GenerateHealthReportCardInputSchema
>;

const GenerateHealthReportCardOutputSchema = z.object({
  summary: z.string().describe('A summary of the health report card.'),
  recommendations: z
    .string()
    .describe('Recommendations based on the scan/prescription data.'),
});
export type GenerateHealthReportCardOutput = z.infer<
  typeof GenerateHealthReportCardOutputSchema
>;

export async function generateHealthReportCard(
  input: GenerateHealthReportCardInput
): Promise<GenerateHealthReportCardOutput> {
  return generateHealthReportCardFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateHealthReportCardPrompt',
  input: {schema: GenerateHealthReportCardInputSchema},
  output: {schema: GenerateHealthReportCardOutputSchema},
  prompt: `You are a medical expert summarizing health information.

  Based on the provided scan data and prescription data, generate a concise health report card summarizing key findings and recommendations.

  Scan Data: {{{scanData}}}
  Prescription Data: {{{prescriptionData}}}

  Summary:
  Recommendations:`, // Add colon to the end of Summary:
});

const generateHealthReportCardFlow = ai.defineFlow(
  {
    name: 'generateHealthReportCardFlow',
    inputSchema: GenerateHealthReportCardInputSchema,
    outputSchema: GenerateHealthReportCardOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
