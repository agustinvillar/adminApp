import { ItemVariableDetail } from "./itemVariableDetail";


export class ItemVariable {
    id?: string;
    active?: boolean;
    title:string;
    optionalSelect?:boolean;
    selectMultiple?:boolean;
    selectMaxQty?:number;
    selectMinQty?:number;
    options?:Array<ItemVariableDetail>;
    description?: string;
    flavor?:any;
    fixedQty?:number;
    allowsRepetition?:boolean;
  
    constructor() {
    }
  }
  