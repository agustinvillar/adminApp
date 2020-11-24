import { PreLoadedMenuCategories } from "./PreLoadedMenuCategories";

export class PreLoadedMenu {
  id:number;
  title: string;
  categories: Array<PreLoadedMenuCategories>;
  dateModified?:string;
}
