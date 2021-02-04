import { CategoryPromotions } from "./categoryPromotions";


export class PreLoadedMenuCategories{
    catId:string;
    catName?:string;
    items?:Array<{id:string, name:string}>;
    promotions?: CategoryPromotions
}