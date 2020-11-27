import * as Enums from '../app/enums';

export class Extra {
  softId?: string;
  custom?: boolean;
  checked: boolean;
  id?: string;
  name: string;
  price: number;
  type?: Enums.extraTab;
  description?: string;

  constructor() {
  }
}
