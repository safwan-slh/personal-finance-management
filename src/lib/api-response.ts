import { NextResponse } from "next/server";

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiErrorDetail {
  field?: string;
  message: string;
}

export interface ApiSuccessBody<T, M = PaginationMeta | null> {
  success: true;
  data: T;
  meta: M;
}

export interface ApiErrorBody {
  success: false;
  error: {
    code: string;
    message: string;
    details: ApiErrorDetail[];
  };
}

export function apiSuccess<T, M = PaginationMeta | null>(
  data: T,
  meta: M = null as M,
  status = 200
): NextResponse<ApiSuccessBody<T, M>> {
  return NextResponse.json(
    {
      success: true,
      data,
      meta,
    },
    { status }
  );
}

export function apiCreated<T>(data: T): NextResponse<ApiSuccessBody<T, null>> {
  return apiSuccess(data, null, 201);
}

export function apiError(
  code: string,
  message: string,
  status = 400,
  details: ApiErrorDetail[] = []
): NextResponse<ApiErrorBody> {
  return NextResponse.json(
    {
      success: false,
      error: {
        code,
        message,
        details,
      },
    },
    { status }
  );
}
