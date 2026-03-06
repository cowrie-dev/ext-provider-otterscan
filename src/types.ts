/**
 * Transaction data returned by OTS search methods.
 * Values are normalized to native JS types (no hex strings).
 */
export interface OtsTransaction {
  hash: string;
  blockNumber: number | null;
  blockHash: string | null;
  from: string;
  to: string | null;
  value: bigint;
  data: string;
  gasLimit: bigint;
  gasPrice: bigint | null;
  maxFeePerGas: bigint | null;
  maxPriorityFeePerGas: bigint | null;
  nonce: number;
  index: number | null;
  type: number;
  chainId: bigint | null;
}

/**
 * Receipt data returned by OTS search methods.
 * Values are normalized to native JS types.
 */
export interface OtsReceipt {
  hash: string;
  blockNumber: number;
  blockHash: string;
  from: string | null;
  to: string | null;
  contractAddress: string | null;
  index: number;
  status: number | null;
  gasUsed: bigint;
  cumulativeGasUsed: bigint;
  effectiveGasPrice: bigint | null;
  type: number;
  timestamp: number;
}

/** Internal operation types returned by ots_getInternalOperations */
export interface OtsInternalOp {
  /** 0=transfer, 1=selfdestruct, 2=create, 3=create2 */
  type: 0 | 1 | 2 | 3;
  from: string;
  to: string | null;
  value: string;
}

/** Trace entry from ots_traceTransaction */
export interface OtsTraceEntry {
  type: string;
  depth: number;
  from: string;
  to: string;
  value: string | null;
  input?: string;
}

/** Block data for Otterscan (logsBloom removed for efficiency) */
export interface OtsBlockParams {
  hash: string | null;
  number: number;
  timestamp: number;
  parentHash: string;
  nonce: string | null;
  difficulty: bigint;
  gasLimit: bigint;
  gasUsed: bigint;
  miner: string | null;
  extraData: string;
  baseFeePerGas: bigint | null;
  logsBloom: null;
}

/** Block details with issuance and fee information */
export interface OtsBlockDetails {
  block: OtsBlockParams;
  issuance?: {
    blockReward: string;
    uncleReward: string;
    issuance: string;
  };
  totalFees?: string;
}

/** Receipt for block transactions (logs/logsBloom removed for efficiency) */
export interface OtsBlockTransactionReceipt {
  status: number | null;
  gasUsed: bigint;
  logs: null;
  logsBloom: null;
}

/** Paginated block transactions with receipts */
export interface OtsBlockTransactionsPage {
  transactions: Array<OtsTransaction>;
  receipts: Array<OtsBlockTransactionReceipt>;
}

/** Paginated search results for address transaction history */
export interface OtsSearchTransactionsPage {
  txs: OtsTransaction[];
  receipts: OtsReceipt[];
  firstPage: boolean;
  lastPage: boolean;
}

/** Contract creator information */
export interface OtsContractCreator {
  hash: string;
  creator: string;
}
