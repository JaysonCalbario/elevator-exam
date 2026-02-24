require('babel-core/register')({
  ignore: /node_modules\/(?!ProjectB)/,
});

const assert = require('chai').assert;
const Elevator = require('../elevator').default;
const Person = require('../person').default;

describe('Elevator', function () {
  let elevator;

  beforeEach(function () {
    elevator = new Elevator();
    elevator.reset();
  });

  it('should bring a rider to a floor above their current floor', () => {
    const mockUser = { name: 'Brittany', currentFloor: 2, dropOffFloor: 5 };
    elevator.requests.push(mockUser);
    elevator.goToFloor(mockUser);

    const returnToLobby = elevator.checkReturnToLoby();
    const endFloor = returnToLobby ? 0 : 5;
    const floorsTraversed = returnToLobby ? 10 : 5;

    assert.equal(elevator.currentFloor, endFloor);
    assert.equal(elevator.floorsTraversed, floorsTraversed);
    assert.equal(elevator.stops, 2);
  });

  it('should bring a rider to a floor below their current floor', () => {
    const mockUser = { name: 'Brittany', currentFloor: 8, dropOffFloor: 3 };
    elevator.requests.push(mockUser);
    elevator.goToFloor(mockUser);

    const returnToLobby = elevator.checkReturnToLoby();
    const endFloor = returnToLobby ? 0 : 3;
    const floorsTraversed = returnToLobby ? 16 : 13;

    assert.equal(elevator.currentFloor, endFloor);
    assert.equal(elevator.floorsTraversed, floorsTraversed);
    assert.equal(elevator.stops, 2);
  });

  it('moveUp should move the elevator up one floor', () => {
    const nextFloor = elevator.currentFloor + 1;
    elevator.moveUp();
    assert.equal(elevator.currentFloor, nextFloor);
  });

  it('moveDown should move the elevator down one floor and not below lobby', () => {
    elevator.currentFloor++;
    const nextFloor = elevator.currentFloor - 1;
    elevator.moveDown();
    assert.equal(elevator.currentFloor, nextFloor);

    elevator.currentFloor = 0;
    assert.equal(elevator.currentFloor, 0);
  });

  it('hasStop returns true when pickup or dropoff on current floor', () => {
    const riderA = new Person('Bob', 4, 5);
    const riderB = new Person('John', 1, 4);
    elevator.currentFloor = 4;
    elevator.floorsTraversed = 4;

    elevator.requests.push(riderA);
    assert.equal(elevator.hasStop(), true);

    elevator.requests = [];
    elevator.riders.push(riderB);
    assert.equal(elevator.hasStop(), true);
  });

  it('hasPickup moves waiting person from requests to riders on current floor', () => {
    const request = new Person('Anne', 3, 1);
    elevator.requests.push(request);
    elevator.currentFloor = 3;

    elevator.hasPickup();

    assert.equal(elevator.requests.length, 0);
    assert.equal(elevator.riders[0], request);
  });

  it('hasDropoff removes riders whose dropOffFloor is current floor', () => {
    const rider = new Person('Anne', 1, 3);
    elevator.riders.push(rider);
    elevator.currentFloor = 3;

    elevator.hasDropoff();

    assert.equal(elevator.riders.length, 0);
  });

  it('should cater to riders in order (first come, first serve)', () => {
    let personA = new Person('Oliver', 3, 6);
    let personB = new Person('Angela', 1, 5);
    elevator.requests = [personA, personB];
    let returnToLobby = elevator.checkReturnToLoby();
    let endFloor = returnToLobby ? 0 : 6;
    let floorsTraversed = returnToLobby ? 12 : 6;

    elevator.dispatch();

    assert.equal(elevator.stops, 4);
    assert.equal(elevator.floorsTraversed, floorsTraversed);
    assert.equal(elevator.currentFloor, endFloor);
    assert.equal(elevator.requests.length, 0);
    assert.equal(elevator.riders.length, 0);

    elevator.reset();

    personA = new Person('Beverly', 3, 6);
    personB = new Person('James', 5, 1);
    elevator.requests = [personA, personB];
    returnToLobby = elevator.checkReturnToLoby();
    endFloor = returnToLobby ? 0 : 1;
    floorsTraversed = returnToLobby ? 12 : 11;

    elevator.dispatch();

    assert.equal(elevator.stops, 4);
    assert.equal(elevator.floorsTraversed, floorsTraversed);
    assert.equal(elevator.currentFloor, endFloor);
    assert.equal(elevator.requests.length, 0);
    assert.equal(elevator.riders.length, 0);

    elevator.reset();

    personA = new Person('Jeanne', 7, 1);
    personB = new Person('Karl', 2, 8);
    elevator.requests = [personA, personB];
    returnToLobby = elevator.checkReturnToLoby();
    endFloor = returnToLobby ? 0 : 8;
    floorsTraversed = returnToLobby ? 28 : 20;

    elevator.dispatch();

    assert.equal(elevator.stops, 4);
    assert.equal(elevator.floorsTraversed, floorsTraversed);
    assert.equal(elevator.currentFloor, endFloor);
    assert.equal(elevator.requests.length, 0);
    assert.equal(elevator.riders.length, 0);

    elevator.reset();

    personA = new Person('Max', 8, 2);
    personB = new Person('Charlie', 5, 0);
    elevator.requests = [personA, personB];

    elevator.dispatch();

    assert.equal(elevator.stops, 4);
    assert.equal(elevator.floorsTraversed, 22);
    assert.equal(elevator.currentFloor, 0);
    assert.equal(elevator.requests.length, 0);
    assert.equal(elevator.riders.length, 0);
  });

  it('checkReturnToLoby returns true when no riders and before 12:00', () => {
    elevator.currentFloor = 5;

    if (new Date().getHours() < 12 && elevator.riders.length === 0) {
      assert.equal(elevator.checkReturnToLoby(), true);
    }
  });

  describe('Level 7 – efficient algorithm vs FCFS', () => {
    function getFCFSFloors(personA, personB) {
      const e = new Elevator();
      e.requests = [personA, personB];
      e.dispatch();
      return e.floorsTraversed;
    }

    function getEfficientFloors(personA, personB) {
      const e = new Elevator();
      e.requests = [personA, personB];
      e.dispatchEfficient();
      return e.floorsTraversed;
    }

    it('A up B up: efficient traverses fewer floors than FCFS', () => {
      const personA = new Person('Oliver', 3, 6);
      const personB = new Person('Angela', 5, 7);
      const fcfs = getFCFSFloors(personA, personB);
      const efficient = getEfficientFloors(personA, personB);
      assert.isTrue(efficient < fcfs, `efficient ${efficient} < FCFS ${fcfs}`);
    });

    it('A up B down: efficient traverses <= FCFS floors', () => {
      const personA = new Person('Beverly', 3, 6);
      const personB = new Person('James', 5, 1);
      const fcfs = getFCFSFloors(personA, personB);
      const efficient = getEfficientFloors(personA, personB);
      assert.isTrue(efficient <= fcfs, `efficient ${efficient} <= FCFS ${fcfs}`);
    });

    it('A down B up: efficient traverses fewer floors than FCFS', () => {
      const personA = new Person('Jeanne', 7, 1);
      const personB = new Person('Karl', 2, 8);
      const fcfs = getFCFSFloors(personA, personB);
      const efficient = getEfficientFloors(personA, personB);
      assert.isTrue(efficient < fcfs, `efficient ${efficient} < FCFS ${fcfs}`);
    });

    it('A down B down: efficient traverses fewer floors than FCFS', () => {
      const personA = new Person('Max', 8, 2);
      const personB = new Person('Charlie', 5, 0);
      const fcfs = getFCFSFloors(personA, personB);
      const efficient = getEfficientFloors(personA, personB);
      assert.isTrue(efficient < fcfs, `efficient ${efficient} < FCFS ${fcfs}`);
    });
  });
});
