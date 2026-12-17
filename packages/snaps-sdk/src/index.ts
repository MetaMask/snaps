/**
 * The main entry point for the Snaps SDK, which can be accessed by importing
 * from `@metamask/snaps-sdk`.
 *
 * @module Main
 * @primaryExport
 * @showGroups
 */

// Only internals that are used by other Snaps packages should be exported here.
export type { EnumToUnion } from './internals';
export type { UriOptions } from './internals';
export {
  getErrorData,
  getErrorMessage,
  getErrorStack,
  SNAP_ERROR_CODE,
  SNAP_ERROR_MESSAGE,
  literal,
  union,
  enumValue,
  typedUnion,
  selectiveUnion,
  nonEmptyRecord,
  ISO8601DateStruct,
  uri,
} from './internals';

// Re-exported from `@metamask/utils` for convenience.
export type {
  JsonRpcError,
  JsonRpcRequest,
  JsonRpcParams,
} from '@metamask/utils';
export type { Json } from '@metamask/type-utils';
export { assert } from '@metamask/type-utils';

export * from './errors';
export * from './error-wrappers';
export * from './images';
export * from './messenger';
export * from './types';
export * from './ui';
