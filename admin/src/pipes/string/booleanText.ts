import { Pipe, PipeTransform, Injectable } from '@angular/core';

@Pipe({
  name: 'booleanText',
})
@Injectable()
export class BooleanTextPipe implements PipeTransform {

  transform(value: boolean): any {
    return value ? 'Si' : 'No';
  }
}
