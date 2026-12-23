import type { RequestArguments } from '@metamask/providers';
import { rpcErrors } from '@metamask/rpc-errors';
import { getJsonSizeUnsafe } from '@metamask/snaps-utils';
import type { Json } from '@metamask/type-utils';
import { assert, isObject } from '@metamask/type-utils';
import { getSafeJson } from '@metamask/utils';

import { log } from '../logging';

// 64 MB - we chose this number because it is the size limit for postMessage
// between the extension and the dapp enforced by Chrome.
const MAX_RESPONSE_JSON_SIZE = 64_000_000;

/**
 * Make proxy for Promise and handle the teardown process properly.
 * If the teardown is called in the meanwhile, Promise result will not be
 * exposed to the snap anymore and warning will be logged to the console.
 *
 * @param originalPromise - Original promise.
 * @param teardownRef - Reference containing teardown count.
 * @param teardownRef.lastTeardown - Number of the last teardown.
 * @returns New proxy promise.
 */
export async function withTeardown<Type>(
  originalPromise: Promise<Type>,
  teardownRef: { lastTeardown: number },
): Promise<Type> {
  const myTeardown = teardownRef.lastTeardown;
  return new Promise<Type>((resolve, reject) => {
    originalPromise
      .then((value) => {
        if (teardownRef.lastTeardown === myTeardown) {
          resolve(value);
        } else {
          log(
            'Late promise received after Snap finished execution. Promise will be dropped.',
          );
        }
      })
      .catch((reason) => {
        if (teardownRef.lastTeardown === myTeardown) {
          reject(reason);
        } else {
          log(
            'Late promise received after Snap finished execution. Promise will be dropped.',
          );
        }
      });
  });
}

// We're blocking these RPC methods for v1, will revisit later.
export const BLOCKED_RPC_METHODS = Object.freeze([
  'wallet_requestPermissions',
  'wallet_revokePermissions',
  // We disallow all of these confirmations for now, since the screens are not ready for Snaps.
  'eth_sendTransaction',
  'eth_decrypt',
  'eth_getEncryptionPublicKey',
  'metamask_sendDomainMetadata',
  'wallet_addEthereumChain',
  'wallet_watchAsset',
  'wallet_registerOnboarding',
  'wallet_scanQRCode',
]);

export const MULTICHAIN_API_METHODS = Object.freeze([
  'wallet_createSession',
  'wallet_invokeMethod',
  'wallet_getSession',
  'wallet_revokeSession',
]);

// Subset of BLOCKED_RPC_METHODS
export const BLOCKED_MULTICHAIN_RPC_METHODS = Object.freeze([
  'wallet_requestPermissions',
  'wallet_revokePermissions',
  'eth_decrypt',
  'eth_getEncryptionPublicKey',
  'metamask_sendDomainMetadata',
  'wallet_addEthereumChain',
  'wallet_watchAsset',
  'wallet_registerOnboarding',
  'wallet_scanQRCode',
]);

/**
 * Check whether a validated request should be routed to the multichain API.
 *
 * @param args - The request arguments.
 * @returns True if the request is a multichain request, otherwise false.
 */
export function isMultichainRequest(args: RequestArguments) {
  return MULTICHAIN_API_METHODS.includes(args.method);
}

/**
 * Asserts the validity of request arguments for a multichain outbound request using the `snap.request` API.
 *
 * @param args - The arguments to validate.
 */
export function assertMultichainOutboundRequest(args: RequestArguments) {
  if (args.method !== 'wallet_invokeMethod') {
    return;
  }

  // For `wallet_invokeMethod`, we need to inspect the parameters to determine
  // if the Snap is requesting a blocked RPC method.
  assert(
    isObject(args.params) &&
      isObject(args.params.request) &&
      typeof args.params.request.method === 'string',
    rpcErrors.invalidParams(),
  );

  const innerMethod = args.params.request.method;

  assert(
    !String.prototype.startsWith.call(innerMethod, 'snap_'),
    rpcErrors.methodNotFound({
      data: {
        method: innerMethod,
      },
    }),
  );
  assert(
    !BLOCKED_MULTICHAIN_RPC_METHODS.includes(innerMethod),
    rpcErrors.methodNotFound({
      data: {
        method: innerMethod,
      },
    }),
  );
}

/**
 * Asserts the validity of request arguments for a snap outbound request using the `snap.request` API.
 *
 * @param args - The arguments to validate.
 */
export function assertSnapOutboundRequest(args: RequestArguments) {
  // Disallow any non `wallet_` or `snap_` methods for separation of concerns.
  assert(
    String.prototype.startsWith.call(args.method, 'wallet_') ||
      String.prototype.startsWith.call(args.method, 'snap_'),
    'The global Snap API only allows RPC methods starting with `wallet_*` and `snap_*`.',
    rpcErrors.methodNotSupported,
  );
  assert(
    !BLOCKED_RPC_METHODS.includes(args.method),
    rpcErrors.methodNotFound({
      data: {
        method: args.method,
      },
    }),
  );
}

/**
 * Asserts the validity of request arguments for an ethereum outbound request using the `ethereum.request` API.
 *
 * @param args - The arguments to validate.
 */
export function assertEthereumOutboundRequest(args: RequestArguments) {
  // Disallow snaps methods for separation of concerns.
  assert(
    !String.prototype.startsWith.call(args.method, 'snap_'),
    rpcErrors.methodNotFound({
      data: {
        method: args.method,
      },
    }),
  );
  assert(
    !BLOCKED_RPC_METHODS.includes(args.method),
    rpcErrors.methodNotFound({
      data: {
        method: args.method,
      },
    }),
  );
}

/**
 * Gets a sanitized value to be used for passing to the underlying MetaMask provider.
 *
 * @param value - An unsanitized value from a snap.
 * @returns A sanitized value ready to be passed to a MetaMask provider.
 */
export function sanitizeRequestArguments(value: unknown): RequestArguments {
  // Before passing to getSafeJson we run the value through JSON serialization.
  // This lets request arguments contain undefined which is normally disallowed.
  const json = JSON.parse(JSON.stringify(value));
  return getSafeJson(json) as RequestArguments;
}

/**
 * Check if the input is a valid response.
 *
 * @param response - The response.
 * @returns True if the response is valid, otherwise false.
 */
export function isValidResponse(response: Record<string, Json>) {
  if (!isObject(response)) {
    return false;
  }

  // We know that the response is valid JSON already and we don't
  // need the size to be exact.
  const size = getJsonSizeUnsafe(response);
  return size < MAX_RESPONSE_JSON_SIZE;
}
