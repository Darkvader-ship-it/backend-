import { DisputeModel } from '@/models/dispute.model';
import { createProduct, createSale, signUp, useDatabase } from './helpers';

useDatabase();

describe('DisputeModel.list pagination', () => {
  it('returns one page of disputes together with the total', async () => {
    const token = (await signUp()).token;
    const product = await createProduct(token, { priceCents: 100 });
    for (let i = 0; i < 3; i++) {
      const sale = await createSale(token, [{ productId: product.id, quantity: 1 }]);
      DisputeModel.open({ transactionId: sale.id, openedBy: 'tester', reason: 'other', description: 'd' });
    }

    const first = DisputeModel.list({}, { page: 1, limit: 2, offset: 0 });
    expect(first.total).toBe(3);
    expect(first.items).toHaveLength(2);

    const second = DisputeModel.list({}, { page: 2, limit: 2, offset: 2 });
    expect(second.items).toHaveLength(1);
  });

  it('keeps the status filter when paginating', () => {
    const { items, total } = DisputeModel.list({ status: 'resolved' }, { page: 1, limit: 20, offset: 0 });
    expect(total).toBe(items.length);
    expect(items.every((d) => d.status === 'resolved')).toBe(true);
  });
});
