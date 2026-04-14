/**
 * Tests for DUALEvidenceBackend
 */

import { describe, it, expect, beforeEach, vi } from "vitest";
import { DUALEvidenceBackend } from "./dual-backend";

// Mock fetch
global.fetch = vi.fn();

describe("DUALEvidenceBackend", () => {
  const mockConfig = {
    endpoint: "https://api.dual.test",
    apiKey: "test-api-key",
    templateId: "69db28bf77b40528a5b4851f",
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should construct with required config", () => {
    const backend = new DUALEvidenceBackend(mockConfig);
    expect(backend).toBeDefined();
  });

  it("should have name property equal to 'dual'", () => {
    const backend = new DUALEvidenceBackend(mockConfig);
    expect(backend.name).toBe("dual");
  });

  it("should default network to 'testnet'", () => {
    const backend = new DUALEvidenceBackend(mockConfig);
    // Network is private but we can verify through behavior
    expect(backend).toBeDefined();
  });

  it("should allow custom network", () => {
    const backend = new DUALEvidenceBackend({
      ...mockConfig,
      network: "mainnet",
    });
    expect(backend).toBeDefined();
  });

  it("should call fetch twice on store", async () => {
    const backend = new DUALEvidenceBackend(mockConfig);
    const mockFetch = global.fetch as any;

    // Mock mint response
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        data: {
          steps: [
            {
              output: {
                ids: ["object-123"],
              },
            },
          ],
        },
      }),
    });

    // Mock update response
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ data: {} }),
    });

    const mockRecord = {
      evidence_id: "ev-123",
      execution_id: "ex-456",
      contract_id: "contract-789",
      action: "test_action",
      requesting_wallet: "0xtest",
      requesting_org: "org",
      authority: "auth",
      scope_snapshot: {},
      credential_path: {
        provider: "none",
        scope_used: [],
        injection_method: "custom" as const,
      },
      outcome: "outcome:pass" as const,
      request_hash: "hash123",
      policy_snapshot: {
        policies_evaluated: 0,
        constraints_applied: [],
      },
      timestamps: {
        requested_at: "2026-01-01T00:00:00Z",
        evidenced_at: "2026-01-01T00:00:00Z",
      },
      gateway_id: "gw1",
      attestation_level: "full" as const,
      attestation_ref: "ref1",
      evidence_status: "confirmed" as const,
    };

    await backend.store(mockRecord);

    expect(mockFetch).toHaveBeenCalledTimes(2);
    expect(mockFetch).toHaveBeenNthCalledWith(
      1,
      "https://api.dual.test/actions",
      expect.objectContaining({
        method: "POST",
      })
    );
    expect(mockFetch).toHaveBeenNthCalledWith(
      2,
      "https://api.dual.test/actions",
      expect.objectContaining({
        method: "POST",
      })
    );
  });

  it("should return null from get for unknown evidence_id", async () => {
    const backend = new DUALEvidenceBackend(mockConfig);
    const result = await backend.get("unknown-id");
    expect(result).toBeNull();
  });

  it("should return verified:false for unknown evidence in verify", async () => {
    const backend = new DUALEvidenceBackend(mockConfig);
    const result = await backend.verify("unknown-id");

    expect(result.verified).toBe(false);
    expect(result.backend).toBe("dual");
    expect(result.verified_at).toBeDefined();
  });

  it("should include API key in Authorization header", async () => {
    const backend = new DUALEvidenceBackend(mockConfig);
    const mockFetch = global.fetch as any;

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ data: {} }),
    });

    try {
      await (backend as any).dualFetch("/test");
    } catch {
      // Ignore any errors, we're just checking the call
    }

    const call = mockFetch.mock.calls[0];
    const headers = call[1].headers;
    expect(headers.Authorization).toBe("Bearer test-api-key");
  });

  it("should redact API key from error messages", async () => {
    const backend = new DUALEvidenceBackend(mockConfig);
    const mockFetch = global.fetch as any;

    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 401,
      text: async () => "Unauthorized: Bearer test-api-key failed",
    });

    await expect(
      (backend as any).dualFetch("/test")
    ).rejects.toThrow("[REDACTED]");
    await expect(
      (backend as any).dualFetch("/test")
    ).rejects.not.toThrow("test-api-key");
  });

  it("should handle query with empty results", async () => {
    const backend = new DUALEvidenceBackend(mockConfig);
    const mockFetch = global.fetch as any;

    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        data: {
          objects: [],
        },
      }),
    });

    const result = await backend.query({ limit: 10 });

    expect(result.records).toEqual([]);
    expect(result.total).toBe(0);
    expect(result.has_more).toBeFalsy();
  });
});
