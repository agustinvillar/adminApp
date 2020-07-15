import { Item } from "ionic-angular";
import * as Enums from "../app/enums";

export class PendingItem {
    id?: string;
    newItem:Item;
    storeId?:string;
    timeStamp?:string;
    userId?:string;
    userName?:string;
    type?:Enums.itemAction
  
    constructor() {
    }
  }