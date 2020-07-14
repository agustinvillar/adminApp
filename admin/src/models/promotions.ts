import { Image } from "./image";

export class Promotions{
    id?: number;
    storeId:string;
    status?: string;
    discount?: string;
    title?: string;
    active?: boolean;
    dateFrom?: string;
    dateTo?: string;
    description?: string;
    platforms?: string;
    images?: Array<Image>;
    pushSended?: boolean;
    sendNotification?: boolean;
    thumbnail?: string;
}