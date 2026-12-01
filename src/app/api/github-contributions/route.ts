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
        // GitHub refreshes the public calendar within minutes; 15 minutes keeps it fresh without hammering it.
        next: { revalidate: 900 },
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
      headers: { "Cache-Control": "public, max-age=120, s-maxage=900, stale-while-revalidate=3600" },
    });
  } catch {
    return Response.json(
      { error: "GitHub activity is temporarily unavailable." },
      { status: 502, headers: { "Cache-Control": "no-store" } },
    );
  }
}
