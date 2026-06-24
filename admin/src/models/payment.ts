import { TableOpeningFamily } from "./tableOpeningFamily";

export class Payment {
  id?: string;
  userId?: string;
  user?: any;
  tableOpening?: any;
  tableOpeningFamily?: TableOpeningFamily;
  taOpening?: any;
  totalToPay?: number;
  payMethod?: string;
  confirmationCode?: string;
  status?: string;
  rut?: string;
  paymentDate?: number;
  mailSended?: boolean;
  type?: string;
  bookingId?: string;
  expirationMonth?: string;
  expirationYear?: string;
  firstSixDigits?: string;
  lastFourDigits?: string;
  paymentType?: string;
  paymentId?: number;
  provider?: number;
  discounts?: Discount[];
  restoPercent?: number;
  menooPercent?: number;
  restoAmount?: number;
  menooAmount?: number;
  surcharge:number;
  formattedDate?: number;
  constructor() {
  }
}
export class Discount {
  name: string;
  amount: number;
}
