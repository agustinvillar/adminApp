import { TableOpening } from "./tableOpening";
import { ActivityLog } from "./activityLog";

import { User } from "./user";
import { OfferCupon } from "./offerCupon";
import { tableDiscounts } from "../app/enums";

export class TableOpeningFamily {
    id?: string;
    storeId?: string;
    closed?: boolean;
    hostUserId?: string;
    bookingId?: string;
    bookingObservations?: string
    updatedAt?: number;
    openedAt?: string;
    openedAtNumber?: number;
    closedAt?: string;
    guestQuantity?: number;
    activeGuestQuantity?: number;
    shareTableQr?: string;
    totalToPay?: number;
    totalToPayWithPropina?: number;
    tableNumberId?: number;
    tableNumberToShow?: number;
    tableCapacity?: number;
    waiterNeeded?: boolean;
    waiter: User;
    qrCode?: string;
    pending?: boolean;
    shortCode?: string;
    newUser?: boolean;
    tableOpenings?: Array<TableOpening>;
    activityLog?: Array<ActivityLog>;
    confirmationReceipt?: boolean;
    receiptNumber?: string;
    selectedByWaiter?: boolean;
    totalPaidByClient?: number;
    propina?: number;
    cutlery?: number;
    culteryYetToPay?: number;
    artisticCutlery?: number;
    artisticCutleryNumber?: number;
    totalToPayWithSurcharge?: number;
    hasActiveBookOrders?: boolean;
    offerCupon?: OfferCupon;
    discountAmmount?: number;
    giftsQty?: number;
    tableDiscounts?: Array<{
        name: string,
        type: tableDiscounts,
        number: number,
        calculated?:number,
    }>;
}
