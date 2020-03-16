import * as Enums from '../app/enums';

export class User {
  id?:string;
  email: string;
  name: string;
  photoUrl: string;
  storeId: string;
  storeName?: string;
  firstLogin: boolean;
  isSuperUser?: boolean;
  type:Enums.userType;
  chosenSound?:string;
  activeSound?:boolean;
  pinMenu?:boolean;
  waiterSelectedTable?: boolean;
  testingUser?:boolean;
  
  constructor() {
  }
}
