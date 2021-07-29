import { Component } from '@angular/core';
import {
  ActionSheetController,
  Events,
  IonicPage,
  Loading,
  LoadingController,
  ModalController,
  NavController,
  PopoverController,
} from 'ionic-angular';
import { Subscription } from 'rxjs';
import Swal from 'sweetalert2';
import { userType } from '../../app/enums';
import { Store } from '../../models/store';
import { Table } from '../../models/table';
import { User } from '../../models/user';
import { WaiterDayOfWeek } from '../../models/waiterDayOfWeek';
import { WaiterShift } from '../../models/waiterShift';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { LoadingProvider } from '../../providers/loading/loading';
import { ADMIN_PAGES } from '../../providers/pages';
import { StoreProvider } from '../../providers/store/store';
import { UserProvider } from '../../providers/user/user';
var jsPDF = require('jspdf');
require('jspdf-autotable');

@IonicPage()
@Component({
  selector: 'page-tables',
  templateUrl: 'tables.html',
})
export class TablesPage {
  store: Store;
  tables: Array<Table>;
  table: Table;
  tablesCount: any;
  subjectSubscription: Subscription;
  loading: Loading;
  userType: any;
  readonly filters = {
    tables: 'tables',
    waiters: 'waiters',
  };
  tableFilter = this.filters.tables;
  waiters: Array<User>;
  userSubscription: Subscription;
  waiterWeekDays?: Array<WaiterDayOfWeek>;
  selectedWaiter: User;
  isSuperAdmin: boolean;

  constructor(
    public nav: NavController,
    public actionSheetCtrl: ActionSheetController,
    public storeProvider: StoreProvider,
    public popoverCtrl: PopoverController,
    public loadingCtrl: LoadingController,
    private loadingProvider: LoadingProvider,
    public events: Events,
    public userProvider: UserProvider,
    public modalCtrl: ModalController,
    private commonProvider: CommonCodeProvider
  ) {
    this.store = storeProvider.getCurrent();
  }

  ionViewDidLeave() {
    this.subjectSubscription.unsubscribe();
    if (this.userSubscription) this.userSubscription.unsubscribe();
  }
  ionViewWillEnter() {
    this.userSubscription = this.userProvider
      .getWaiters(this.store.id)
      .subscribe((users) => {
        this.waiters = users;
      });
    this.subjectSubscription = this.storeProvider.tableSubject.subscribe(
      (res) => {
        this.tables = res;
        this.tables.sort((n1, n2) => {
          return (
            (n1.numberToShow ? n1.numberToShow : n1.numberId) -
            (n2.numberToShow ? n2.numberToShow : n2.numberId)
          );
        });
      }
    );
    this.userType = this.userProvider.getCurrentUser().userType;
    this.isSuperAdmin = this.userProvider.getCurrentUser().isSuperUser;
  }

  // view table detail
  viewTable(cat) {
    this.nav.push(ADMIN_PAGES.TABLES_DETAIL_PAGE, { table: cat });
    this.tables = this.storeProvider.getTables();
  }

  // go to add table page
  addTable() {
    if (
      this.userType == userType.backoffice ||
      this.userType == userType.admin
    ) {
      Swal({
        title: '¿Desea agregar una mesa o varias?',
        type: 'question',
        html:
          '<br><br><div class="swalButtonContainer"><button id="btnCashConfirmationCancel" type="button" role="button"" class="customSwalBtnRed">' +
          'Multiples Mesas' +
          '</button>' +
          '<button id="btnCashConfirmationOk" type="button" role="button" class="customSwalBtnGreen" >' +
          'Una Mesa' +
          '</button><br></div>',
        showCancelButton: false,
        allowOutsideClick: true,
        showConfirmButton: false,
        showCloseButton: true,
      });
      let btn = document.getElementById('btnCashConfirmationOk');
      btn.addEventListener('click', (e: Event) => {
        this.nav.push(ADMIN_PAGES.TABLES_DETAIL_PAGE, {
          tables: this.tables,
          multiple: false,
        });
        this.tables = this.storeProvider.getTables();
        Swal.close();
      });
      let btn2 = document.getElementById('btnCashConfirmationCancel');
      btn2.addEventListener('click', (e: Event) => {
        this.nav.push(ADMIN_PAGES.TABLES_DETAIL_PAGE, {
          tables: this.tables,
          multiple: true,
        });
        this.tables = this.storeProvider.getTables();
        Swal.close();
      });
    } else {
      this.nav.push(ADMIN_PAGES.TABLES_DETAIL_PAGE, {
        tables: this.tables,
        multiple: false,
      });
      this.tables = this.storeProvider.getTables();
    }
  }

  async generateQRPDF() {
    this.loadingProvider.present('generando...');
    var doc = new jsPDF('p', 'pt', 'a4');

    doc.autoTable({
      html: '#pdfTable',
      startY: false,
      theme: 'grid',
      tableWidth: 'auto',
      cellWidth: 'wrap',
      showHead: 'everyPage',
      tableLineColor: 200,
      tableLineWidth: 0,
      headStyles: {
        theme: 'grid',
      },
      columnStyles: {
        0: {
          cellWidth: 'auto',
        },
      },
      styles: {
        overflow: 'linebreak',
        cellWidth: 'wrap',
        fontSize: 10,
        cellPadding: 8,
        overflowColumns: 'linebreak',
      },
      didDrawCell: function (data) {
        if (data.column.index === 1 && data.cell.section === 'body') {
          var td = data.cell.raw;
          var img = td.getElementsByTagName('img')[0];
          if (img && img.src.startsWith('data:image')) {
            var textPos = data.cell.textPos;
            doc.addImage(img.src, textPos.x + 10, textPos.y - 40, 90, 90);
          }
        }
      },
      didParseCell: function (data, opts) {
        if (data.section === 'body') data.cell.styles.cellPadding = 60;
      },
    });
    doc.save('QRMesas.pdf');
    this.loadingProvider.dismiss();
  }

  // show options
  showOptions(table) {
    this.table = Object.assign({}, table);
    let actionSheet = this.actionSheetCtrl.create({
      title: 'Acción',
      buttons: [
        {
          text: 'Eliminar',
          role: 'destructive',
          handler: async () => {
            this.loading = this.loadingCtrl.create({
              content: 'Eliminando mesa ...',
              duration: 2000,
            });
            this.loading.present();
            this.storeProvider.removeTable(table).then((res) => {
              this.loading.dismiss();
            });
            this.tables = this.storeProvider.getTables();
          },
        },
        {
          text: 'Cancelar',
          role: 'cancel',
          handler: () => {},
        },
      ],
    });
    actionSheet.present();
  }

  presentPopover(myEvent, table) {
    let popover = this.popoverCtrl.create(ADMIN_PAGES.TABLE_POPOVER_PAGE, {
      tables: table,
    });
    popover.present({
      ev: myEvent,
    });
  }

  showSegment() {
    switch (this.tableFilter) {
      case this.filters.tables:
        break;
      case this.filters.waiters:
        break;
    }
  }

  assignTables(shift: WaiterShift, day) {
    let modal = this.modalCtrl.create(ADMIN_PAGES.MODAL_ASSIGN_WAITER_PAGE, {
      waiter: this.selectedWaiter,
      shift: shift,
      waiterDayOfWeek: day,
    });
    modal.onDidDismiss(() => {});
    modal.present();
  }

  editShift(shift: WaiterShift, day: WaiterDayOfWeek) {
    let modal = this.modalCtrl.create(ADMIN_PAGES.MODAL_WAITER_ADD_SHIFT_PAGE, {
      isAdding: false,
      isEditing: true,
      shift: shift,
      waiterDayOfWeek: day,
      waiter: this.selectedWaiter,
    });
    modal.present();
  }

  addShift(day: WaiterDayOfWeek) {
    let modal = this.modalCtrl.create(ADMIN_PAGES.MODAL_WAITER_ADD_SHIFT_PAGE, {
      isAdding: false,
      isEditing: false,
      shift: null,
      waiterDayOfWeek: day,
      waiter: this.selectedWaiter,
    });
    modal.present();
  }

  addDay() {
    let modal = this.modalCtrl.create(ADMIN_PAGES.MODAL_WAITER_ADD_SHIFT_PAGE, {
      isAdding: true,
      isEditing: false,
      shift: null,
      waiterDayOfWeek: null,
      waiter: this.selectedWaiter,
    });
    modal.onDidDismiss((result) => {
      this.sortDays();
    });
    modal.present();
  }

  deleteShift(shift: WaiterShift, day: WaiterDayOfWeek) {
    this.commonProvider.showConfirmationSwal(
      'Desea borrar el turno?',
      async () => {
        this.loadingProvider.present('eliminando turno...');
        day.shifts = day.shifts.filter((s) => {
          return s.id != shift.id;
        });
        if (!day.shifts.length) {
          this.selectedWaiter.waiterShiftsDays =
            this.selectedWaiter.waiterShiftsDays.filter((dayShift) => {
              return dayShift.day != day.day;
            });
        }
        await this.userProvider.updateAssignedTables(
          this.selectedWaiter,
          this.selectedWaiter.waiterShiftsDays
        );
        this.loadingProvider.dismiss();
      }
    );
  }

  sortDays() {
    this.commonProvider.sortWaiterDays(this.selectedWaiter);
  }

  async saveAutomaticTableConfig() {
    this.loadingProvider.present('guardando cambios');
    await this.storeProvider.updateAutomaticTableAssignment(this.store);
    this.loadingProvider.dismiss();
  }
}
