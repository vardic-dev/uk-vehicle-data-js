# Changelog

All notable changes to this package are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

<!-- Version badges for npm are left out of the README on purpose: add one once the first release is published, because it shows "not found" until then. -->

## [Unreleased]

## [1.0.2] - 2026-11-29

### Changed
- Published on npm as `@vardic/uk-vehicle-data`.

## [1.0.1] - 2026-11-29

### Added

- Unit tests with mocked HTTP for every public method, error mapping and webhook verification, plus an optional live smoke test against the sandbox (set `VARDIC_TEST_KEY`).
- GitHub Actions: CI on Node 18, 20 and 22, and a publish workflow for releases.
- Runnable examples in `examples/`.
- SECURITY.md, CONTRIBUTING.md, issue templates and Dependabot for actions.

### Changed

- README: clearer examples and setup.
- Package metadata: `files`, `bugs`, `homepage`, `repository`, keywords and `engines`.

### Fixed

- verifyWebhook now works on Node 18, which has no global `crypto` (the check falls back to `node:crypto`).

## [1.0.0] - 2026-11-29

- First public release.

[Unreleased]: https://github.com/vardic-dev/uk-vehicle-data-js/compare/v1.0.1...HEAD
[1.0.1]: https://github.com/vardic-dev/uk-vehicle-data-js/compare/v1.0.0...v1.0.1
[1.0.0]: https://github.com/vardic-dev/uk-vehicle-data-js/releases/tag/v1.0.0
