import { Component, ViewChild } from '@angular/core';
import firebase from 'firebase';
import {
  Events,
  IonicPage,
  ModalController,
  NavController,
  NavParams,
} from 'ionic-angular';
import { DragulaService } from 'ng2-dragula';
import { FileUploader } from 'ng2-file-upload';
import swal from 'sweetalert2';
import { MultiFileUploadComponent } from '../../components/multi-file-upload/multi-file-upload';
import { Store } from '../../models/store';
import { GeneralProvider } from '../../providers/API/general/general';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { LogProvider } from '../../providers/log/log';
import { StoreProvider } from '../../providers/store/store';
import { UserProvider } from '../../providers/user/user';

@IonicPage()
@Component({
  selector: 'page-photo-resto-upload',
  templateUrl: 'photo-resto-upload.html',
})
export class PhotoRestoUploadPage {
  public uploader: FileUploader = new FileUploader({});
  public hasBaseDropZoneOver: boolean = false;
  public photoArray: any;
  public store: Store;
  public counter: number = 0;
  modalEdit;
  @ViewChild(MultiFileUploadComponent) fileField: MultiFileUploadComponent;

  constructor(
    public navCtrl: NavController,
    public navParams: NavParams,
    public storeProvider: StoreProvider,
    private drag: DragulaService,
    private commonCodeProvider: CommonCodeProvider,
    private logProvider: LogProvider,
    private userProvider: UserProvider,
    private generalProvider: GeneralProvider,
    private modalCtrl: ModalController,
    public events: Events
  ) {
    this.store = storeProvider.getCurrent();
    this.photoArray = [];
    if (!this.store.photos) {
      this.store.photos = [];
    }
    for (let photo of this.store.photos) {
      this.photoArray.push({
        photoUrl: photo,
        checked: false,
      });
    }

    this.drag.drop().subscribe((val) => {
      console.log(val);
      this.onDrop(val.target);
    });
  }

  onDrop(val: any): void {
    this.photoArray = [];

    val.childNodes.forEach((item) => {
      if (item.id !== undefined) {
        console.log('itemid', item.id);
        this.photoArray.push({ checked: false, photoUrl: item.id });
      }
    });
    this.store.photos = [];
    this.photoArray.forEach((photo) => {
      console.log('photourl', photo.photoUrl);
      this.store.photos.push(photo.photoUrl);
    });
    this.storeProvider.updatePhotos(this.store);
  }

  updateCheck(photo) {
    photo.checked = !photo.checked;
    if (photo.checked) {
      this.counter++;
    } else {
      this.counter--;
    }
  }

  updateCheckCheck(photo) {
    if (photo.checked) {
      this.counter++;
    } else {
      this.counter--;
    }
  }

  deletePhoto() {
    for (let i = 0; i < this.photoArray.length; i++) {
      if (this.photoArray[i].checked) {
        this.storeProvider.removePhoto(this.photoArray[i].photoUrl);
        swal({
          title: 'Eliminacion con exito!',
          type: 'success',
        });
        this.counter--;
      }
    }
    this.photoArray = this.photoArray.filter((photo) => {
      return !photo.checked;
    });
  }

  upload() {
    let files = this.fileField.getFiles();
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.type == 'image/jpeg' || file.type == 'image/png') {
        const fileName = this.commonCodeProvider.cleanFileName(file.name);
        let imgId = new Date().getTime();
        let path = '/images/' + imgId + fileName;
        let storageRef = firebase.storage().ref(path);
        storageRef.put(file.rawFile).then((snapshot) => {
          this.store.photos.push(snapshot.downloadURL);
          this.photoArray.push({
            photoUrl: snapshot.downloadURL,
            checked: false,
            imgId: imgId,
          });
          this.storeProvider.updatePhotos(this.store);
          this.logProvider.addError({
            newStore: this.store,
            storeId: this.store.id,
            userMail: this.userProvider.getCurrentUser().email,
            timeStamp: new Date(),
            page: 'multi-file-upload',
            time: this.generalProvider
              .getCalculatedTime()
              .format('YYYY-MM-DD HH:mm'),
          });
        });
      } else {
        swal({
          title: 'Eror al subir imagenes',
          titleText:
            'Asegurese de que el formato de la imagen es adecuado, solo se pueden subir archivos JPG o PNG',
          type: 'error',
        });
      }
    }
    swal({
      title: 'Subida con éxito!',
      type: 'success',
    });
    this.events.publish('images-uploaded');
  }
}
