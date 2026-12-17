import { BlobPreconditionFailedError, get, put } from "@vercel/blob";
import { NextRequest, NextResponse, userAgent } from "next/server";
import {
  emptyTraffic,
  recordView,
  trafficDay,
  trafficReport,
  type Traffic,
} from "@/lib/stats/traffic";

const file = "traffic.json";
const cookie = "portfolio-visit";
const headers = { "Cache-Control": "private, no-store" };

// Local development and previews must never add to the public counters.
let local: Traffic | undefined;
async function traffic(today: string, write: boolean, lastVisit?: string) {
  if (process.env.VERCEL_ENV !== "production") {
    local ??= emptyTraffic(today);
    if (write) recordView(local, today, lastVisit);
    return trafficReport(local, today);
  }

  // Compare-and-swap prevents concurrent requests on different instances
  // from losing each other's increments.
  for (let attempt = 0; attempt < 5; attempt++) {
    const blob = await get(file, { access: "private", useCache: false });
    const state: Traffic = blob
      ? await new Response(blob.stream).json()
      : emptyTraffic(today);
    if (!write) return trafficReport(state, today);
    recordView(state, today, lastVisit);
    try {
      await put(file, JSON.stringify(state), {
        access: "private",
        contentType: "application/json",
        addRandomSuffix: false,
        ifMatch: blob?.blob.etag,
      });
      return trafficReport(state, today);
    } catch (error) {
      // Two requests can also race to create the initial file.
      if (blob && !(error instanceof BlobPreconditionFailedError)) throw error;
      if (attempt === 4) throw error;
      await new Promise((resolve) =>
        setTimeout(resolve, 40 * (attempt + 1) + Math.random() * 80),
      );
    }
  }
  throw new Error("Traffic counter busy");
}

function unavailable(error: unknown) {
  console.error(
    "Traffic counter unavailable",
    error instanceof Error ? error.name : "storage error",
  );
  return NextResponse.json(
    { error: "Traffic counts unavailable" },
    { status: 503, headers },
  );
}

export async function GET() {
  try {
    return NextResponse.json(await traffic(trafficDay(), false), { headers });
  } catch (error) {
    return unavailable(error);
  }
}

export async function POST(request: NextRequest) {
  const h = request.headers;
  if (
    h.get("sec-fetch-site") !== "same-origin" ||
    h.get("x-portfolio-view") !== "1"
  ) {
    return new NextResponse(null, { status: 403, headers });
  }
  if (
    userAgent(request).isBot ||
    h.get("dnt") === "1" ||
    h.get("sec-gpc") === "1"
  )
    return GET();

  const today = trafficDay();
  const previous = request.cookies.get(cookie)?.value;
  const lastVisit =
    previous && /^\d{4}-\d{2}-\d{2}$/.test(previous) ? previous : undefined;
  try {
    const response = NextResponse.json(await traffic(today, true, lastVisit), {
      headers,
    });
    if (lastVisit !== today) {
      response.cookies.set(cookie, today, {
        path: "/api/analytics",
        httpOnly: true,
        sameSite: "strict",
        secure: process.env.VERCEL_ENV === "production",
        maxAge: 365 * 86400,
      });
    }
    return response;
  } catch (error) {
    return unavailable(error);
  }
}
