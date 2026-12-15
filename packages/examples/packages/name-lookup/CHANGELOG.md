# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Uncategorized

- Release 175.0.0 ([#4208](https://github.com/MetaMask/snaps/pull/4208))
- release: `173.0.0` ([#4203](https://github.com/MetaMask/snaps/pull/4203))
- release: `171.0.0` ([#4186](https://github.com/MetaMask/snaps/pull/4186))
- chore: Bump @metamask/auto-changelog from 6.2.1 to 7.0.1 ([#4170](https://github.com/MetaMask/snaps/pull/4170))
- chore: Bump TypeScript to 5.8 ([#4141](https://github.com/MetaMask/snaps/pull/4141))
- release: `167.0.0` ([#4129](https://github.com/MetaMask/snaps/pull/4129))
- chore: Bump @metamask/auto-changelog from 6.2.0 to 6.2.1 ([#4103](https://github.com/MetaMask/snaps/pull/4103))
- release: `166.0.0` ([#4105](https://github.com/MetaMask/snaps/pull/4105))
- chore: Bump @metamask/auto-changelog from 6.1.1 to 6.2.0 ([#4102](https://github.com/MetaMask/snaps/pull/4102))
- release: `165.0.0` ([#4094](https://github.com/MetaMask/snaps/pull/4094))
- release: `161.0.0` ([#4065](https://github.com/MetaMask/snaps/pull/4065))
- chore: Bump @metamask/auto-changelog from 6.1.0 to 6.1.1 ([#4011](https://github.com/MetaMask/snaps/pull/4011))
- release: `157.0.0` ([#3999](https://github.com/MetaMask/snaps/pull/3999))
- chore: Bump @metamask/auto-changelog from 5.3.2 to 6.1.0 ([#3960](https://github.com/MetaMask/snaps/pull/3960))

## [3.1.2]

### Fixed

- Allow Snap to resolve names on multiple chains ([#3953](https://github.com/MetaMask/snaps/pull/3953))

## [3.1.1]

### Fixed

- Bump MetaMask dependencies

## [3.1.0]

### Changed

- Update `onNameLookup` response to include `domainName` ([#2484](https://github.com/MetaMask/snaps/pull/2484))

## [3.0.2]

### Changed

- Re-release after multiple changes in the monorepo ([#2295](https://github.com/MetaMask/snaps/pull/2295))

## [3.0.1]

### Changed

- Remove snap icon ([#2189](https://github.com/MetaMask/snaps/pull/2189))

## [3.0.0]

### Changed

- **BREAKING:** Update snap to match new API ([#2113](https://github.com/MetaMask/snaps/pull/2113))
  - This includes updating the permission format in the manifest as well as adjusting the return values.

## [2.1.0]

### Changed

- Use `@metamask/snaps-sdk` package ([#1946](https://github.com/MetaMask/snaps/pull/1946))
  - This package replaces the `@metamask/snaps-types` and
  - `@metamask/snaps-ui` packages, and is much more lightweight.

## [2.0.1]

### Changed

- Update multiple MetaMask dependencies ([#1841](https://github.com/MetaMask/snaps/pull/1841))

## [2.0.0]

### Changed

- **BREAKING:** Bump minimum Node.js version to `^18.16.0` ([#1741](https://github.com/MetaMask/snaps/pull/1741))

## [1.0.0]

### Added

- Add name lookup example snap ([#1768](https://github.com/MetaMask/snaps/pull/1768), [#1754](https://github.com/MetaMask/snaps/pull/1754))

[Unreleased]: https://github.com/MetaMask/snaps/compare/@metamask/name-lookup-example-snap@3.1.2...HEAD
[3.1.2]: https://github.com/MetaMask/snaps/compare/@metamask/name-lookup-example-snap@3.1.1...@metamask/name-lookup-example-snap@3.1.2
[3.1.1]: https://github.com/MetaMask/snaps/compare/@metamask/name-lookup-example-snap@3.1.0...@metamask/name-lookup-example-snap@3.1.1
[3.1.0]: https://github.com/MetaMask/snaps/compare/@metamask/name-lookup-example-snap@3.0.2...@metamask/name-lookup-example-snap@3.1.0
[3.0.2]: https://github.com/MetaMask/snaps/compare/@metamask/name-lookup-example-snap@3.0.1...@metamask/name-lookup-example-snap@3.0.2
[3.0.1]: https://github.com/MetaMask/snaps/compare/@metamask/name-lookup-example-snap@3.0.0...@metamask/name-lookup-example-snap@3.0.1
[3.0.0]: https://github.com/MetaMask/snaps/compare/@metamask/name-lookup-example-snap@2.1.0...@metamask/name-lookup-example-snap@3.0.0
[2.1.0]: https://github.com/MetaMask/snaps/compare/@metamask/name-lookup-example-snap@2.0.1...@metamask/name-lookup-example-snap@2.1.0
[2.0.1]: https://github.com/MetaMask/snaps/compare/@metamask/name-lookup-example-snap@2.0.0...@metamask/name-lookup-example-snap@2.0.1
[2.0.0]: https://github.com/MetaMask/snaps/compare/@metamask/name-lookup-example-snap@1.0.0...@metamask/name-lookup-example-snap@2.0.0
[1.0.0]: https://github.com/MetaMask/snaps/releases/tag/@metamask/name-lookup-example-snap@1.0.0
