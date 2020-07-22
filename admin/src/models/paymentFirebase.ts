export class PaymentFirebase {
  id?: string;
  userId?: string;
  user?: any;
  tableOpening?: any;
  taOpening?: any;
  totalToPay?: number;
  payMethod?: string;
  confirmationCode?: string;
  status?: string;
  rut?: string;
  paymentDate?: string;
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
  discount?: number;
  restoPercent?: number;
  menooPercent?: number;
  restoAmount?: number;
  menooAmount?: number;
  surcharge:number;
  constructor() {
  }
}
