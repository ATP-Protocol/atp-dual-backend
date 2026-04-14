# Changelog

All notable changes to `@atp-protocol/dual-backend` will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2026-01-15

### Added

- Initial release of `@atp-protocol/dual-backend`
- `DUALEvidenceBackend` class implementing `EvidenceBackend` interface
- `DUALBackendConfig` interface for configuration
- Support for mainnet and testnet DUAL networks
- Full implementation of evidence storage, retrieval, and verification
- Two-phase store operation: mint token, then update with evidence data
- Automatic API key redaction in error messages
- Comprehensive TypeScript types and JSDoc documentation
- Unit tests with mocked fetch
- Integration examples with SingleBackend and MultiBackend strategies

[0.1.0]: https://github.com/your-org/atp-protocol/releases/tag/@atp-protocol/dual-backend@0.1.0
