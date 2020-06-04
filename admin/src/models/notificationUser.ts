import { SweetAlertType } from "sweetalert2";

export class NotificationUser {
  userId: string;
  msg: string;
  redirectTo?: string;
  type?: SweetAlertType;
  from?:string;

  constructor() {
  }
}
