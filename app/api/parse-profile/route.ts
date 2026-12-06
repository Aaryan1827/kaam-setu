import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import {
  ALLOWED_TRADES,
  ParsedProfileSchema,
  RequestSchema,
  SYSTEM_PROMPT,
  createRateLimiter,
} from '@/lib/parseProfile';

const rateLimiter = createRateLimiter(10, 60_000);

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim() || 'unknown';
  }
  return request.headers.get('x-real-ip') || 'unknown';
}

export async function POST(request: NextRequest) {
  // Stage 0: Rate limit
  const ip = getClientIp(request);
  if (rateLimiter.isRateLimited(ip)) {
    console.error('[parse-profile] rate_limit: exceeded 10 req/min');
    return NextResponse.json(
      {
        code: 'rate_limited',
        error: 'Too many requests. Please wait a minute and try again.',
      },
      { status: 429 }
    );
  }

  // Stage 1: Config check
  let apiKey = '';
  let modelName = 'gemini-4-hydrogen';
  try {
    apiKey = process.env.GEMINI_API_KEY?.trim() || '';
    modelName = process.env.GEMINI_MODEL?.trim() || 'gemini-4-hydrogen';
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is empty or undefined');
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown config error';
    console.error(`[parse-profile] config_check: ${msg}`);
    return NextResponse.json(
      {
        code: 'config_missing',
        error: "Voice service isn't configured. Please type your details below.",
      },
      { status: 500 }
    );
  }

  // Stage 2: Request validation
  let transcript = '';
  try {
    const body: unknown = await request.json();
    const parsed = RequestSchema.safeParse(body);
    if (!parsed.success) {
      throw new Error(parsed.error.issues[0]?.message || 'Invalid request body');
    }
    transcript = parsed.data.transcript;
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Malformed JSON body';
    console.error(`[parse-profile] request_validation: ${msg}`);
    return NextResponse.json(
      {
        code: 'invalid_input',
        error: 'Please say or type 1 to 1000 characters about your work.',
      },
      { status: 400 }
    );
  }

  // Stage 3: Gemini call
  let rawText = '';
  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: modelName,
      contents: transcript,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        thinkingConfig: {
          thinkingLevel: ThinkingLevel.LOW,
        },
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            nameLocal: { type: Type.STRING },
            trade: {
              type: Type.STRING,
              enum: [...ALLOWED_TRADES],
            },
            skills: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              maxItems: 6,
            },
            experienceYears: { type: Type.NUMBER },
            city: { type: Type.STRING },
            language: { type: Type.STRING },
          },
          required: [
            'name',
            'nameLocal',
            'trade',
            'skills',
            'experienceYears',
            'city',
            'language',
          ],
        },
      },
    });
    rawText = response.text || '';
    if (!rawText) {
      throw new Error('Model returned empty text');
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Upstream SDK call failed';
    console.error(`[parse-profile] gemini_call: ${msg}`);
    return NextResponse.json(
      {
        code: 'upstream_error',
        error:
          "Couldn't reach the voice service. Please try again or type your details.",
      },
      { status: 502 }
    );
  }

  // Stage 4: JSON parse
  let jsonOutput: unknown;
  try {
    jsonOutput = JSON.parse(rawText);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Invalid JSON from model';
    console.error(`[parse-profile] json_parse: ${msg}`);
    return NextResponse.json(
      {
        code: 'invalid_model_output',
        error: "Couldn't understand, please try again or type your details.",
      },
      { status: 502 }
    );
  }

  // Stage 5: Zod validation of output
  try {
    const validated = ParsedProfileSchema.safeParse(jsonOutput);
    if (!validated.success) {
      throw new Error(validated.error.issues[0]?.message || 'Schema mismatch');
    }
    return NextResponse.json(validated.data, {
      status: 200,
      headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Output validation failed';
    console.error(`[parse-profile] output_validation: ${msg}`);
    return NextResponse.json(
      {
        code: 'invalid_model_output',
        error: "Couldn't understand, please try again or type your details.",
      },
      { status: 502 }
    );
  }
}
