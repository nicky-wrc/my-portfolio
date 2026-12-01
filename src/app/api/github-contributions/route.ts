import { siteConfig } from "@/data/site";
import {
  parseContributions,
  type Contributions,
} from "@/lib/github-contributions";

export async function GET() {
  try {
    const response = await fetch(
      `https://github.com/users/${encodeURIComponent(siteConfig.github.handle)}/contributions`,
      {
        headers: { Accept: "text/html" },
        // Always fetch fresh here; the CDN header below is the only cache, so
        // `updatedAt` is the real time the calendar was read from GitHub.
        cache: "no-store",
        signal: AbortSignal.timeout(10000),
      },
    );
    if (!response.ok) throw new Error("GitHub unavailable");
    const days = parseContributions(await response.text());
    const data: Contributions = {
      username: siteConfig.github.handle,
      days,
      total: days.reduce((sum, day) => sum + day.count, 0),
      updatedAt: new Date().toISOString(),
    };
    return Response.json(data, {
      // CDN keeps a copy for 8 minutes, then may serve it 2 more while refetching: at most ~10 minutes old.
      headers: { "Cache-Control": "public, max-age=60, s-maxage=480, stale-while-revalidate=120" },
    });
  } catch {
    return Response.json(
      { error: "GitHub activity is temporarily unavailable." },
      { status: 502, headers: { "Cache-Control": "no-store" } },
    );
  }
}
