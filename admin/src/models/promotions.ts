import { Image } from "./image";

export class Promotions{
    id?: string;
    storeId:string;
    title?: string;
    description?: string;
    platforms?: string;
    images?: Array<Image>;
    date?: string;
    thumbnail?: string;
}