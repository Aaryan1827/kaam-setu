import { NextRequest, NextResponse } from 'next/server';

interface AiRequestBody {
  mode: 'bio' | 'job';
  trade?: string;
  city?: string;
  experienceYears?: number;
  skills?: string[];
  draft?: string;
  language?: 'en' | 'hi' | 'mr';
}

function buildFallbackText(body: AiRequestBody): string {
  const trade = body.trade || 'Skilled Worker';
  const city = body.city || 'India';
  const years = body.experienceYears || 5;
  const skills =
    Array.isArray(body.skills) && body.skills.length > 0
      ? body.skills.slice(0, 3).join(', ')
      : trade;

  if (body.mode === 'job') {
    const draft = body.draft?.trim();
    return draft
      ? `${draft} Looking for a reliable ${trade.toLowerCase()} in ${city} who brings standard hand tools, inspects the site before starting, and shares a clear material list upfront.`
      : `Need an experienced ${trade.toLowerCase()} in ${city} for neat, on-time residential work. Must inspect measurements on site, follow safety checks, and ensure clean finishing.`;
  }

  if (body.language === 'mr') {
    return `${city} मध्ये ${years} वर्षांचा अनुभव असलेले विश्वासार्ह ${trade}. ${skills} मध्ये कुशल, वेळेवर काम आणि स्वच्छ फिनिशिंगसाठी प्रसिद्ध.`;
  }

  if (body.language === 'hi') {
    return `${city} में ${years} वर्षों के अनुभव के साथ विश्वसनीय ${trade}। ${skills} में दक्ष, समय पर काम और साफ-सुथरी फिनिशिंग के लिए पहचाने जाते हैं।`;
  }

  return `Trusted ${trade} in ${city} with ${years} years of hands-on experience. Skilled in ${skills}, known for punctual site visits, transparent estimates, and clean finishing.`;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as AiRequestBody;
    const apiKey = process.env.GEMINI_API_KEY?.trim();

    if (!apiKey) {
      return NextResponse.json({
        text: buildFallbackText(body),
        usedFallback: true,
      });
    }

    const prompt =
      body.mode === 'job'
        ? `Rewrite this home-service job description for an Indian customer hiring a ${body.trade || 'skilled worker'} in ${body.city || 'India'}. Keep it 2-3 clear sentences, practical, polite, and specific about scope and cleanliness. Draft: "${body.draft || ''}"`
        : `Write a crisp 2-sentence professional worker bio in ${body.language === 'mr' ? 'Marathi (Devanagari)' : body.language === 'hi' ? 'Hindi (Devanagari)' : 'clear English'} for an Indian ${body.trade || 'skilled worker'} based in ${body.city || 'India'} with ${body.experienceYears || 5} years experience and skills: ${(body.skills || []).join(', ')}. Draft notes: "${body.draft || ''}". Return only the bio text.`;

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      }
    );

    if (!res.ok) {
      return NextResponse.json({
        text: buildFallbackText(body),
        usedFallback: true,
      });
    }

    const data = await res.json();
    const text =
      data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() ||
      buildFallbackText(body);

    return NextResponse.json({ text, usedFallback: false });
  } catch {
    return NextResponse.json(
      {
        text: 'Experienced skilled tradesperson focused on timely, clean, and reliable residential work.',
        usedFallback: true,
      },
      { status: 200 }
    );
  }
}
