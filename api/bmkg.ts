interface ApiRequest {
  method?: string;
  query?: Record<string, string | string[] | undefined>;
}

interface ApiResponse {
  setHeader: (name: string, value: string) => void;
  status: (code: number) => {
    json: (body: unknown) => void;
    end: () => void;
  };
}

const ADM4_PATTERN = /^\d{2}\.\d{2}\.\d{2}\.\d{4}$/;

export default async function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.status(204).end();
    return;
  }

  const rawAdm4 = req.query?.adm4;
  const adm4 = Array.isArray(rawAdm4) ? rawAdm4[0] : rawAdm4;

  if (!adm4 || !ADM4_PATTERN.test(adm4)) {
    res.status(400).json({ error: 'Parameter adm4 tidak valid. Gunakan format XX.XX.XX.XXXX' });
    return;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6000);

  try {
    const upstream = await fetch(
      `https://api.bmkg.go.id/publik/prakiraan-cuaca?adm4=${encodeURIComponent(adm4)}`,
      {
        signal: controller.signal,
        headers: {
          Accept: 'application/json',
          'User-Agent': 'AwanisWeatherPWA/1.0'
        }
      }
    );

    if (!upstream.ok) {
      res.status(upstream.status).json({ error: `BMKG upstream error (${upstream.status})` });
      return;
    }

    const data = await upstream.json();
    res.setHeader('Cache-Control', 's-maxage=900, stale-while-revalidate=1800');
    res.status(200).json(data);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gagal menghubungi server BMKG';
    res.status(502).json({ error: message });
  } finally {
    clearTimeout(timeout);
  }
}
