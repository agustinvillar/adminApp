import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'mat-input-hour',
  templateUrl: 'mat-input-hour.html',
})
export class MatInputHourComponent {
  availableHours: { text: string; value: string }[];

  @Input() value: string;
  @Input() fromHour: number = 0;
  @Input() toHour: number = 23;
  @Input() disabled: boolean = false;
  @Input() intervals: string[] = ['00', '15', '30', '45'];
  @Output() setHour = new EventEmitter<string>();

  constructor() {
    this.availableHours = this.fillHours(this.fromHour, this.toHour);
  }

  fillHours(from: number, to: number): { text: string; value: string }[] {
    let hours = [];
    for (let i = from; i <= to; i++) {
      this.intervals.forEach((interval) => {
        const hour = ('0' + i).slice(-2);
        const hourMinute = `${hour}:${interval}`;
        hours.push({ text: hourMinute, value: hourMinute });
      });
    }
    return hours;
  }

  emit() {
    this.setHour.emit(this.value);
  }
}
