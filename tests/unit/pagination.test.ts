import { describe, expect, it } from "vitest";
import {
  buildPaginationMeta,
  DEFAULT_LIMIT,
  DEFAULT_PAGE,
  MAX_LIMIT,
  parsePaginationParams,
} from "@/lib/pagination";

describe("Pagination Utilities", () => {
  it("uses defaults when inputs are missing or invalid", () => {
    expect(parsePaginationParams()).toEqual({
      page: DEFAULT_PAGE,
      limit: DEFAULT_LIMIT,
      skip: 0,
    });
    expect(parsePaginationParams("-1", "0")).toEqual({
      page: DEFAULT_PAGE,
      limit: DEFAULT_LIMIT,
      skip: 0,
    });
  });

  it("clamps limit to MAX_LIMIT and computes skip", () => {
    expect(parsePaginationParams("3", "500")).toEqual({
      page: 3,
      limit: MAX_LIMIT,
      skip: 200,
    });
  });

  it("builds pagination meta correctly", () => {
    expect(buildPaginationMeta(1, 20, 0)).toEqual({
      page: 1,
      limit: 20,
      total: 0,
      totalPages: 0,
    });
    expect(buildPaginationMeta(2, 20, 45)).toEqual({
      page: 2,
      limit: 20,
      total: 45,
      totalPages: 3,
    });
  });
});
