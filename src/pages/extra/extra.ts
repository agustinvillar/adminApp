import { Component } from '@angular/core';
import { Events, IonicPage } from 'ionic-angular';
import Swal from 'sweetalert2';
import * as Enums from '../../app/enums';
import { Extra } from '../../models/extra';
import { Store } from '../../models/store';
import { User } from '../../models/user';
import { GeneralProvider } from '../../providers/API/general/general';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { ExtraProvider } from '../../providers/extra/extra';
import { LogProvider } from '../../providers/log/log';
import { StoreProvider } from '../../providers/store/store';
import { UserProvider } from '../../providers/user/user';

@IonicPage()
@Component({
  selector: 'page-extras',
  templateUrl: 'extra.html',
})
export class ExtraPage {
  extras: Array<Extra>;
  storeExtras: Array<Extra>;
  filteredStoreExtras: Array<Extra>;
  customExtras: Array<Extra>;
  customExtrasTable: Array<Extra>;
  customExtrasTA: Array<Extra>;
  extrasToShow: Array<Extra>;
  filteredExtrasToShow: Array<Extra>;
  restaurant: Store;
  isChecked: boolean = false;
  extraTab: Enums.extraTab;
  user: User;

  constructor(
    public extraProvider: ExtraProvider,
    public storeProvider: StoreProvider,
    public events: Events,
    public userProvider: UserProvider,
    public logProvider: LogProvider,
    public generalProvider: GeneralProvider,
    public commonCodeProvider: CommonCodeProvider
  ) {
    this.extraTab = Enums.extraTab.Table;
    this.userProvider.getCurrent().subscribe((user) => {
      this.user = user;
    });

    this.restaurant = this.storeProvider.getCurrent();
    this.storeExtras = [];
    this.customExtras = [];
    this.customExtrasTable = [];
    this.customExtrasTA = [];
    if (this.restaurant.extras !== undefined) {
      this.restaurant.extras.forEach((extra) =>
        (extra.custom === true ? this.customExtras : this.storeExtras).push(
          extra
        )
      );
      this.customExtras.forEach((customExtra) =>
        (customExtra.type === Enums.extraTab.Table
          ? this.customExtrasTable
          : this.customExtrasTA
        ).push(customExtra)
      );
    }

    this.extras = [];
    this.extrasToShow = [];
    extraProvider.all().subscribe((snapshot) => {
      this.extras = snapshot;
      this.includeChecked();
      this.filterExtras();
    });

    this.events.subscribe('saveExtras', () => {
      this.submit();
    });
  }

  ionViewWillLeave() {
    this.events.unsubscribe('saveExtras');
  }

  includeChecked() {
    this.extrasToShow = this.extras.map((item) => ({ ...item }));
    if (this.extrasToShow.length > this.storeExtras.length) {
      for (let extra of this.extrasToShow) {
        for (let extra2 of this.storeExtras) {
          if (extra.name === extra2.name && extra.type === extra2.type) {
            extra.checked = extra2.checked;
            extra.price = extra2.price;
          }
        }
      }
    } else {
      this.extrasToShow = this.storeExtras;
    }
  }

  filterExtras() {
    this.saveChecked();
    this.includeChecked();
    this.filterFixedExtras();
    this.filterExtrasToShow();
  }

  filterFixedExtras() {
    this.filteredStoreExtras = this.storeExtras.filter((extra) => {
      return extra.type === this.extraTab;
    });
  }

  filterExtrasToShow() {
    this.filteredExtrasToShow = this.extrasToShow.filter((extra) => {
      return extra.type === this.extraTab;
    });
  }

  saveChecked() {
    let extras = [];
    for (let extra of this.extrasToShow) {
      if (extra.checked) {
        extras.push(extra);
      }
    }
    this.storeExtras = extras;
  }

  submit() {
    try {
      this.customExtras = [
        ...this.customExtrasTable.filter((e) => !this.emptyExtra(e)),
        ...this.customExtrasTA.filter((e) => !this.emptyExtra(e)),
      ];
      this.validate();
      this.saveChecked();
      this.restaurant.extras = [...this.storeExtras, ...this.customExtras];
      this.storeProvider.updateExtras(this.restaurant).then(() => {
        this.createAlertSucess();
      });
      this.logProvider.addError({
        newStore: this.restaurant,
        storeId: this.restaurant.id,
        userMail: this.userProvider.getCurrentUser().email,
        timeStamp: new Date(),
        page: 'extras.ts',
        time: this.generalProvider
          .getCalculatedTime()
          .format('YYYY-MM-DD HH:mm'),
      });
      this.updateExtrasPage();
    } catch (error) {
      this.alert(error);
    }
  }
  updateExtrasPage() {
    if (this.restaurant.extras !== undefined) {
      this.customExtrasTable = [];
      this.customExtrasTA = [];
      this.customExtras.forEach((customExtra) =>
        (customExtra.type === Enums.extraTab.Table
          ? this.customExtrasTable
          : this.customExtrasTA
        ).push(customExtra)
      );
    }
  }

  emptyExtra(extra: Extra) {
    return (
      (extra.name == null && extra.price == null) ||
      (extra.name && extra.name.trim() == '' && extra.price == null)
    );
  }

  validate() {
    let invalidNames = this.customExtras.filter(
      (e) => !this.validateName(e.name)
    );
    if (invalidNames.length > 0)
      throw 'No todos los extras tienen un nombre válido.';

    let allExtrasOne = [...this.customExtras, ...this.extrasToShow];
    let repeatedNames = allExtrasOne.filter(
      (e) => this.numberOfOcurrencesOfNameInList(e, allExtrasOne) > 1
    );
    if (repeatedNames.length > 0)
      throw 'No se puede ingresar más de un extra con el mismo nombre';

    let allExtras = [
      ...this.extrasToShow.filter((e) => {
        return e.checked;
      }),
      ...this.customExtras,
    ];
    let invalidPrices = allExtras.filter((e) => !this.validatePrice(e.price));
    if (invalidPrices.length > 0)
      throw (
        invalidPrices.pop().name.toUpperCase() +
        ' no tiene un precio válido. Por favor ingrese un valor correcto.'
      );
  }

  numberOfOcurrencesOfNameInList(extra: Extra, list: Extra[]): number {
    let ret = 0;
    list.forEach((e) => {
      if (e.name.trim() == extra.name.trim() && e.type == extra.type) ret++;
    });
    return ret;
  }
  validateName(name: string) {
    if (name === undefined) {
      return false;
    }
    name = name.trim();
    let pattern: RegExp = /^[a-zA-Z0-9áéíóú ]*$/;
    return pattern.test(name);
  }
  validatePrice(price: number) {
    return price !== undefined && (price > 0 || price == 0);
  }

  createAlertSucess() {
    this.alert('Su configuración ha sido guardada!');
  }
  alert(msg) {
    Swal({
      type: 'info',
      title: 'Alerta',
      html:
        msg +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnRed">' +
        'Aceptar' +
        '</button>',
      showCancelButton: false,
      showConfirmButton: false,
    });
    let btn = document.getElementById('btnGiveOptionsAccept');
    btn.addEventListener('click', () => {
      Swal.close();
    });
  }

  numberOnly(event) {
    return new RegExp(/[0-9]/).test(event.key);
  }
  minus(pos) {
    this.filteredExtrasToShow[pos].price--;

    if (isNaN(this.filteredExtrasToShow[pos].price))
      this.filteredExtrasToShow[pos].price = 0;

    if (
      !isNaN(this.filteredExtrasToShow[pos].price) &&
      this.filteredExtrasToShow[pos].price < 0
    )
      this.filteredExtrasToShow[pos].price = 0;
  }
  plus(pos) {
    this.filteredExtrasToShow[pos].price++;

    if (isNaN(this.filteredExtrasToShow[pos].price))
      this.filteredExtrasToShow[pos].price = 0;
  }
  formatNumber(event, pos) {
    let regex = new RegExp(/[1-9][0-9]*/);
    let res = regex.exec(event.target.value);
    this.filteredExtrasToShow[pos].price = Number(
      res && res[0] ? regex.exec(event.target.value)[0] : 0
    );
  }

  addOption() {
    let option = {
      custom: true,
      checked: true,
      name: undefined,
      price: undefined,
      type: this.extraTab,
    };
    (this.extraTab == Enums.extraTab.Table
      ? this.customExtrasTable
      : this.customExtrasTA
    ).push(option);
  }
  removeOption(index) {
    (this.extraTab == Enums.extraTab.Table
      ? this.customExtrasTable
      : this.customExtrasTA
    ).splice(index, 1);
  }
}
