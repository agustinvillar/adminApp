export class PayMethod {
  id?: number;
  cash: boolean;
  acquirer?: string;
  method?: string;
  cardName?: string;

  constructor() {
  }
}