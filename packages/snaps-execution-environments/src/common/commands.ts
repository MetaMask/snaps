import { rpcErrors } from '@metamask/rpc-errors';
import type { OriginMetadata } from '@metamask/snaps-sdk';
import { HandlerType } from '@metamask/snaps-utils';
import type { Struct } from '@metamask/superstruct';
import { validate } from '@metamask/superstruct';
import type { Json } from '@metamask/type-utils';
import { assertExhaustive } from '@metamask/type-utils';

import type { InvokeSnapArgs } from './BaseSnapExecutor';
import type {
  JsonRpcRequestWithoutId,
  PossibleLookupRequestArgs,
} from './validation';
import {
  assertIsOnTransactionRequestArguments,
  assertIsOnSignatureRequestArguments,
  assertIsOnNameLookupRequestArguments,
  assertIsOnUserInputRequestArguments,
  assertIsOnAssetsLookupRequestArguments,
  assertIsOnAssetsConversionRequestArguments,
  assertIsOnProtocolRequestArguments,
  assertIsOnAssetHistoricalPriceRequestArguments,
  assertIsOnWebSocketEventArguments,
  assertIsOnAssetsMarketDataRequestArguments,
} from './validation';
/**
 * Assert that the params match the provided struct.
 *
 * @param method - The RPC method being validated.
 * @param params - The RPC parameters being validated.
 * @param struct - The struct to validate the parameters against.
 */
export function assertCommandParams<Type extends Json | undefined, Schema>(
  method: string,
  params: Json | undefined,
  struct: Struct<Type, Schema>,
): asserts params is Type {
  const [error] = validate(params, struct);
  if (error) {
    throw rpcErrors.invalidParams({
      message: `Invalid parameters for method "${method}": ${error.message}.`,
      data: {
        method,
        params,
      },
    });
  }
}

/**
 * Formats the arguments for the given handler.
 *
 * @param origin - The origin of the request.
 * @param handler - The handler to pass the request to.
 * @param request - The request object.
 * @param originMetadata - The optional metadata for the origin of the request.
 * @returns The formatted arguments.
 */
export function getHandlerArguments(
  origin: string,
  handler: HandlerType,
  request: JsonRpcRequestWithoutId,
  originMetadata: OriginMetadata | undefined | null = null,
): InvokeSnapArgs {
  // `request` is already validated by the time this function is called.

  switch (handler) {
    case HandlerType.OnTransaction: {
      assertIsOnTransactionRequestArguments(request.params);

      const { transaction, chainId, transactionOrigin } = request.params;
      return {
        transaction,
        chainId,
        transactionOrigin,
      };
    }
    case HandlerType.OnSignature: {
      assertIsOnSignatureRequestArguments(request.params);

      const { signature, signatureOrigin } = request.params;
      return { signature, signatureOrigin };
    }

    case HandlerType.OnAssetHistoricalPrice: {
      assertIsOnAssetHistoricalPriceRequestArguments(request.params);
      const { from, to } = request.params;
      return { from, to };
    }

    case HandlerType.OnAssetsLookup: {
      assertIsOnAssetsLookupRequestArguments(request.params);
      const { assets } = request.params;
      return { assets };
    }
    case HandlerType.OnAssetsConversion: {
      assertIsOnAssetsConversionRequestArguments(request.params);
      const { conversions } = request.params;
      return { conversions };
    }

    case HandlerType.OnAssetsMarketData: {
      assertIsOnAssetsMarketDataRequestArguments(request.params);
      const { assets } = request.params;
      return { assets };
    }

    case HandlerType.OnNameLookup: {
      assertIsOnNameLookupRequestArguments(request.params);

      // TS complains that domain/address are not part of the type
      // casting here as we've already validated the request args in the above step.
      const { chainId, domain, address } =
        request.params as unknown as PossibleLookupRequestArgs;

      return domain
        ? {
            chainId,
            domain,
          }
        : {
            chainId,
            address,
          };
    }

    case HandlerType.OnProtocolRequest: {
      assertIsOnProtocolRequestArguments(request.params);

      const { request: nestedRequest, scope } = request.params;
      return { origin, originMetadata, request: nestedRequest, scope };
    }

    case HandlerType.OnWebSocketEvent: {
      assertIsOnWebSocketEventArguments(request.params);
      const { event } = request.params;
      return { event };
    }

    case HandlerType.OnRpcRequest:
    case HandlerType.OnKeyringRequest:
      return { origin, originMetadata, request };

    case HandlerType.OnClientRequest:
    case HandlerType.OnCronjob:
      return { request };

    case HandlerType.OnInstall:
    case HandlerType.OnUpdate:
    case HandlerType.OnStart:
    case HandlerType.OnActive:
    case HandlerType.OnInactive:
      return { origin, originMetadata };

    case HandlerType.OnHomePage:
    case HandlerType.OnSettingsPage:
      return {};
    case HandlerType.OnUserInput: {
      assertIsOnUserInputRequestArguments(request.params);

      const { id, event, context } = request.params;
      return { id, event, context };
    }

    default:
      return assertExhaustive(handler);
  }
}
