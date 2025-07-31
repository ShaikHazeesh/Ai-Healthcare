'use server';

/**
 * @fileOverview This file defines a Genkit flow to extract medication information from a prescription image.
 * 
 * - extractPrescriptionData - A function that takes a prescription image as input and returns the extracted medication details.
 * - ExtractPrescriptionDataInput - The input type for the extractPrescriptionData function.
 * - ExtractPrescriptionDataOutput - The output type for the extractPrescriptionData function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExtractPrescriptionDataInputSchema = z.object({
  prescriptionImageDataUri: z
    .string()
    .describe(
      "A photo of a prescription, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type ExtractPrescriptionDataInput = z.infer<typeof ExtractPrescriptionDataInputSchema>;

const ExtractPrescriptionDataOutputSchema = z.object({
  medicationDetails: z.array(
    z.object({
      medicationName: z.string().describe('The name of the medication.'),
      dosage: z.string().describe('The dosage of the medication.'),
      frequency: z.string().describe('The frequency of medication intake.'),
    })
  ).describe('A list of medication details extracted from the prescription.'),
});
export type ExtractPrescriptionDataOutput = z.infer<typeof ExtractPrescriptionDataOutputSchema>;

export async function extractPrescriptionData(
  input: ExtractPrescriptionDataInput
): Promise<ExtractPrescriptionDataOutput> {
  return extractPrescriptionDataFlow(input);
}

const extractPrescriptionDataPrompt = ai.definePrompt({
  name: 'extractPrescriptionDataPrompt',
  input: {schema: ExtractPrescriptionDataInputSchema},
  output: {schema: ExtractPrescriptionDataOutputSchema},
  prompt: `You are an expert pharmacist specializing in extracting medication details from prescription images. Extract the medication name, dosage, and frequency from the following prescription image.  If any of the fields cannot be determined, then return \"unknown\".

Prescription Image: {{media url=prescriptionImageDataUri}}

Return the data in JSON format.`,
});

const extractPrescriptionDataFlow = ai.defineFlow(
  {
    name: 'extractPrescriptionDataFlow',
    inputSchema: ExtractPrescriptionDataInputSchema,
    outputSchema: ExtractPrescriptionDataOutputSchema,
  },
  async input => {
    const {output} = await extractPrescriptionDataPrompt(input);
    return output!;
  }
);

