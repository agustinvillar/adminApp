import { Image } from "./image";

export class Promotions{
    id?: number;
    storeId:string;
    discount?: number;
    title?: string;
    active?: boolean;
    dateFrom?: string;
    dateTo?: string;
    description?: string;
    platforms?: string;
    images?: Array<Image>;
    thumbnail?: string;
}