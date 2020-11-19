import { RestoMenuCategories } from "./restoMenuCategories";

export class RestoMenu {
  title: string;
  categories: Array<RestoMenuCategories>;
  allowsTakeAway?:boolean;
}
