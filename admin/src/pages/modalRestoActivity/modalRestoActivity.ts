import { Component, ViewChild } from '@angular/core';
import { ViewController, NavParams, NavController, ToastController, Select, AlertController } from 'ionic-angular';
import { TableMovementsProvider } from "../../providers/tableMovements/tableMovements";
import * as moment from 'moment';
import { TableOpeningFamily } from '../../models/tableOpeningFamily';
import { Table } from '../../models/table';
import { StoreProvider } from '../../providers/store/store';
import { BookingProvider } from '../../providers/booking/booking';
import { Store } from '../../models/store';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { User } from '../../models/user';
import { UserProvider } from '../../providers/user/user';
import Swal from 'sweetalert2'
import { MoroseDebt } from '../../models/moroseDebt';
import { GeneralProvider } from '../../providers/API/general/general';
declare let swal: any;


/*
 Generated class for the LoginPage page.

 See http://ionicframework.com/docs/v2/components/#navigation for more info on
 Ionic pages and navigation.
 */
@Component({
  selector: 'page-modalRestoActivity',
  templateUrl: 'modalRestoActivity.html',
})
export class ModalRestoActivityPage {
  table: Table;
  tableOpeningFamily: TableOpeningFamily;
  timeInTable = "01:25";
  tablesCollectionFamily: Array<TableOpeningFamily>;
  selectedTable: number;
  tables: Array<Table>;
  store: Store;
  user: User;
  selectedWaiter: any;
  fromPending: boolean;
  debts: Array<MoroseDebt>

  @ViewChild('mySelect') selectRef: Select;

  constructor(public nav: NavController, public viewCtrl: ViewController, public navParams: NavParams,
    public alertCtrl: AlertController, public toastCtrl: ToastController,
    public tableMovementsProvider: TableMovementsProvider, public storeProvider: StoreProvider,
    public bookingProvider: BookingProvider, public commonCodeProvider: CommonCodeProvider,
    public userProvider: UserProvider, private generalProvider: GeneralProvider) {

    this.tableOpeningFamily = navParams.get('tableOpeningFamily');
    this.table = navParams.get('table');
    this.fromPending = navParams.get('fromPending');
    console.log(this.tableOpeningFamily);
    this.selectedTable = this.tableOpeningFamily.tableNumberId;
    this.store = this.storeProvider.getCurrent();
    this.userProvider.getCurrent().take(1).subscribe(usu => {
      this.user = usu;
    });

    // Sets the Time in Table with how many hours passed since it opened
    this.generalProvider.getServerTime().then(time => {
      var rightNow = moment(time, 'YYYY-MM-DD HH:mm');
      var endTime = rightNow;
      if (this.tableOpeningFamily.closed) {
        endTime = moment(this.tableOpeningFamily.closedAt, "DD-MM-YYYY HH:mm:ss");
      }
      var startedAt = moment(this.tableOpeningFamily.openedAt, "DD-MM-YYYY HH:mm:ss");
      var differenceInHours = (endTime.diff(startedAt, 'hours', true)).toFixed();
      var differenceInMinutes = (endTime.diff(startedAt, 'minutes', true) % 60).toFixed();
      if (Number(differenceInMinutes) < 10) {
        differenceInMinutes = "0" + differenceInMinutes;
      }

      this.timeInTable = differenceInHours + ":" + differenceInMinutes;
    });
  }

  // dismiss modal
  dismiss() {
    this.viewCtrl.dismiss();
  }
  goToOrders(order) {
    let data = { 'goToOrders': true, 'order': order };

    this.viewCtrl.dismiss(data);
  }

  confirmDebt() {
    this.debts = new Array<MoroseDebt>();
    let evaluate: boolean = false;
    if (this.tableOpeningFamily.tableOpeningsDetails.length > 1) {
      for (let mov of this.tableOpeningFamily.tableOpeningsDetails) {
        evaluate = evaluate || mov.morose;
        if (mov.morose) {
          let morose = {
            tableFam: this.tableOpeningFamily.id,
            tableOp: mov,
            overCharge: 50,
            totalToPay: this.calculateTotalToPay(50, mov),
          };
          this.debts.push(morose);
        }
      }
    } else {
      this.tableOpeningFamily.tableOpeningsDetails[0].morose = true;
      this.tableOpeningFamily.pending = false;
      evaluate = true;
      let morose = {
        tableFam: this.tableOpeningFamily.id,
        tableOp: this.tableOpeningFamily.tableOpeningsDetails[0],
        overCharge: 50,
        totalToPay: this.calculateTotalToPay(50, this.tableOpeningFamily.tableOpeningsDetails[0]),
      };
      this.debts.push(morose);
      this.confirmSwal();
    }
    if (evaluate) {
      this.tableOpeningFamily.morose = true;
      this.tableOpeningFamily.pending = false;
      this.confirmSwal();
      this.dismiss();
    } else {
      let alert = this.alertCtrl.create({
        title: 'Error',
        message: 'Debe marcar al menos un usuario de la mesa como moroso',
        buttons: ['OK']
      });
      return alert.present();
    }
  }

  calculateTotalToPay(overCharge, mov) {
    let ret = 0;
    for (let order of mov.orders) {
      if (order.status == "servido") {
        for (let it of order.items) {
          ret += it.price;
        }
      }
    }
    return ret * (1 + (overCharge / 100));
  }

  confirmSwal() {
    Swal({
      type: 'info',
      title: 'Desea confirmar la mesa como morosa?',
      html: 'Si Prosigue se le generara una deuda al usuario.' +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Cancelar' + '</button>' +
        '<button id="btnGiveOptionsOk" type="button" role="button" class="customSwalBtnGreen" >' + 'Confirmar' + '</button><br></div>',
      showCancelButton: false,
      showConfirmButton: false,
    });
    let btn = document.getElementById("btnGiveOptionsOk");
    btn.addEventListener("click", (e: Event) => {
      this.storeProvider.resolvePending(this.tableOpeningFamily);
      for (let mor of this.debts) {
        this.userProvider.setAsMorosoeAndSetDebt(mor);
      }
      Swal.close();
    });
    let btn2 = document.getElementById("btnGiveOptionsCancel");
    btn2.addEventListener("click", (e: Event) => {
      Swal.close();
    });
  }

  confirmOk() {
    Swal({
      type: 'info',
      title: 'Desea confirmar regularidad?',
      html: 'Si Prosigue no se generara deuda y la mesa sera marcada como regular.' +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Cancelar' + '</button>' +
        '<button id="btnGiveOptionsOk" type="button" role="button" class="customSwalBtnGreen" >' + 'Confirmar' + '</button><br></div>',
      showCancelButton: false,
      showConfirmButton: false,
    });
    let btn = document.getElementById("btnGiveOptionsOk");
    btn.addEventListener("click", (e: Event) => {
      Swal.close();
      this.tableOpeningFamily.morose = false;
      this.tableOpeningFamily.pending = false;
      this.storeProvider.resolvePending(this.tableOpeningFamily);
      this.dismiss();
    });
    let btn2 = document.getElementById("btnGiveOptionsCancel");
    btn2.addEventListener("click", (e: Event) => {
      Swal.close();
    });
  }

}
