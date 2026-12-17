import type {
  JsonRpcEngineEndCallback,
  MethodHandler,
} from '@metamask/json-rpc-engine';
import type { Messenger } from '@metamask/messenger';
import type { PermissionControllerHasPermissionAction } from '@metamask/permission-controller';
import { providerErrors, rpcErrors } from '@metamask/rpc-errors';
import {
  selectiveUnion,
  type GetStateParams,
  type GetStateResult,
} from '@metamask/snaps-sdk';
import { type InferMatching } from '@metamask/snaps-utils';
import {
  boolean,
  create,
  object,
  optional,
  StructError,
} from '@metamask/superstruct';
import type { Json } from '@metamask/type-utils';
import { hasProperty, isObject } from '@metamask/type-utils';
import type { PendingJsonRpcResponse } from '@metamask/utils';

import { manageStateBuilder } from '../restricted/manageState';
import type {
  JsonRpcRequestWithOrigin,
  SnapControllerGetSnapStateAction,
} from '../types';
import type { MethodHooksObject } from '../utils';
import { FORBIDDEN_KEYS, StateKeysStruct, StateKeyStruct } from '../utils';

const hookNames: MethodHooksObject<GetStateMethodHooks> = {
  getUnlockPromise: true,
};

export type GetStateMethodHooks = {
  /**
   * Wait for the extension to be unlocked.
   *
   * @returns A promise that resolves once the extension is unlocked.
   */
  getUnlockPromise: (shouldShowUnlockRequest: boolean) => Promise<void>;
};

export type GetStateMethodActions =
  | PermissionControllerHasPermissionAction
  | SnapControllerGetSnapStateAction;

/**
 * Get the state of the Snap, or a specific value within the state. By default,
 * the data is automatically encrypted using a Snap-specific key and
 * automatically decrypted when retrieved. You can set `encrypted` to `false` to
 * use unencrypted storage (available when the client is locked).
 *
 * @example
 * ```json name="Manifest"
 * {
 *   "initialPermissions": {
 *     "snap_manageState": {}
 *   }
 * }
 * ```
 * ```ts name="Usage"
 * const state = await snap.request({
 *   method: 'snap_getState',
 *   params: {
 *     key: 'some.nested.value', // Optional, defaults to entire state
 *     encrypted: true, // Optional, defaults to `true`
 *   },
 * });
 * ```
 */
export const getStateHandler = {
  implementation: getStateImplementation,
  hookNames,
  actionNames: [
    'PermissionController:hasPermission',
    'SnapController:getSnapState',
  ],
} satisfies MethodHandler<
  GetStateMethodHooks,
  GetStateMethodActions,
  GetStateParameters,
  GetStateResult,
  { origin: string }
>;

const GetStateParametersStruct = object({
  key: optional(
    selectiveUnion((value) => {
      if (Array.isArray(value)) {
        return StateKeysStruct;
      }
      return StateKeyStruct;
    }),
  ),
  encrypted: optional(boolean()),
});

export type GetStateParameters = InferMatching<
  typeof GetStateParametersStruct,
  GetStateParams
>;

/**
 * The `snap_getState` method implementation.
 *
 * @param request - The JSON-RPC request object.
 * @param response - The JSON-RPC response object.
 * @param _next - The `json-rpc-engine` "next" callback. Not used by this
 * function.
 * @param end - The `json-rpc-engine` "end" callback.
 * @param hooks - The RPC method hooks.
 * @param hooks.getUnlockPromise - Wait for the extension to be unlocked.
 * @param messenger - The messenger used to call controller actions.
 * @returns Nothing.
 */
async function getStateImplementation(
  request: JsonRpcRequestWithOrigin<GetStateParameters>,
  // `GetStateResult` is an alias for `Json` (which is the default type argument
  // for `PendingJsonRpcResponse`), but that may not be the case in the future.
  // We use `GetStateResult` here to make it clear that this is the expected
  // type of the result.
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-type-arguments
  response: PendingJsonRpcResponse<GetStateResult>,
  _next: unknown,
  end: JsonRpcEngineEndCallback,
  { getUnlockPromise }: GetStateMethodHooks,
  messenger: Messenger<string, GetStateMethodActions>,
): Promise<void> {
  const { params, origin } = request;

  if (
    !messenger.call(
      'PermissionController:hasPermission',
      origin,
      manageStateBuilder.targetName,
    )
  ) {
    return end(providerErrors.unauthorized());
  }

  try {
    const validatedParams = getValidatedParams(params);
    const { key, encrypted = true } = validatedParams;

    if (encrypted) {
      await getUnlockPromise(true);
    }

    const state = await messenger.call(
      'SnapController:getSnapState',
      origin,
      encrypted,
    );
    response.result = get(state, key);
  } catch (error) {
    return end(error);
  }

  return end();
}

/**
 * Validate the parameters of the `snap_getState` method.
 *
 * @param params - The parameters to validate.
 * @returns The validated parameters.
 */
function getValidatedParams(params?: unknown) {
  try {
    return create(params, GetStateParametersStruct);
  } catch (error) {
    if (error instanceof StructError) {
      throw rpcErrors.invalidParams({
        message: `Invalid params: ${error.message}.`,
      });
    }

    /* istanbul ignore next */
    throw rpcErrors.internal();
  }
}

/**
 * Get the value of a key in an object. The key may contain Lodash-style path
 * syntax, e.g., `a.b.c` (with the exception of array syntax). If the key does
 * not exist, `null` is returned. If an array of keys is provided, the result
 * is an object mapping each key to its value.
 *
 * This is a simplified version of Lodash's `get` function, but Lodash doesn't
 * seem to be maintained anymore, so we're using our own implementation.
 *
 * @param value - The object to get the key from.
 * @param key - The key or keys to get.
 * @returns The value of the key in the object, or `null` if the key does not
 * exist. If an array of keys is provided, returns a `Record` mapping each key
 * to its value.
 */
export function get(
  value: Record<string, Json> | null,
  key?: string | string[] | undefined,
): Json {
  if (key === undefined) {
    return value;
  }

  if (Array.isArray(key)) {
    const result: Record<string, Json> = {};

    // Intentionally using a classic for loop here for performance reasons.
    // eslint-disable-next-line @typescript-eslint/prefer-for-of
    for (let i = 0; i < key.length; i++) {
      const currentKey = key[i];
      result[currentKey] = get(value, currentKey);
    }

    return result;
  }

  const keys = key.split('.');
  let result: Json = value;

  // Intentionally using a classic for loop here for performance reasons.
  // eslint-disable-next-line @typescript-eslint/prefer-for-of
  for (let i = 0; i < keys.length; i++) {
    const currentKey = keys[i];
    if (FORBIDDEN_KEYS.includes(currentKey)) {
      throw rpcErrors.invalidParams(
        'Invalid params: Key contains forbidden characters.',
      );
    }

    if (isObject(result)) {
      if (!hasProperty(result, currentKey)) {
        return null;
      }

      result = result[currentKey];
      continue;
    }

    return null;
  }

  return result;
}
