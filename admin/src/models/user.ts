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
  waiterSelectedTable?: boolean;
  marketId?: string;
  marketName?: string;
  waiterShiftsDays?:Array<WaiterDayOfWeek>;
  roles?:Array<Enums.userRoles>;

  constructor() {}
}
export class UserAddress {
  id: string;
  street: string;
  number: string;
  apartment?: string;
  streetCorner: string;
  city: string;
  neighborhood: string;
  comments?: string;

  constructor() {}
}