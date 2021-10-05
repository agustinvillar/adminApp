import { Component } from '@angular/core';
import {
  IonicPage,
  NavController,
  NavParams,
  ViewController
} from 'ionic-angular';
import Swal from 'sweetalert2';
import { User } from '../../models/user';
import { LoadingProvider } from '../../providers/loading/loading';
import { UserProvider } from '../../providers/user/user';

@IonicPage()
@Component({
  selector: 'page-modalusertype',
  templateUrl: 'modalusertype.html',
})
export class ModalusertypePage {
  user: User;
  newUserType: string;

  constructor(
    public navCtrl: NavController,
    public navParams: NavParams,
    private userProvider: UserProvider,
    private loadingProvider: LoadingProvider,
    private viewCtrl: ViewController
  ) {}

  ionViewDidLoad() {
    this.user = this.navParams.get('user');
  }

  updateUserType() {
    if (!this.newUserType) {
      return Swal({
        heightAuto: false,
        title: 'Error',
        text: 'Para continuar, seleccione un tipo de usuario',
        type: 'error',
      });
    }
    this.loadingProvider.present('cambiando...');
    this.userProvider
      .updateUserType(this.user.email, this.newUserType)
      .then(() => {
        Swal({
          heightAuto: false,
          title: 'Exito',
          text: 'Tipo de usuario cambiado correctamente',
          type: 'success',
        });
        this.loadingProvider.dismiss();
      })
      .catch((err) => {
        console.error(err);
        Swal({
          heightAuto: false,
          title: 'Error',
          text: 'Ha ocurrido un error al cambiar el tipo de usuario, intente mas tarde',
          type: 'error',
        });
        this.loadingProvider.dismiss();
      });
  }

  dismiss() {
    this.viewCtrl.dismiss();
  }
}
