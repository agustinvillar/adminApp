import { Component, Input } from '@angular/core';
import { CommonCodeProvider } from '../../providers/common-code/common-code';

@Component({
  selector: 'resizableImage',
  templateUrl: 'resizableImage.html'
})
export class ResizableImageComponent {
  @Input('src') imgUrl: string;
  @Input('size') size: number;
  @Input('folder') mainFolder: string = 'images';
  @Input('class') class: string = '';
  @Input('alt') alt: string = '';

  constructor(public commonCodeProvider: CommonCodeProvider) {}

  getResizedImg() {
    return this.commonCodeProvider.getResizedImg(this.imgUrl, this.size, this.mainFolder);
  }

  handleImgError(ev) {
    let source = ev.srcElement;
    source.src = this.imgUrl;
  }
}
