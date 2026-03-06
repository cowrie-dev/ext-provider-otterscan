import type { OtsTransaction, OtsReceipt } from './types.js';

function hexToNumber(value: any): number | null {
  if (value == null) return null;
  return Number(value);
}

function hexToBigInt(value: any): bigint | null {
  if (value == null) return null;
  return BigInt(value);
}

export function formatTransaction(raw: any): OtsTransaction {
  return {
    hash: raw.hash,
    blockNumber: hexToNumber(raw.blockNumber),
    blockHash: raw.blockHash ?? null,
    from: raw.from,
    to: raw.to ?? null,
    value: BigInt(raw.value),
    data: raw.input ?? raw.data ?? '0x',
    gasLimit: BigInt(raw.gas ?? raw.gasLimit),
    gasPrice: hexToBigInt(raw.gasPrice),
    maxFeePerGas: hexToBigInt(raw.maxFeePerGas),
    maxPriorityFeePerGas: hexToBigInt(raw.maxPriorityFeePerGas),
    nonce: Number(raw.nonce),
    index: hexToNumber(raw.transactionIndex ?? raw.index),
    type: Number(raw.type ?? 0),
    chainId: hexToBigInt(raw.chainId),
  };
}

export function formatReceipt(raw: any): OtsReceipt {
  return {
    hash: raw.transactionHash ?? raw.hash,
    blockNumber: Number(raw.blockNumber),
    blockHash: raw.blockHash,
    from: raw.from ?? null,
    to: raw.to ?? null,
    contractAddress: raw.contractAddress ?? null,
    index: Number(raw.transactionIndex ?? raw.index),
    status: hexToNumber(raw.status),
    gasUsed: BigInt(raw.gasUsed),
    cumulativeGasUsed: BigInt(raw.cumulativeGasUsed),
    effectiveGasPrice: hexToBigInt(raw.effectiveGasPrice ?? raw.gasPrice),
    type: Number(raw.type ?? 0),
    timestamp: raw.timestamp,
  };
}
