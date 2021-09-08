import { BlacklistedCustomer } from './blacklistedCustomer';
import { CashRegisterGlobal } from './cashRegisterGlobal';
import { CategoryStore } from './categoryStore';
import { Cities } from './cities';
import { DaySchedule } from './daySchedule';
import { Extra } from './extra';
import { GiftedProduct } from './giftedProduct';
import { Locality } from './locality';
import { Market } from './market';
import { OfferCupon } from './offerCupon';
import { PayMethod } from './payMethod';
import { Promotion } from './promotion';
import { Promotions } from './promotions';
import { Sector } from './sector';
import { StoreFeedback } from './storeFeedback';
import { Table } from './table';
import { TableOpeningFamily } from './tableOpeningFamily';

export enum PAYMENT_PROVIDER {
  NONE = 0,
  MERCADO_PAGO = 1,
  GEOPAY = 2,
}

export class Store {
  id?: string;
  address: string;
  postalCode?: string;
  allowNotifications?: boolean;
  allowPrinting?: boolean;
  autoTakeAway?: boolean;
  availability?: boolean;
  blacklist?: Array<BlacklistedCustomer>;
  bookingGuestQty?: number;
  maxUsQty?: number;
  cardDiscounts?: any;
  categoryStore?: Array<CategoryStore>;
  city?: Cities;
  closes?: string;
  comissionPercentage?: number;
  commentNumber?: number;
  costPerPerson?: number;
  costPerPersonSign?: string;
  culteryPrice?: number;
  artisticCutlery?: number;
  cutlery?: boolean;
  artisticCutleryFlag?: boolean;
  daysSchedule?: Array<DaySchedule>;
  description?: string;
  disableBookings?: boolean;
  distanceFromUser?: number;
  extras?: Array<Extra>;
  feedbackCount?: number;
  hasActivePromotions?: boolean;
  hasAvailability: boolean;
  generalPromotion?: Promotion
  inProduction?: boolean;
  isCeliac?: boolean;
  isDiabetic?: boolean;
  isEditing?: boolean;
  isFav?: boolean;
  isHyperTense?: boolean;
  isResto?: boolean;
  isTakeAway?: boolean;
  itemCount?: number;
  lat: number;
  logoImage?: string;
  long: number;
  moodInPlace?: string;
  name: string;
  neighborhood?: any;
  openTableMargin?: number;
  penaltyFee?: number;
  pendingFamilies?: Array<TableOpeningFamily>;
  phone?: string;
  photo?: string;
  photos?: string[];
  price?: number;
  printHostNumber?: number;
  promotions?: Array<Promotions>;
  publicInPlace?: string;
  rating?: number;
  services?: Array<string>;
  softIntegrated?: boolean;
  softName?: string;
  softId?: string;
  softFeeId?: string;
  softCutleryId?: string;
  speciality?: string;
  stay?: number;
  storeFeedbacks?: Array<StoreFeedback>;
  tables?: Array<Table>;
  takeAwayBeforeClose?: number;
  takeAwayMargin?: number;
  updatedAt?: number;
  merchantId?: string;
  paymentProvider?: PAYMENT_PROVIDER;
  isMarket?: boolean;
  market?: Market;
  takeAwayQR?: string;
  takeAwayCode?: string;
  IMMAuthorization?: string;
  class?: string;
  offerCupons?: Array<OfferCupon>;
  giftedProducts?: Array<GiftedProduct>;
  closedDaysCalendar?: Array<any>;
  sectors?: Array<Sector>;
  notShowPriceBooking?: boolean;
  credentials?: any;
  marketAskTableNumber?: boolean;
  collapseCategories?: boolean;
  locality?: Locality;
  mandatoryGuestQty?: boolean;
  mandatoryWaiter?: boolean;
  mandatoryArtisticCutlery?: boolean;
  mandatoryCutlery?: boolean;
  payMethods?: Array<PayMethod>;
  adminModules?: Array<AdminModule>;
  automaticTableAssignment?: boolean;
  ds1_idComercio?: string;
<<<<<<< HEAD
  printSettings?: PrintSettings;
=======
  currentCashRegister?: CashRegisterGlobal;
  moduleCashRegister?: boolean;
  moduleDelivery?: boolean;
  moduleManualOrders?: boolean;
  moduleManualTables?: boolean;
>>>>>>> a6a20211c35a7b11adcc3db8c65be6ee395cfa25
  ds1_claveComercio?: string;
  ds1_idApp?: string;
  ds1_claveApp?: string;
  open24Hours?: boolean;

  constructor() { }
}

<<<<<<< HEAD
export type PrintSettings = {
  unifiedTicketSectorId?: string;
}
=======
export class AdminModule {
  id: string;
  name: string;

  constructor() { }
}

>>>>>>> a6a20211c35a7b11adcc3db8c65be6ee395cfa25
