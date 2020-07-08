import { Injectable } from '@angular/core';
import { CommonCodeProvider } from '../common-code/common-code';
import { Events } from 'ionic-angular';
const MINUTE = 1000;
const SIXTY = 60;
const MINUTE_INTERVAL = MINUTE * SIXTY;
const HOUR_INTERVAL = MINUTE * SIXTY * SIXTY ;


@Injectable()
export class IntervalsProvider {

  constructor(public commonCodeProvider: CommonCodeProvider, public events: Events) {

  }

  init() {
    this.minuteInterval();
    this.hourInterval();
  }

  minuteInterval() {
    this.commonCodeProvider.setInterval(() => {
      this.events.publish("IntervalOneMinute");
    },  MINUTE_INTERVAL);
  }

  hourInterval() {
    this.commonCodeProvider.setInterval(() => {
      this.events.publish("IntervalOneHour");
    },  HOUR_INTERVAL);
  }



}
