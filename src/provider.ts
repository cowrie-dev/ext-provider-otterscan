import { JsonRpcProvider, Interface, dataSlice } from 'ethers';
import { formatTransaction, formatReceipt } from './format.js';

import type { JsonRpcApiProviderOptions, Networkish, FetchRequest, Fragment } from 'ethers';
import type {
  OtsInternalOp,
  OtsTraceEntry,
  OtsBlockDetails,
  OtsBlockTransactionsPage,
  OtsSearchTransactionsPage,
  OtsContractCreator,
  OtsTransaction,
  OtsReceipt,
} from './types.js';

const OTS_DEFAULT_PAGE_SIZE = 25;

export class OtsProvider extends JsonRpcProvider {
  constructor(
    url?: string | FetchRequest,
    network?: Networkish,
    options?: JsonRpcApiProviderOptions,
  ) {
    super(url, network, options);
  }

  async otsApiLevel(): Promise<number> {
    return await this.send('ots_getApiLevel', []);
  }

  async hasCode(
    address: string,
    blockTag: string | number | 'latest' = 'latest',
  ): Promise<boolean> {
    const blockNumber = blockTag === 'latest' ? 'latest' : Number(blockTag);
    return await this.send('ots_hasCode', [address, blockNumber]);
  }

  async getInternalOperations(txHash: string): Promise<OtsInternalOp[]> {
    return await this.send('ots_getInternalOperations', [txHash]);
  }

  async getTransactionErrorData(txHash: string): Promise<string> {
    return await this.send('ots_getTransactionError', [txHash]);
  }

  async getTransactionRevertReason(
    txHash: string,
    customAbi?: Fragment[],
  ): Promise<string | null> {
    const data: string = await this.getTransactionErrorData(txHash);
    if (data === '0x') return null;

    const ERROR_SIG = '0x08c379a0';
    if (data.startsWith(ERROR_SIG)) {
      try {
        const iface = new Interface(['error Error(string)']);
        const decoded = iface.decodeErrorResult('Error', data);
        return String(decoded[0]);
      } catch {
        // Fall through
      }
    }

    if (customAbi) {
      try {
        const iface = new Interface(customAbi);
        const parsed = iface.parseError(data);
        if (parsed) {
          return `${parsed.name}(${parsed.args
            .map((a: any) => {
              try {
                return JSON.stringify(a);
              } catch {
                return String(a);
              }
            })
            .join(',')})`;
        }
      } catch {
        // Fall through
      }
    }

    return `revert data selector ${dataSlice(data, 0, 4)}`;
  }

  async traceTransaction(txHash: string): Promise<OtsTraceEntry[]> {
    return await this.send('ots_traceTransaction', [txHash]);
  }

  async getBlockDetails(blockNumber: number): Promise<OtsBlockDetails> {
    return await this.send('ots_getBlockDetails', [blockNumber]);
  }

  async getBlockDetailsByHash(blockHash: string): Promise<OtsBlockDetails> {
    return await this.send('ots_getBlockDetailsByHash', [blockHash]);
  }

  async getBlockTransactions(
    blockNumber: number,
    page: number,
    pageSize: number,
  ): Promise<OtsBlockTransactionsPage> {
    return await this.send('ots_getBlockTransactions', [blockNumber, page, pageSize]);
  }

  async searchTransactionsBefore(
    address: string,
    blockNumber: number,
    pageSize: number,
  ): Promise<OtsSearchTransactionsPage> {
    const result = await this.send('ots_searchTransactionsBefore', [address, blockNumber, pageSize]);
    return {
      ...result,
      txs: result.txs.map((tx: any) => formatTransaction(tx)),
      receipts: result.receipts.map((r: any) => formatReceipt(r)),
    };
  }

  async searchTransactionsAfter(
    address: string,
    blockNumber: number,
    pageSize: number,
  ): Promise<OtsSearchTransactionsPage> {
    const result = await this.send('ots_searchTransactionsAfter', [address, blockNumber, pageSize]);
    return {
      ...result,
      txs: result.txs.map((tx: any) => formatTransaction(tx)),
      receipts: result.receipts.map((r: any) => formatReceipt(r)),
    };
  }

  async getTransactionBySenderAndNonce(
    sender: string,
    nonce: number,
  ): Promise<string | null> {
    return await this.send('ots_getTransactionBySenderAndNonce', [sender, nonce]);
  }

  async getContractCreator(address: string): Promise<OtsContractCreator | null> {
    return await this.send('ots_getContractCreator', [address]);
  }

  async ensureOts(minLevel: number = 0): Promise<void> {
    try {
      const level = await this.otsApiLevel();
      if (level < minLevel) {
        throw new Error(`ots_getApiLevel ${level} < required ${minLevel}`);
      }
    } catch (error: unknown) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      const err = new Error(`Erigon OTS namespace unavailable or too old: ${errorMsg}`);
      (err as any).code = 'OTS_UNAVAILABLE';
      throw err;
    }
  }

  async *iterateAddressHistory(
    address: string,
    startBlock: number,
    endBlock: number,
    pageSize: number = OTS_DEFAULT_PAGE_SIZE,
  ): AsyncGenerator<{ tx: OtsTransaction; receipt: OtsReceipt }, void, unknown> {
    let currentBlock = startBlock;

    while (currentBlock <= endBlock) {
      const page = await this.searchTransactionsAfter(address, currentBlock, pageSize);

      if (!page.txs || page.txs.length === 0) break;

      const sortedIndices = page.txs
        .map((tx, index) => ({ blockNum: tx.blockNumber!, index }))
        .sort((a, b) => a.blockNum - b.blockNum)
        .map((item) => item.index);

      for (const i of sortedIndices) {
        const tx = page.txs[i];
        const blockNum = tx.blockNumber!;

        if (blockNum >= startBlock && blockNum <= endBlock) {
          yield { tx, receipt: page.receipts[i] };
        }

        if (blockNum > endBlock) return;
      }

      if (page.lastPage) break;

      const highestBlockInPage = page.txs[0].blockNumber!;

      if (highestBlockInPage < currentBlock) {
        throw new Error(
          `Iterator error: searchTransactionsAfter(${currentBlock}) returned max block ${highestBlockInPage}. ` +
            `This indicates an API issue or incorrect pagination.`,
        );
      }

      currentBlock = highestBlockInPage;
      if (currentBlock > endBlock) break;
    }
  }
}
