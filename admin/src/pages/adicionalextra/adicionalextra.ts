import { Component } from '@angular/core';
import { Events, NavController, NavParams } from 'ionic-angular';
import { ItemsCondimentosService } from '../../service/item-condimentos/item-condimento.service';
import { Item } from "../../models/item";
import { StoreProvider } from '../../providers/store/store';
import { ToastController } from 'ionic-angular';
import { FormasService } from '../../service/formas/formas.service';
import Swal from 'sweetalert2';
import { IItemsCondimentos } from '../../service/item-condimentos/item-condimento.interface';
import { AngularFirestore } from 'angularfire2/firestore';
import { ItemProvider } from '../../providers/item/item';
import { LoadingProvider } from '../../providers/loading/loading';
@Component({
  selector: 'page-adicionalextra',
  templateUrl: 'adicionalextra.html',
})

export class AdicionalextraPage {
  item: Item;
  StockId: string;
  submitted = false;
  nombrevalidator: boolean;
  descripcionvalidator: boolean;
  DatosDetalleItem: any;
  BanderaOpcion: number;
  validatorCondimento: boolean = false;
  idStore: any
  DatosCondimentosFormasVenta: any;
  constructor(
    private serviceCoFormas: FormasService,
    private toastr: ToastController,
    public storeProvider: StoreProvider,
    private serviceItemsCondimentos: ItemsCondimentosService,
    public navParams: NavParams,
    public nav: NavController,
    public afs: AngularFirestore,
    public prov: ItemProvider,
    public events: Events,
    public loadingProvider: LoadingProvider,
  ) {
    this.idStore = this.storeProvider.getCurrent().id;
    this.item = this.navParams.get('Datos');
    this.StockId = this.navParams.get('StockId');
    this.DetalleItemsById(this.StockId);
    this.DatosDetalleItem = [];
    this.BanderaOpcion = 0;
    this.getAllCondimentosFormas();
    this.events.subscribe('saveItemDetails', () => { this.submit(0); });
  }

  submit(opcion: number) {
    this.events.unsubscribe('saveItemDetails');
    this.loadingProvider.present('guardando cambios ...');
    let Datos: any;

    if (opcion === 0) {
      Datos = this.DatosDetalleItem;
    } else {

    }
    this.serviceItemsCondimentos.UpdateArray(Datos).then(data => {
      this.loadingProvider.dismiss();
      this.nav.pop();
    }).catch(error => {
      this.loadingProvider.dismiss();
    });

    try {
    } catch (error) {
      this.loadingProvider.dismiss();
      return;
    }
  }

  DetalleItemsById(ItemId: string) {
    this.BanderaOpcion = 0;
    this.serviceItemsCondimentos.AllxIdDetallesItems(ItemId, this.BanderaOpcion).then(data => {
      this.DatosDetalleItem = data;
      if (this.DatosDetalleItem.length == 0) {
        this.validatorCondimento = false;
      } else {
        this.validatorCondimento = true;
      }
    }).catch(error => {
      //this.presentToastError();
    });

  }



  addOptionCondimeto(opcion: number) {
    let option = {
      Adicional: opcion,
      ItemId: this.StockId,
      FormaVentaId: (this.DatosDetalleItem.length > 0 ? this.DatosDetalleItem[0].FormaVentaId : -1),
      Cantidad: 0,
      StoreIdAux: this.idStore,
    };
    if (opcion === 0) {
      this.serviceItemsCondimentos.NewSingle(option).then(data => {
        this.DatosDetalleItem.push(data);
        if (this.DatosDetalleItem.length == 0) {
          this.validatorCondimento = false;
        } else {
          this.validatorCondimento = true;
        }
        this.presentToastCondimentoAdd();
      }).catch(error => {
        //this.presentToastError();
      });
    } else {

    }


  }

  presentToastCondimentoAdd() {
    let toast = this.toastr.create({
      message: 'Agregado Exitosamente',
      duration: 3000,
      position: 'top'
    });

    toast.onDidDismiss(() => {
      console.log('Dismissed toast');
    });

    toast.present();
  }
  getAllCondimentosFormas() {

    this.serviceCoFormas.FormaVentCondimentosUnidad(this.idStore).then(data => {
      this.DatosCondimentosFormasVenta = data;
    }).catch(error => {
      // this.presentToastError();
    });
  }


  presentToast() {
    let toast = this.toastr.create({
      message: ' Actualizado Exitosamente',
      duration: 3000,
      position: 'top'
    });

    toast.onDidDismiss(() => {
      console.log('Dismissed toast');
    });

    toast.present();
  }


  Eliminar(ItemCondimentoId: string, opcion: number) {
    Swal({
      title: 'Eliminar',
      html: '¿Está seguro de que desea eliminar ?' +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsAccept" type="button" role="button"" class="customSwalBtnGreen">' + 'Aceptar' + '</button>' +
        '<br><br><div class="swalButtonContainer"><button id="btnGiveOptionsCancel" type="button" role="button"" class="customSwalBtnRed">' + 'Cancelar' + '</button>',
      showConfirmButton: false
    });
    let btn = document.getElementById('btnGiveOptionsAccept');
    btn.addEventListener('click', () => {
      Swal.close();
      if (opcion === 0) {
        this.serviceItemsCondimentos.Delete(ItemCondimentoId).then(data => {
          this.DatosDetalleItem = this.DatosDetalleItem.filter((object: IItemsCondimentos) => object.ItemCondimentoId !== ItemCondimentoId);
          if (this.DatosDetalleItem.length == 0) {
            this.validatorCondimento = false;
          } else {
            this.validatorCondimento = true;
          }
          // this.presentToastDelete();
        }).catch(error => {
          // this.presentToastError();
        });
      } else {

      }

    })
    let btn2 = document.getElementById('btnGiveOptionsCancel');
    btn2.addEventListener('click', () => {
      Swal.close();
    })
  }

}
