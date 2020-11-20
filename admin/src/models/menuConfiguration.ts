export class MenuConfiguration {
    storeId:string;
    differentMenuByDays?:boolean;
    dayOfWeek?:Array<MenuConfiguration>;
  
    constructor() {
    }
  }