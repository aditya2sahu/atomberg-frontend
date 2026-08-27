import { useFetch } from "../../hooks";
import type { FloorStatus } from "./types";

/**
 * The wall board polls; it can never wait for someone to hit refresh because
 * nobody is standing at it. Five seconds is well inside what a floor supervisor
 * would notice, and a plain interval is far less to deploy and debug than a
 * websocket for a single screen.
 */
export const FLOOR_POLL_MS = 5000;

export const useFloorStatus = () =>
  useFetch<FloorStatus>("/api/floor/status/", { pollMs: FLOOR_POLL_MS });
