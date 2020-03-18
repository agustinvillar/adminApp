import { TableOpeningRef } from "./tableOpeningRef";
import { TableOpening } from "./tableOpening";
import { ActivityLog } from "./activityLog";

import { User } from "./user";

export class TableOpeningFamily {
    id?:string;
    storeId?: string;
    closed?:boolean;
    createdAt?:number;
    openedAt?: string;
    closedAt?: string;
    totalToPay?:number;
    tableNumberId?:number;
    waiterNeeded?:boolean;
    updatedAt:number;
    tableOpenings?:Array<TableOpeningRef>;
    tableOpeningsDetails?:Array<TableOpening>;
    waiter:User;
    newUser?:boolean;
    hostUserId?:string;
    activeGuestQuantity?:number;
    activityLog?:Array<ActivityLog>;
    pending?:boolean;
    morose?:boolean;
    confirmationCash?:boolean;
    confirmationReceipt?:boolean;
    receiptNumber?:string;
    selectedByWaiter?: boolean;
}
