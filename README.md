# @atp-protocol/dual-backend

DUAL network evidence backend for the Agent Trust Protocol (ATP). Anchors evidence records as immutable tokens on the DUAL blockchain network.

## Overview

This package extracts and isolates the `DUALEvidenceBackend` from the main ATP SDK, allowing you to use DUAL network integration as a standalone dependency.

The DUAL backend:
- **Mints evidence records** as immutable tokens on the DUAL blockchain
- **Stores evidence data** in the custom fields of DUAL objects
- **Verifies authenticity** by querying on-chain token state
- **Works with MultiBackend** to enable multi-backend evidence strategies

## Installation

```bash
npm install @atp-protocol/dual-backend @atp-protocol/sdk
```

Note: `@atp-protocol/sdk` is a peer dependency and must be installed separately.

## Quick Start

### Standalone Usage

```typescript
import { DUALEvidenceBackend } from "@atp-protocol/dual-backend";

const backend = new DUALEvidenceBackend({
  endpoint: "https://api.dual.foundation",
  apiKey: process.env.DUAL_API_KEY!,
  templateId: "69db28bf77b40528a5b4851f", // io.atp.evidence.v1
});

// Store evidence on-chain
await backend.store(evidenceRecord);

// Retrieve stored evidence
const stored = await backend.get(evidenceRecord.evidence_id);

// Verify evidence integrity
const verification = await backend.verify(evidenceRecord.evidence_id);
console.log(verification.verified); // true if on-chain record matches
```

### With MultiBackend Strategy

Combine DUAL with other backends for redundancy:

```typescript
import { MultiBackend } from "@atp-protocol/sdk";
import { DUALEvidenceBackend } from "@atp-protocol/dual-backend";
import { PostgresEvidenceBackend } from "@atp-protocol/postgres-backend";

const backends = new MultiBackend([
  new DUALEvidenceBackend({
    endpoint: "https://api.dual.foundation",
    apiKey: process.env.DUAL_API_KEY!,
    templateId: "69db28bf77b40528a5b4851f",
  }),
  new PostgresEvidenceBackend({
    connectionString: process.env.DATABASE_URL!,
  }),
]);

// Evidence is stored in both DUAL and Postgres
await backends.store(evidenceRecord);
```

## Configuration

### DUALBackendConfig

```typescript
interface DUALBackendConfig {
  /** DUAL API endpoint (e.g., "https://api.dual.foundation") */
  endpoint: string;

  /** API key for DUAL API authentication */
  apiKey: string;

  /** Evidence template ID on the DUAL network */
  templateId: string;

  /** Network: "mainnet" or "testnet" (default: "testnet") */
  network?: "mainnet" | "testnet";
}
```

### Environment Setup

1. **Get a DUAL API key**: Register at [dual.foundation](https://dual.foundation)
2. **Use the ATP evidence template**: `69db28bf77b40528a5b4851f` (io.atp.evidence.v1)
3. **Store credentials securely**:
   ```bash
   export DUAL_API_KEY="your-api-key-here"
   export DUAL_ENDPOINT="https://api.dual.foundation"
   ```

## How It Works

### Storing Evidence

When you call `backend.store(evidenceRecord)`:

1. **Mint Phase**: Creates a new DUAL token from the evidence template
2. **Update Phase**: Populates the token's custom fields with evidence data:
   - `evidence_id`: Unique identifier for this evidence record
   - `execution_id`: Which governance execution this is evidence for
   - `contract_id`: The contract under evaluation
   - `action`: The action being evidenced
   - `wallet_address`: The requesting wallet
   - `authority`: The authorization source
   - `policy_result`: "pass" or "denied"
   - `approval_status`: Approval decision (if applicable)
   - `outcome`: The final outcome
   - `scope_hash`: Hash of the request scope
   - `timestamp`: When the evidence was recorded
   - `gateway_version`: ATP gateway version

### Retrieving Evidence

The `get()` method reconstructs a partial `EvidenceRecord` from on-chain data. Only fields stored in the DUAL token are populated; defaults are used for reconstructed fields.

### Querying Evidence

The `query()` method fetches all evidence tokens from the DUAL network matching the configured template ID and applies local filters.

### Verifying Evidence

The `verify()` method confirms:
1. The evidence was previously stored on this backend
2. The on-chain token's evidence_id matches the query ID
3. Returns an attestation reference (`dual:{objectId}`)

## API Reference

### DUALEvidenceBackend

Implements the `EvidenceBackend` interface from `@atp-protocol/sdk`.

#### Properties

- **`name: "dual"`** - Backend identifier

#### Methods

- **`store(record: EvidenceRecord): Promise<void>`**
  Mints a new token and stores evidence on-chain.

- **`get(evidenceId: string): Promise<EvidenceRecord | null>`**
  Retrieves an evidence record by ID. Returns null if not found.

- **`query(params: EvidenceQuery): Promise<EvidenceQueryResult>`**
  Queries evidence records by various filters.

- **`verify(evidenceId: string): Promise<VerificationResult>`**
  Verifies evidence integrity and returns attestation reference.

## Error Handling

API errors are automatically redacted to hide your API key:

```typescript
try {
  await backend.store(record);
} catch (error) {
  // Error message will contain "[REDACTED]" instead of the actual API key
  console.error(error.message); // "DUAL 401: Unauthorized [REDACTED]"
}
```

## Testing

Run the test suite:

```bash
npm test
```

Tests use mocked fetch and cover:
- Constructor and configuration
- Dual-phase store operation (mint + update)
- Evidence retrieval and verification
- Query operations
- Error handling and API key redaction

## Linking to Main ATP Protocol

For the full ATP protocol documentation, architecture, and other backends (Memory, File, Postgres), see the [main atp-protocol repository](https://github.com/your-org/atp-protocol).

## License

Apache 2.0 — See LICENSE file for details.

## Contributing

Contributions welcome. Please ensure all tests pass and add new tests for new features:

```bash
npm run build
npm test
```
