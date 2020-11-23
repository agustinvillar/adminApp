import { RestoMenuByType } from "./restoMenuByType";

export class RestoMenu {
    storeId:string;
    differentMenuByDays?:boolean;
    restoMenuType?:RestoMenuByType;
    daysOfWeek?:Array<RestoMenuByType>;
  
    constructor() {
    }
  }