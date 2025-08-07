'use server';

/**
 * @fileOverview Interprets medical scan data (MRI/CT) to provide a textual summary using Hugging Face.
 *
 * - interpretScan - A function that takes scan data as input and returns a scan interpretation.
 * - InterpretScanInput - The input type for the interpretScan function.
 * - InterpretScanOutput - The return type for the interpretScan function.
 */

import { z } from 'genkit';
import axios from 'axios';

const HUGGINGFACE_MODEL_URL =
  'https://api-inference.huggingface.co/models/bm-k/biomedclip-vit-base-patch16';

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
    .describe('AI-powered interpretation of the scan results from Hugging Face.'),
});
export type InterpretScanOutput = z.infer<typeof InterpretScanOutputSchema>;

// Helper function to convert Data URI to raw binary
function dataUriToBuffer(dataUri: string): Buffer {
  const base64 = dataUri.split(',')[1];
  return Buffer.from(base64, 'base64');
}

export async function interpretScan(
  input: InterpretScanInput
): Promise<InterpretScanOutput> {
  const { scanDataUri } = InterpretScanInputSchema.parse(input);
  const apiToken = process.env.HUGGINGFACE_API_TOKEN;

  if (!apiToken || apiToken === 'YOUR_HUGGINGFACE_TOKEN_HERE') {
    throw new Error('Hugging Face API token is not configured in .env file.');
  }

  try {
    const imageBuffer = dataUriToBuffer(scanDataUri);

    const candidateLabels = [
        "tumor", "lesion", "fracture", "inflammation", "hemorrhage", 
        "normal", "abnormal finding", "cyst", "edema", "atrophy"
    ];

    const response = await axios.post(
      HUGGINGFACE_MODEL_URL,
      {
        image: imageBuffer.toString('base64'),
        candidate_labels: candidateLabels,
      },
      {
        headers: {
          Authorization: `Bearer ${apiToken}`,
          'Content-Type': 'application/json',
        },
      }
    );

    if (response.data && Array.isArray(response.data)) {
        // Sort by score and take the top 3 predictions
        const topPredictions = response.data
            .sort((a, b) => b.score - a.score)
            .slice(0, 3);
        
        const interpretationText = topPredictions
            .map(p => `${p.label} (Confidence: ${(p.score * 100).toFixed(1)}%)`)
            .join(', ');

       return { interpretation: `The model's top predictions are: ${interpretationText}.` };
    } else {
       throw new Error('Invalid response structure from Hugging Face API.');
    }
  } catch (error: any) {
    console.error(
      'Error calling Hugging Face API:',
      error.response?.data || error.message
    );
    throw new Error(
      `Failed to interpret scan with Hugging Face model. ${
        error.response?.data?.error || ''
      }`
    );
  }
}
