import { SoundNotificationType } from "../app/enums";

export class SoundNotification {
    type: SoundNotificationType
    id?:string;
    tableNumber?:number;
    date?:string;
    
  
    constructor() {
    }
  }