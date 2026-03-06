import { formatTransaction, formatReceipt } from '../src/format.js';

describe('formatTransaction', () => {
  it('should normalize hex fields to native types', () => {
    const raw = {
      hash: '0xe689a340d805b0e6d5f26a4498caecec81752003b9352bb5802819641baaf9a9',
      blockNumber: '0x121e890',
      blockHash: '0x5adc8e4d5d8eee95a3b390e9cbed9f1633f94dae073b70f2c890d419b7bb7ca0',
      from: '0x17076a2bdff9db26544a9201faad098b76b51b31',
      to: '0xd8da6bf26964af9d7eed9e03e53415d37aa96045',
      value: '0x38d7ea4c68000',
      input: '0x',
      gas: '0x5208',
      gasPrice: '0x44721f210',
      maxFeePerGas: '0x5e2b132fb',
      maxPriorityFeePerGas: '0x5f5e100',
      nonce: '0x1f',
      transactionIndex: '0x11',
      type: '0x2',
      chainId: '0x1',
    };

    const tx = formatTransaction(raw);

    expect(tx.hash).toBe('0xe689a340d805b0e6d5f26a4498caecec81752003b9352bb5802819641baaf9a9');
    expect(tx.blockNumber).toBe(0x121e890);
    expect(tx.from).toBe('0x17076a2bdff9db26544a9201faad098b76b51b31');
    expect(tx.to).toBe('0xd8da6bf26964af9d7eed9e03e53415d37aa96045');
    expect(tx.value).toBe(BigInt('0x38d7ea4c68000'));
    expect(tx.data).toBe('0x');
    expect(tx.gasLimit).toBe(BigInt('0x5208'));
    expect(tx.gasPrice).toBe(BigInt('0x44721f210'));
    expect(tx.nonce).toBe(0x1f);
    expect(tx.index).toBe(0x11);
    expect(tx.type).toBe(2);
    expect(tx.chainId).toBe(BigInt(1));
  });

  it('should handle null/missing optional fields', () => {
    const raw = {
      hash: '0xabc',
      blockNumber: null,
      blockHash: null,
      from: '0x1111111111111111111111111111111111111111',
      to: null,
      value: '0x0',
      input: '0x',
      gas: '0x5208',
      gasPrice: '0x0',
      nonce: '0x0',
      transactionIndex: null,
      type: '0x0',
      chainId: null,
    };

    const tx = formatTransaction(raw);

    expect(tx.blockNumber).toBeNull();
    expect(tx.blockHash).toBeNull();
    expect(tx.to).toBeNull();
    expect(tx.index).toBeNull();
    expect(tx.maxFeePerGas).toBeNull();
    expect(tx.maxPriorityFeePerGas).toBeNull();
    expect(tx.chainId).toBeNull();
  });
});

describe('formatReceipt', () => {
  it('should normalize hex fields and preserve timestamp', () => {
    const raw = {
      transactionHash: '0xe689a340d805b0e6d5f26a4498caecec81752003b9352bb5802819641baaf9a9',
      blockNumber: '0x121e890',
      blockHash: '0x5adc8e4d5d8eee95a3b390e9cbed9f1633f94dae073b70f2c890d419b7bb7ca0',
      from: '0x17076a2bdff9db26544a9201faad098b76b51b31',
      to: '0xd8da6bf26964af9d7eed9e03e53415d37aa96045',
      contractAddress: null,
      transactionIndex: '0x11',
      status: '0x1',
      gasUsed: '0x5208',
      cumulativeGasUsed: '0x2654c4',
      effectiveGasPrice: '0x44721f210',
      type: '0x2',
      timestamp: 1705166675,
    };

    const receipt = formatReceipt(raw);

    expect(receipt.hash).toBe('0xe689a340d805b0e6d5f26a4498caecec81752003b9352bb5802819641baaf9a9');
    expect(receipt.blockNumber).toBe(0x121e890);
    expect(receipt.status).toBe(1);
    expect(receipt.gasUsed).toBe(BigInt('0x5208'));
    expect(receipt.cumulativeGasUsed).toBe(BigInt('0x2654c4'));
    expect(receipt.effectiveGasPrice).toBe(BigInt('0x44721f210'));
    expect(receipt.contractAddress).toBeNull();
    expect(receipt.timestamp).toBe(1705166675);
  });
});
