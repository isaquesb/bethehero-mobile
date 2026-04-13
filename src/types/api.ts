/**
 * Contract types for GET /incidents, derived from
 * bethehero-api/tests/contract/fixtures/incidents.json (Phase 1).
 *
 * CRITICAL:
 * - Incident.value is a STRING (decimal returned by PostgreSQL as JS string).
 *   Do NOT parseFloat; use Number() inside Intl.NumberFormat only.
 *   Example: Number(row.value) — format via Number(row.value)
 * - Incident.id is an integer; Ong.id is an 8-char hex string.
 * - updated_at and ong_id are forbidden on Incident;
 *   updated_at is forbidden on nested Ong.
 * - The x-total-count response header is a numeric STRING —
 *   cast with Number() at the call site: Number(response.headers['x-total-count'])
 */

/** Ong nested inside each Incident in GET /incidents */
export interface Ong {
  id: string;          // __HEX8__ — 8-char hex string
  name: string;
  cellphone: string;
  email: string;
  city: string;
  uf: string;          // exactly 2 chars
  created_at: string;  // __ISO8601__
  // NOTE: updated_at is FORBIDDEN on nested Ong (per fixture forbidden_keys_on_nested_ong)
}

export interface Incident {
  id: number;          // __INTEGER__ — auto-increment integer
  title: string;
  description: string;
  value: string;       // __DECIMAL_STRING__ — CRITICAL: string, NOT number. Format via Number(row.value)
  created_at: string;  // __ISO8601__
  ong: Ong;
  // NOTE: updated_at and ong_id are FORBIDDEN on Incident (per fixture forbidden_keys_on_row)
}
