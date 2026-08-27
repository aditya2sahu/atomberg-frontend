import { useFetch } from "../../hooks";
import type { AnalyticsSummary, DateRange } from "./types";


export const useAnalyticsSummary = (range: DateRange) =>
  useFetch<AnalyticsSummary>("/api/analytics/summary/", { params: range });
