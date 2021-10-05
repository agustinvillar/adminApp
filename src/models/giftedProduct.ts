export class GiftedProduct {
  readonly createdBy: string;
  readonly createdAt: string;
  updates?: Array<{ updatedAt: string; updatedBy: string; gift: string }>;
  id: string;
  description: string;
  startDate: string;
  validUntil: string;
  value: number;
  active: boolean = true;
  store: { storeId: string; storeName: string };
  quarterQuantity?: number;
  quarterSum?: number;

  constructor() {}
}
