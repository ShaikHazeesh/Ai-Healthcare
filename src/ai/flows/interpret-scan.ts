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

const HUGGINGFACE_MODEL_URL = 'https://api-inference.huggingface.co/models/nlpconnect/vit-gpt2-image-captioning';

const InterpretScanInputSchema = z.object({
  scanDataUri: z
    .string()
    .describe(
      "MRI or CT scan data, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type InterpretScanInput = z.infer<typeof InterpretScanInputSchema>;

const InterpretScanOutputSchema = z.object({
  interpretation: z
    .string()
    .describe('AI-powered interpretation of the scan results from Hugging Face.'),
});
export type InterpretScanOutput = z.infer<typeof InterpretScanOutputSchema>;

// Helper function to convert Data URI to Blob
function dataUriToBlob(dataUri: string): Blob {
    const byteString = atob(dataUri.split(',')[1]);
    const mimeString = dataUri.split(',')[0].split(':')[1].split(';')[0];
    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);
    for (let i = 0; i < byteString.length; i++) {
        ia[i] = byteString.charCodeAt(i);
    }
    return new Blob([ab], { type: mimeString });
}


export async function interpretScan(input: InterpretScanInput): Promise<InterpretScanOutput> {
  const { scanDataUri } = InterpretScanInputSchema.parse(input);
  const apiToken = process.env.HUGGINGFACE_API_TOKEN;

  if (!apiToken || apiToken === 'YOUR_HUGGINGFACE_TOKEN_HERE') {
    throw new Error('Hugging Face API token is not configured in .env file.');
  }

  try {
    const imageBlob = dataUriToBlob(scanDataUri);
    
    const response = await axios.post(
      HUGGINGFACE_MODEL_URL,
      imageBlob,
      {
        headers: {
          'Authorization': `Bearer ${apiToken}`,
          'Content-Type': imageBlob.type,
        },
      }
    );
    
    if (response.data && Array.isArray(response.data) && response.data[0].generated_text) {
       return { interpretation: response.data[0].generated_text };
    } else {
       throw new Error('Invalid response structure from Hugging Face API.');
    }

  } catch (error: any) {
    console.error('Error calling Hugging Face API:', error.response?.data || error.message);
    throw new Error(`Failed to interpret scan with Hugging Face model. ${error.response?.data?.error || ''}`);
  }
}
