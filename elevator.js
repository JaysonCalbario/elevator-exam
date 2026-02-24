const LOBBY_FLOOR = 0;
const NOON_HOUR = 12;

export default class Elevator {
  constructor() {
    this.currentFloor = LOBBY_FLOOR;
    this.stops = 0;
    this.floorsTraversed = 0;
    this.requests = [];
    this.riders = [];
  }

  dispatch() {
    this.requests.forEach((request) => {
      if (this.riders.length || this.requests.length) {
        this.goToFloor(request);
      }
    });
  }

  goToFloor(person) {
    this._moveToFloor(person.currentFloor);
    this._moveToFloor(person.dropOffFloor);
    if (this.checkReturnToLoby()) {
      this.returnToLoby();
    }
  }

  _moveToFloor(targetFloor) {
    while (this.currentFloor < targetFloor) {
      this.moveUp();
      this.hasPickup();
      this.hasDropoff();
    }
    while (this.currentFloor > targetFloor) {
      this.moveDown();
      this.hasPickup();
      this.hasDropoff();
    }
  }

  moveUp() {
    this.currentFloor++;
    this.floorsTraversed++;
    if (this.hasStop()) this.stops++;
    if (this._stepCallback) this._stepCallback();
  }

  moveDown() {
    if (this.currentFloor > LOBBY_FLOOR) {
      this.currentFloor--;
      this.floorsTraversed++;
      if (this.hasStop()) this.stops++;
      if (this._stepCallback) this._stepCallback();
    }
  }

  hasStop() {
    const hasPickupHere = this.requests.some((p) => p.currentFloor === this.currentFloor);
    const hasDropoffHere = this.riders.some((p) => p.dropOffFloor === this.currentFloor);
    return hasPickupHere || hasDropoffHere;
  }

  hasPickup() {
    const toPickUp = this.requests.filter((p) => p.currentFloor === this.currentFloor);
    toPickUp.forEach((p) => this.riders.push(p));
    this.requests = this.requests.filter((p) => p.currentFloor !== this.currentFloor);
  }

  hasDropoff() {
    this.riders = this.riders.filter((p) => p.dropOffFloor !== this.currentFloor);
  }

  checkReturnToLoby() {
    return this.riders.length === 0 && new Date().getHours() < NOON_HOUR;
  }

  returnToLoby() {
    while (this.currentFloor > LOBBY_FLOOR) {
      this.moveDown();
    }
  }

  dispatchEfficient() {
    const allRequests = [...this.requests];
    const goingUp = allRequests.filter((p) => p.currentFloor < p.dropOffFloor);
    const goingDown = allRequests.filter((p) => p.currentFloor > p.dropOffFloor);

    if (goingUp.length > 0) {
      this._runDirection(goingUp, true);
    }
    if (goingDown.length > 0) {
      this._runDirection(goingDown, false);
    }

    this.requests = [];
    if (this.checkReturnToLoby()) this.returnToLoby();
  }

  _runDirection(people, ascending) {
    const floors = [...new Set(people.flatMap((p) => [p.currentFloor, p.dropOffFloor]))].sort(
      (a, b) => (ascending ? a - b : b - a)
    );
    this.requests = people;
    this.riders = [];

    for (const target of floors) {
      if (ascending && target < this.currentFloor) continue;
      if (!ascending && target > this.currentFloor) continue;
      this._moveToFloor(target);
      this.hasPickup();
      this.hasDropoff();
    }
  }

  reset() {
    this.currentFloor = LOBBY_FLOOR;
    this.stops = 0;
    this.floorsTraversed = 0;
    this.requests = [];
    this.riders = [];
  }
}
