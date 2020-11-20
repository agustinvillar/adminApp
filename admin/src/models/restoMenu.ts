import { RestoMenuCategories } from "./restoMenuCategories";

export class RestoMenu {
  id?:string;
  title: string;
  categories: Array<RestoMenuCategories>;
  allowsTakeAway?:boolean;
  allowsTable?:boolean;
  allowsBooking?:boolean;
  daysOfWeek?:boolean;

}
