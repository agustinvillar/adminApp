import * as Enums from '../app/enums';
import { Table } from './table';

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
  assignedTables?: Array<
    {
      numberId: number;
      numberToShow?: number;
    }>;

  constructor() {
  }
}
