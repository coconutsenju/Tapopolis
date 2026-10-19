// One immediate hit, then a steady two hits per second. Frame stalls never
// produce a burst of delayed hits; losing focus requires a fresh press.
export class HoldService {
 private pressed=false;private next=0;
 constructor(private interval=500){}
 begin(now:number){this.pressed=true;this.next=now+this.interval;}
 stop(){this.pressed=false;}
 step(now:number,allowed:boolean){if(!allowed){this.stop();return false;}if(!this.pressed||now<this.next)return false;this.next=now+this.interval;return true;}
 get active(){return this.pressed;}
}
