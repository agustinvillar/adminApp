
import { Table } from "./table";
import { Extra } from "./extra";
import { CategoryStore } from "./categoryStore";
import { StoreFeedback } from "./StoreFeedback";
import { ClosedDay } from "./closedDay";
import { TableOpeningFamily } from "./tableOpeningFamily";
import { Promotions } from "./promotions";

export class Store {
  id?: string;
  name: string;
  address: string;
  city?: string;
  neighborhood?: string;
  speciality?: string;
  costPerPerson?: number;
  costPerPersonSign?: string;
  availability?:boolean;
  closes?: string;
  open?: string;
  open24Hours?: boolean;
  secondShift?:boolean;
  secondOpen?:string;
  secondCloses?:string;
  openDay?: number;
  closesDay?: number;
  openNight?: number;
  closesNight?: number;
  closedDay?: string[];
  itemCount?: number;
  disableBookings?: boolean;
  photo?: string;
  stay?: number;
  phone?: string;
  hasAvailability: boolean;
  penaltyFee?: number;
  hasActivePromotions?: boolean;
  lat: number;
  long: number;
  price?: number;
  promotions?: Array<Promotions>;
  commentNumber?: number;
  feedbackCount?: number;
  rating?: number;
  openTableMargin?: number;
  isFav?:boolean;
  categoryStore?: Array<CategoryStore>;
  tables?: Array<Table>;
  storeFeedbacks?: Array<StoreFeedback>;
  extras?:Array<Extra>;
  distanceFromUser?: number;
  isActive?:boolean;
  isResto?:boolean;
  isCeliac?:boolean;
  isHyperTense?:boolean;
  isDiabetic?:boolean;
  isTakeAway?:boolean;
  logoImage?:string;
  acceptedCards?:Array<string>;
  payMethods?:Array<string>;
  publicInPlace?: string;
  moodInPlace?: string;
  closedDays?:Array<ClosedDay>;
  cutlery?: boolean;
  culteryPrice?:number;
  description?:string;
  services?: Array<string>;
  allowNotifications?:boolean;
  updatedAt?: number;
  isEditing?:boolean;
  takeAwayMargin?: number;
  inProduction?:boolean;
  pendingFamilies?:Array<TableOpeningFamily>;
  softIntegration?:boolean;

  constructor() {
  }
}
