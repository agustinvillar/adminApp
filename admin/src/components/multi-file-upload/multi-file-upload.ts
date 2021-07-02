import { Component, ViewChild } from '@angular/core';
import {
  Events,
  ModalController,
  PopoverController,
  ViewController,
} from 'ionic-angular';
import { FileLikeObject, FileUploader } from 'ng2-file-upload';
import { Store } from '../../models/store';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { LogProvider } from '../../providers/log/log';
import { ADMIN_PAGES } from '../../providers/pages';
import { UserProvider } from '../../providers/user/user';

@Component({
  selector: 'app-multi-file-upload',
  templateUrl: 'multi-file-upload.html',
})
export class MultiFileUploadComponent {
  public uploader: FileUploader = new FileUploader({});
  public hasBaseDropZoneOver: boolean = false;
  public photoArray: any;
  public store: Store;
  public counter: number = 0;
  @ViewChild(MultiFileUploadComponent) fileField: MultiFileUploadComponent;

  constructor(
    public popoverCtrl: PopoverController,
    public modalCtrl: ModalController,
    public viewCtrl: ViewController,
    public logProvider: LogProvider,
    public userProvider: UserProvider,
    public commonCodeProvider: CommonCodeProvider,
    public events: Events
  ) {
    this.events.subscribe('images-uploaded', () => {
      this.uploader.queue = [];
    });
  }

  getFiles(): FileLikeObject[] {
    return this.uploader.queue.map((fileItem) => {
      return fileItem.file;
    });
  }

  fileOverBase(ev): void {
    this.hasBaseDropZoneOver = ev;
  }

  reorderFiles(reorderEvent: CustomEvent): void {
    let element = this.uploader.queue.splice(reorderEvent.detail.from, 1)[0];
    this.uploader.queue.splice(reorderEvent.detail.to, 0, element);
  }

  editImage(file, index) {
    let modalEdit = this.modalCtrl.create(
      ADMIN_PAGES.IMG_CROPPER_PAGE,
      { img: file },
      { enableBackdropDismiss: false }
    );
    modalEdit.present();
    modalEdit.onDidDismiss((data) => {
      this.uploader.queue[index].file = data;
    });
  }
}
