import { NextResponse } from "next/server";
import { getEnvironment } from "../../../lib/env";

export async function GET() {
  try {
    const environment = getEnvironment();
    return NextResponse.json(
      {
        status: "ok",
        databaseConfigured: Boolean(environment.DATABASE_URL),
        timestamp: new Date().toISOString(),
      },
      {
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch {
    return NextResponse.json(
      {
        status: "degraded",
        configurationValid: false,
        databaseConfigured: Boolean(process.env.DATABASE_URL),
      },
      {
        status: 503,
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  }
}
