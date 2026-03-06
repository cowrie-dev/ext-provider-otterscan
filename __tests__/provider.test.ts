import { FetchRequest, JsonRpcProvider } from 'ethers';
import { OtsProvider } from '../src/provider.js';
import type {
  OtsInternalOp,
  OtsBlockDetails,
  OtsBlockTransactionsPage,
  OtsSearchTransactionsPage,
  OtsTraceEntry,
  OtsContractCreator,
} from '../src/types.js';

function createMockOtsProvider(): OtsProvider {
  const req = new FetchRequest('http://localhost:8545/');

  req.getUrlFunc = async (_req, _signal) => {
    const bodyStr =
      typeof _req.body === 'string'
        ? _req.body
        : new TextDecoder().decode(_req.body || new Uint8Array());
    const request = JSON.parse(bodyStr || '{}');

    let result: any;

    switch (request.method) {
      case 'ots_getApiLevel':
        result = 8;
        break;
      case 'ots_hasCode':
        result =
          request.params[0] !==
          '0x0000000000000000000000000000000000000000';
        break;
      case 'ots_getInternalOperations':
        result = [
          {
            type: 0,
            from: '0x1234567890123456789012345678901234567890',
            to: '0x0987654321098765432109876543210987654321',
            value: '0x1000000000000000000',
          },
        ];
        break;
      case 'ots_getTransactionError':
        result = '0x';
        break;
      case 'ots_traceTransaction':
        result = [
          {
            type: 'CALL',
            depth: 0,
            from: '0x737d16748aa3f93d6ff1b0aefa3eca7fffca868e',
            to: '0x545ec8c956d307cc3bf7f9ba1e413217eff1bc7a',
            value: '0x0',
            input: '0xff020000',
          },
          {
            type: 'DELEGATECALL',
            depth: 1,
            from: '0x545ec8c956d307cc3bf7f9ba1e413217eff1bc7a',
            to: '0x998f7f745f61a910da86d8aa65db60b67a40da6d',
            value: null,
            input: '0x56972173',
          },
        ];
        break;
      case 'ots_getBlockDetails':
        result = {
          block: {
            hash: '0x123abc',
            number: '0x1000',
            timestamp: '0x499602d2',
            parentHash: '0x000abc',
            nonce: '0x0',
            difficulty: '0x0',
            gasLimit: '0x1c9c380',
            gasUsed: '0x5208',
            miner: '0x0000000000000000000000000000000000000000',
            extraData: '0x',
            baseFeePerGas: '0x0',
            logsBloom: null,
          },
          totalFees: '0x5000000000000000',
        };
        break;
      case 'ots_getBlockTransactions':
        result = {
          transactions: [
            {
              hash: '0x456def',
              from: '0x1111111111111111111111111111111111111111',
              to: '0x2222222222222222222222222222222222222222',
              value: '0x1000000000000000000',
            },
          ],
          receipts: [{ status: '0x1', gasUsed: '0x5208' }],
        };
        break;
      case 'ots_searchTransactionsBefore':
      case 'ots_searchTransactionsAfter':
        result = {
          txs: [
            {
              blockHash: '0x5adc8e4d5d8eee95a3b390e9cbed9f1633f94dae073b70f2c890d419b7bb7ca0',
              blockNumber: '0x121e890',
              from: '0x17076a2bdff9db26544a9201faad098b76b51b31',
              gas: '0x5208',
              gasPrice: '0x44721f210',
              maxPriorityFeePerGas: '0x5f5e100',
              maxFeePerGas: '0x5e2b132fb',
              hash: '0xe689a340d805b0e6d5f26a4498caecec81752003b9352bb5802819641baaf9a9',
              input: '0x',
              nonce: '0x1f',
              to: '0xd8da6bf26964af9d7eed9e03e53415d37aa96045',
              transactionIndex: '0x11',
              value: '0x38d7ea4c68000',
              type: '0x2',
              chainId: '0x1',
            },
          ],
          receipts: [
            {
              blockHash: '0x5adc8e4d5d8eee95a3b390e9cbed9f1633f94dae073b70f2c890d419b7bb7ca0',
              blockNumber: '0x121e890',
              contractAddress: null,
              cumulativeGasUsed: '0x2654c4',
              effectiveGasPrice: '0x44721f210',
              from: '0x17076a2bdff9db26544a9201faad098b76b51b31',
              gasUsed: '0x5208',
              status: '0x1',
              timestamp: 1705166675,
              to: '0xd8da6bf26964af9d7eed9e03e53415d37aa96045',
              transactionHash: '0xe689a340d805b0e6d5f26a4498caecec81752003b9352bb5802819641baaf9a9',
              transactionIndex: '0x11',
              type: '0x2',
            },
          ],
          firstPage: true,
          lastPage: false,
        };
        break;
      case 'ots_getTransactionBySenderAndNonce':
        result = '0xabcdef123456789';
        break;
      case 'ots_getContractCreator':
        result = {
          hash: '0x987654321',
          creator: '0x1111111111111111111111111111111111111111',
        };
        break;
      case 'eth_chainId':
        result = '0x1';
        break;
      case 'eth_blockNumber':
        result = '0x1000';
        break;
      default:
        throw new Error(`Unsupported method: ${request.method}`);
    }

    return {
      statusCode: 200,
      statusMessage: 'OK',
      headers: { 'content-type': 'application/json' },
      body: new TextEncoder().encode(
        JSON.stringify({ id: request.id, jsonrpc: '2.0', result }),
      ),
    };
  };

  return new OtsProvider(req, 1, { staticNetwork: true });
}

describe('OtsProvider', () => {
  it('extends JsonRpcProvider', () => {
    const provider = createMockOtsProvider();
    expect(provider).toBeInstanceOf(OtsProvider);
    expect(provider).toBeInstanceOf(JsonRpcProvider);
  });

  it('otsApiLevel', async () => {
    const provider = createMockOtsProvider();
    expect(await provider.otsApiLevel()).toBe(8);
  });

  it('hasCode', async () => {
    const provider = createMockOtsProvider();
    expect(await provider.hasCode('0x1234567890123456789012345678901234567890')).toBe(true);
    expect(await provider.hasCode('0x0000000000000000000000000000000000000000')).toBe(false);
  });

  it('getInternalOperations', async () => {
    const provider = createMockOtsProvider();
    const ops: OtsInternalOp[] = await provider.getInternalOperations('0x123');
    expect(ops).toHaveLength(1);
    expect(ops[0].type).toBe(0);
    expect(ops[0].from).toBe('0x1234567890123456789012345678901234567890');
  });

  it('getTransactionErrorData', async () => {
    const provider = createMockOtsProvider();
    expect(await provider.getTransactionErrorData('0x123')).toBe('0x');
  });

  it('getTransactionRevertReason returns null for no error', async () => {
    const provider = createMockOtsProvider();
    expect(await provider.getTransactionRevertReason('0x123')).toBeNull();
  });

  it('traceTransaction', async () => {
    const provider = createMockOtsProvider();
    const trace: OtsTraceEntry[] = await provider.traceTransaction('0x123');
    expect(trace).toHaveLength(2);
    expect(trace[0].type).toBe('CALL');
    expect(trace[0].depth).toBe(0);
    expect(trace[1].type).toBe('DELEGATECALL');
    expect(trace[1].value).toBeNull();
  });

  it('getBlockDetails', async () => {
    const provider = createMockOtsProvider();
    const details: OtsBlockDetails = await provider.getBlockDetails(4096);
    expect(details.block.logsBloom).toBeNull();
    expect(details.totalFees).toBe('0x5000000000000000');
  });

  it('searchTransactionsBefore normalizes responses', async () => {
    const provider = createMockOtsProvider();
    const page: OtsSearchTransactionsPage = await provider.searchTransactionsBefore('0x123', 4096, 10);
    expect(page.txs).toHaveLength(1);
    expect(page.txs[0].blockNumber).toBe(0x121e890);
    expect(typeof page.txs[0].value).toBe('bigint');
    expect(page.receipts[0].timestamp).toBe(1705166675);
    expect(typeof page.receipts[0].gasUsed).toBe('bigint');
    expect(page.firstPage).toBe(true);
  });

  it('searchTransactionsAfter normalizes responses', async () => {
    const provider = createMockOtsProvider();
    const page = await provider.searchTransactionsAfter('0x123', 4096, 10);
    expect(page.txs).toHaveLength(1);
    expect(page.txs[0].nonce).toBe(0x1f);
    expect(page.receipts[0].status).toBe(1);
  });

  it('getTransactionBySenderAndNonce', async () => {
    const provider = createMockOtsProvider();
    expect(await provider.getTransactionBySenderAndNonce('0x123', 0)).toBe('0xabcdef123456789');
  });

  it('getContractCreator', async () => {
    const provider = createMockOtsProvider();
    const creator: OtsContractCreator | null = await provider.getContractCreator('0x123');
    expect(creator?.hash).toBe('0x987654321');
    expect(creator?.creator).toBe('0x1111111111111111111111111111111111111111');
  });

  it('ensureOts passes for supported level', async () => {
    const provider = createMockOtsProvider();
    await expect(provider.ensureOts(8)).resolves.toBeUndefined();
  });

  it('ensureOts throws for unsupported level', async () => {
    const provider = createMockOtsProvider();
    await expect(provider.ensureOts(10)).rejects.toThrow('ots_getApiLevel');
  });

  it('iterateAddressHistory is async iterable', () => {
    const provider = createMockOtsProvider();
    const iterator = provider.iterateAddressHistory('0x123', 4000, 4096);
    expect(typeof iterator[Symbol.asyncIterator]).toBe('function');
  });
});
