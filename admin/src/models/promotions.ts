import { Image } from "./image";

export class Promotions{
    id?: number;
    storeId:string;
    discount?: number;
    title?: string;
    active?: boolean;
    date?: string;
    description?: string;
    platforms?: string;
    images?: Array<Image>;
    thumbnail?: string;
}