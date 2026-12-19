import * as helpers from '@/utils/helpers';
import { PaymentRequestModel } from '@/models/paymentRequest.model';
import { createProduct, createSale, signUp, useDatabase } from './helpers';

useDatabase();

describe('payment request memo uniqueness', () => {
  async function checkoutInput(memo: string) {
    const token = (await signUp()).token;
    const product = await createProduct(token, { priceCents: 500 });
    const sale = await createSale(token, [{ productId: product.id, quantity: 1 }]);
    return {
      transactionId: sale.id,
      destination: 'GDEST',
      assetCode: 'XLM',
      assetIssuer: null,
      amount: '5.00',
      memo,
      uri: 'web+stellar:pay',
      expiresAt: new Date(Date.now() + 3_600_000).toISOString(),
    };
  }

  afterEach(() => jest.restoreAllMocks());

  it('regenerates the memo token when the memo is already in use', async () => {
    const first = PaymentRequestModel.create(await checkoutInput('SHOP 5.00 S-1-AAAA'));
    const second = PaymentRequestModel.create(await checkoutInput('SHOP 5.00 S-1-AAAA'));
    expect(second.memo).not.toBe(first.memo);
    expect(second.memo.startsWith('SHOP 5.00 S-1-')).toBe(true);
    expect(Buffer.byteLength(second.memo, 'utf8')).toBeLessThanOrEqual(28);
  });

  it('throws a clear error after 3 attempts when every memo collides', async () => {
    const memo = 'SHOP 5.00 S-2-AAAA';
    PaymentRequestModel.create(await checkoutInput(memo));
    jest.spyOn(helpers, 'randomToken').mockReturnValue('AAAA');
    await expect(PaymentRequestModel.create(await checkoutInput(memo))).rejects.toThrow(
      'Could not allocate a unique payment memo after 3 attempts',
    );
  });
});
