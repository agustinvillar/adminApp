import { DishOption } from "./dishOption";


export class DishOptions {
    id?: string;
    title:string;
    optionalSelect?:boolean;
    selectMultiple?:boolean;
    selectMaxQty?:number;
    selectMinQty?:number;
    options?:Array<DishOption>;
  
    constructor() {
    }
  }
  