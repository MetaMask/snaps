import type { Hex } from '@metamask/byte-utils';

export type BaseParams = {
  chainId?: Hex;
};

export type PersonalSignParams = BaseParams & {
  message: string;
};

export type SignTypedDataParams = {
  message: string;
};
