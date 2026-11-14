import { getPublishedRates } from "../../../../lib/commercial/rate-matrix.js";

const json = (data, init) => Response.json(data, init);

export async function GET() {
  try {
    const published = getPublishedRates();
    return json(
      {
        success: true,
        version: published.version,
        effectiveAt: published.effectiveAt,
        publishedAt: published.publishedAt,
        rates: published.rates,
        auxFees: published.auxFees,
        syncStatus: "ACTIVE",
      },
      {
        status: 200,
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=30",
        },
      }
    );
  } catch (err) {
    return json({ error: "Error fetching public rates." }, { status: 500 });
  }
}
