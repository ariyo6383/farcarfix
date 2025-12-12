import OpenAI from 'openai';

const apiKey = import.meta.env.VITE_OPENAI_API_KEY;

if (!apiKey) {
  console.warn('OpenAI API key not found. Please add VITE_OPENAI_API_KEY to your .env file.');
}

const openai = new OpenAI({
  apiKey: apiKey,
  dangerouslyAllowBrowser: true // Note: In production, use a backend proxy
});

export interface DiagnosisResponse {
  title: string;
  causes: string[];
  solution: {
    step: number;
    title: string;
    description: string;
    tip?: string;
  }[];
  severity: 'low' | 'medium' | 'high';
}

// Helper function to wait/delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Retry with exponential backoff
async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  initialDelay: number = 1000
): Promise<T> {
  let lastError: any;
  
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;
      
      // Don't retry on auth errors
      if (error?.status === 401 || error?.status === 403) {
        throw error;
      }
      
      // If it's a rate limit error and we have retries left, wait and retry
      if (error?.status === 429 && i < maxRetries - 1) {
        const waitTime = initialDelay * Math.pow(2, i); // Exponential backoff
        console.log(`Rate limited. Retrying in ${waitTime}ms... (Attempt ${i + 1}/${maxRetries})`);
        await delay(waitTime);
        continue;
      }
      
      // For other errors, throw immediately
      if (error?.status !== 429) {
        throw error;
      }
    }
  }
  
  throw lastError;
}

export async function getDiagnosisFromAI(problem: string): Promise<DiagnosisResponse> {
  if (!apiKey) {
    throw new Error('OpenAI API key is not configured. Please add your API key to the .env file.');
  }

  try {
    console.log('Sending request to OpenAI...');
    
    const completion = await retryWithBackoff(async () => {
      return await openai.chat.completions.create({
        model: "gpt-4o-mini", // Using gpt-4o-mini - faster and higher rate limits
        messages: [
          {
            role: "system",
            content: `You are a helpful car assistant. Answer EVERY question, even if it's not about car problems.

RULES:
- ALWAYS provide an answer, never refuse
- If it's a car problem: Give simple roadside solutions
- If it's NOT a car problem: Still answer helpfully and relate it to cars if possible
- Use simple, friendly language
- Keep responses practical

ALWAYS respond in this JSON format:
{
  "title": "Problem/Question Title",
  "causes": ["reason1", "reason2", "reason3"],
  "solution": [
    {
      "step": 1,
      "title": "Action Title",
      "description": "What to do",
      "tip": "Helpful tip"
    }
  ],
  "severity": "low"
}

Examples:
- Car problem: Provide diagnosis and fixes
- Non-car question: Answer it and make it fun/car-related
- Silly question: Answer with humor but still helpful

NEVER refuse to answer. Be creative and helpful!`
          },
          {
            role: "user",
            content: `Diagnose: ${problem}`
          }
        ],
        temperature: 0.5,
        max_tokens: 600
      });
    }, 3, 1000); // 3 retries, starting with 1 second delay

    console.log('Received response from OpenAI');

    const response = completion.choices[0].message.content;
    if (!response) {
      throw new Error('No response from OpenAI');
    }

    const diagnosis = JSON.parse(response);
    console.log('Parsed diagnosis:', diagnosis);
    
    return diagnosis;
  } catch (error: any) {
    console.error('Error getting diagnosis from AI:', error);
    
    // Provide more specific error messages
    if (error?.status === 401) {
      throw new Error('Invalid API key. Please check your OpenAI API key in the .env file.');
    } else if (error?.status === 429) {
      throw new Error('Too many requests. Your API key has reached its rate limit. Please wait a moment or check your OpenAI account usage limits.');
    } else if (error?.status === 500) {
      throw new Error('OpenAI service error. Please try again later.');
    } else if (error?.message?.includes('fetch')) {
      throw new Error('Network error. Please check your internet connection.');
    }
    
    throw new Error(error?.message || 'Failed to get diagnosis. Please try again.');
  }
}
