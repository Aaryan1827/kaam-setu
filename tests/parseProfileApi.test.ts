import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

const generateContentMock = vi.fn();

vi.mock('@google/genai', () => ({
  GoogleGenAI: class {
    models = {
      generateContent: generateContentMock,
    };
  },
  ThinkingLevel: {
    LOW: 'LOW',
    MINIMAL: 'MINIMAL',
  },
  Type: {
    OBJECT: 'OBJECT',
    STRING: 'STRING',
    ARRAY: 'ARRAY',
    NUMBER: 'NUMBER',
  },
}));

function makeRequest(body: string | object, ip = '192.0.2.1') {
  return new NextRequest('http://localhost/api/parse-profile', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-forwarded-for': ip,
    },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
}

describe('/api/parse-profile POST handler', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    process.env.GEMINI_API_KEY = 'super-secret-gemini-key-xyz';
  });

  it('returns 200 with normalized JSON and no-store cache header for valid transcript', async () => {
    generateContentMock.mockResolvedValueOnce({
      text: JSON.stringify({
        name: 'Ramesh Patil',
        nameLocal: 'रमेश पाटील',
        trade: 'electrician',
        skills: ['MCB Panels', 'Inverter Wiring'],
        experienceYears: 10,
        city: 'Pune',
        language: 'en',
      }),
    });

    const { POST } = await import('@/app/api/parse-profile/route');
    const res = await POST(
      makeRequest({
        transcript:
          "My name is Ramesh Patil, I'm an electrician in Pune with ten years of experience.",
        language: 'en',
      })
    );

    expect(res.status).toBe(200);
    expect(res.headers.get('Cache-Control')).toContain('no-store');
    const json = await res.json();
    expect(json).toEqual({
      name: 'Ramesh Patil',
      nameLocal: 'रमेश पाटील',
      trade: 'Electrician',
      skills: ['MCB Panels', 'Inverter Wiring'],
      experienceYears: 10,
      city: 'Pune',
      language: 'en',
    });
  });

  it('returns 500 config_missing without leaking key when GEMINI_API_KEY is missing', async () => {
    delete process.env.GEMINI_API_KEY;
    const { POST } = await import('@/app/api/parse-profile/route');
    const res = await POST(makeRequest({ transcript: 'Ramesh mason Jaipur' }));

    expect(res.status).toBe(500);
    const bodyText = await res.text();
    const json = JSON.parse(bodyText);
    expect(json.code).toBe('config_missing');
    expect(bodyText).not.toContain('GEMINI_API_KEY');
    expect(bodyText).not.toContain('super-secret');
  });

  it('returns 400 invalid_input for empty body, oversized transcript, and invalid JSON', async () => {
    const { POST } = await import('@/app/api/parse-profile/route');

    const emptyRes = await POST(makeRequest({ transcript: '   ' }, '192.0.2.2'));
    expect(emptyRes.status).toBe(400);
    expect((await emptyRes.json()).code).toBe('invalid_input');

    const oversizedRes = await POST(
      makeRequest({ transcript: 'x'.repeat(1001) }, '192.0.2.3')
    );
    expect(oversizedRes.status).toBe(400);
    expect((await oversizedRes.json()).code).toBe('invalid_input');

    const badJsonRes = await POST(makeRequest('{bad json', '192.0.2.4'));
    expect(badJsonRes.status).toBe(400);
    expect((await badJsonRes.json()).code).toBe('invalid_input');
  });

  it('returns 502 upstream_error without leaking raw SDK errors or secrets', async () => {
    generateContentMock.mockRejectedValueOnce(
      new Error('INTERNAL_SDK_SECRET_FAILURE super-secret-gemini-key-xyz')
    );

    const { POST } = await import('@/app/api/parse-profile/route');
    const res = await POST(
      makeRequest({ transcript: 'Ramesh mason Pune' }, '192.0.2.5')
    );

    expect(res.status).toBe(502);
    const raw = await res.text();
    expect(JSON.parse(raw).code).toBe('upstream_error');
    expect(raw).not.toContain('INTERNAL_SDK_SECRET_FAILURE');
    expect(raw).not.toContain('super-secret-gemini-key-xyz');
  });

  it('returns 502 invalid_model_output for malformed model JSON or invalid trade', async () => {
    generateContentMock.mockResolvedValueOnce({ text: 'not valid json {' });
    const { POST } = await import('@/app/api/parse-profile/route');

    const badJsonRes = await POST(
      makeRequest({ transcript: 'Ramesh mason Pune' }, '192.0.2.6')
    );
    expect(badJsonRes.status).toBe(502);
    expect((await badJsonRes.json()).code).toBe('invalid_model_output');

    generateContentMock.mockResolvedValueOnce({
      text: JSON.stringify({
        name: 'Ramesh',
        nameLocal: '',
        trade: 'Astronaut',
        skills: [],
        experienceYears: 5,
        city: 'Pune',
        language: 'en',
      }),
    });

    const badTradeRes = await POST(
      makeRequest({ transcript: 'Ramesh astronaut Pune' }, '192.0.2.7')
    );
    expect(badTradeRes.status).toBe(502);
    expect((await badTradeRes.json()).code).toBe('invalid_model_output');
  });

  it('returns 429 rate_limited on the 11th request from the same IP', async () => {
    generateContentMock.mockResolvedValue({
      text: JSON.stringify({
        name: 'Ramesh',
        nameLocal: '',
        trade: 'Mason',
        skills: [],
        experienceYears: 5,
        city: 'Pune',
        language: 'en',
      }),
    });

    const { POST } = await import('@/app/api/parse-profile/route');
    for (let i = 0; i < 10; i++) {
      const ok = await POST(
        makeRequest({ transcript: 'Ramesh mason Pune' }, '192.0.2.99')
      );
      expect(ok.status).toBe(200);
    }

    const blocked = await POST(
      makeRequest({ transcript: 'Ramesh mason Pune' }, '192.0.2.99')
    );
    expect(blocked.status).toBe(429);
    expect((await blocked.json()).code).toBe('rate_limited');
  });
});
