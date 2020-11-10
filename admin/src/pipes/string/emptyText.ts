import { Pipe, PipeTransform, Injectable } from '@angular/core';

@Pipe({
  name: 'emptyText',
})
@Injectable()
export class EmptyTextPipe implements PipeTransform {

  transform(text: string): any {
    return text ? text : '-';
  }
}
