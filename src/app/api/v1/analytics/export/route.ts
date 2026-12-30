import { handleApiError } from "@/lib/api-error";
import { parseSearchParams } from "@/lib/validations/common";
import { analyticsExportQuerySchema } from "@/lib/validations/analytics";
import { requireSession } from "@/server/auth/session";
import { exportAnalyticsCsv } from "@/server/services/report.service";

export async function GET(request: Request) {
  try {
    const user = await requireSession();
    const { searchParams } = new URL(request.url);
    const query = parseSearchParams(searchParams, analyticsExportQuerySchema);
    const result = await exportAnalyticsCsv(user.id, query);

    return new Response(result.csvContent, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${result.filename}"`,
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    return handleApiError(error, {
      operation: "GET /api/v1/analytics/export",
    });
  }
}
