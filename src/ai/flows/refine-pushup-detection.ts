'use server';

/**
 * @fileOverview This file defines a Genkit flow for refining push-up detection using AI.
 *
 * It includes:
 * - refinePushupDetection: The main function to refine push-up detection.
 * - RefinePushupDetectionInput: The input type for the refinePushupDetection function.
 * - RefinePushupDetectionOutput: The output type for the refinePushupDetection function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const RefinePushupDetectionInputSchema = z.object({
  gyroData: z
    .string()
    .describe(
      'Gyroscope data captured during push-up attempts, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.'
    ),
  videoDataUri: z
    .string()
    .describe(
      'A video frame from the push-up session, as a data URI that must include a MIME type and use Base64 encoding.'
    ),
  pushUpCount: z.number().describe('The number of push-ups detected by the gyroscope.'),
  userDescription: z
    .string()
    .describe(
      'The description of the user doing the push ups, including form, speed and any other observations.'
    ),
});
export type RefinePushupDetectionInput = z.infer<typeof RefinePushupDetectionInputSchema>;

const RefinePushupDetectionOutputSchema = z.object({
  adjustedPushUpCount: z
    .number()
    .describe('The AI-adjusted push-up count, accounting for incomplete or fake repetitions.'),
  feedback: z
    .string()
    .describe('Feedback on the user\'s form and consistency, based on the gyroscope data and video frame.'),
});
export type RefinePushupDetectionOutput = z.infer<typeof RefinePushupDetectionOutputSchema>;

export async function refinePushupDetection(input: RefinePushupDetectionInput): Promise<RefinePushupDetectionOutput> {
  return refinePushupDetectionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'refinePushupDetectionPrompt',
  input: {schema: RefinePushupDetectionInputSchema},
  output: {schema: RefinePushupDetectionOutputSchema},
  prompt: `You are an AI-powered fitness coach specializing in push-up form analysis.

  Based on the gyroscope data, video frame, user description and initial push-up count,
  refine the push-up count to accurately reflect the number of complete and valid repetitions.
  Analyze the video frame to assess the user's form (e.g., body alignment, depth of push-up).
  Provide feedback to the user on their form and consistency. For example, mention if the pushups are not going low enough or if their back is sagging.
  Explain your reasoning for adjusting the count.

  Video Frame: {{media url=videoDataUri}}
  Gyroscope Data: {{media url=gyroData}}
  Initial Push-Up Count: {{{pushUpCount}}}
  User Description: {{{userDescription}}}
  `,
});

const refinePushupDetectionFlow = ai.defineFlow(
  {
    name: 'refinePushupDetectionFlow',
    inputSchema: RefinePushupDetectionInputSchema,
    outputSchema: RefinePushupDetectionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
