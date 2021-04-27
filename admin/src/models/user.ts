import * as Enums from '../app/enums';
import { WaiterDayOfWeek } from './waiterDayOfWeek';

export class User {
  id?: string;
  email: string;
  name: string;
  photoUrl: string;
  storeId: string;
  storeName?: string;
  firstLogin: boolean;
  isSuperUser?: boolean;
  userType: Enums.userType;
  chosenSound?: string;
  activeSound?: boolean;
  pinMenu?: boolean;
  waiterShiftsDays?:Array<WaiterDayOfWeek>;

  constructor() {
  }
}
