import { Component, Input } from '@angular/core';
import { ImageStorage } from '../../models/imageStorage';
import { CommonCodeProvider } from '../../providers/common-code/common-code';
import { DEFAULT_ITEM_THUMB, SIZE_IMG } from '../../providers/constants';
import { StorageProvider } from '../../providers/storage/storage';
import { Locals } from '../../app/enums';

@Component({
  selector: 'resizableImage',
  templateUrl: 'resizableImage.html'
})
export class ResizableImageComponent {
  @Input('src') imgUrl: string;
  @Input('size') size: number = SIZE_IMG;
  @Input('folder') mainFolder: string = 'images';
  @Input('class') class: string = '';
  @Input('alt') alt: string = '';
  @Input('imageViewer') imageViewer: boolean = false;
  public src: string = '';
  public assets: ImageStorage[] = [];
  public cache: ImageStorage;
  constructor(
      public commonCodeProvider: CommonCodeProvider,
      public storageProvider: StorageProvider
  ) {}
  async ngOnInit() {
      if (this.storageProvider.get(Locals.IMAGES)) {
          this.assets = JSON.parse(this.storageProvider.get(Locals.IMAGES));
      }
      this.cache = this.assets.filter((item) => item.name == this.imgUrl && item.size == this.size ? item : false)[0]
      if (this.cache) {
          this.src = this.cache.url;
      } else {
          await this.downloadImg();
      }
      var img = new Image();
      img.src = this.src;
  }
  async downloadImg() {
      this.src = await this.commonCodeProvider.getResizedImg(this.imgUrl, this.size);
      if (this.src) {
          this.assets.push({
              name: this.imgUrl,
              size: this.size,
              url: this.src
          });
          this.storageProvider.set(Locals.IMAGES, JSON.stringify(this.assets));
      }
  }
  handleImgError(ev) {
      let source = ev.srcElement;
      source.src = DEFAULT_ITEM_THUMB;
  }
}