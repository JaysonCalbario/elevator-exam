import express from 'express';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import Elevator from '../elevator.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(express.json());

const REQUIRED_PERSON_FIELDS = ['name', 'currentFloor', 'dropOffFloor'];
const DEFAULT_PORT = 3334;

let nextId = 1;
const store = {
  requests: [],
  riders: [],
  elevator: { currentFloor: 0, stops: 0, floorsTraversed: 0 },
};

function ensureId(obj) {
  if (obj.id == null) obj.id = nextId++;
  return obj;
}

function hasRequiredFields(body) {
  return REQUIRED_PERSON_FIELDS.every((key) => body[key] != null);
}

function findById(collection, id) {
  return collection.find((x) => String(x.id) === id);
}

function findIndexById(collection, id) {
  return collection.findIndex((x) => String(x.id) === id);
}

function createPersonBody(body) {
  return {
    name: body.name,
    currentFloor: body.currentFloor,
    dropOffFloor: body.dropOffFloor,
  };
}

function sendNotFound(res) {
  res.status(404).json({ error: 'Not found' });
}

function sendBadRequest(res, message = 'name, currentFloor, dropOffFloor required') {
  res.status(400).json({ error: message });
}

app.get('/api/requests', (req, res) => {
  res.json(store.requests);
});

app.post('/api/requests', (req, res) => {
  if (!hasRequiredFields(req.body)) {
    return sendBadRequest(res);
  }
  const request = ensureId(createPersonBody(req.body));
  store.requests.push(request);
  res.status(201).json(request);
});

app.get('/api/requests/:id', (req, res) => {
  const request = findById(store.requests, req.params.id);
  if (!request) return sendNotFound(res);
  res.json(request);
});

app.put('/api/requests/:id', (req, res) => {
  const i = findIndexById(store.requests, req.params.id);
  if (i === -1) return sendNotFound(res);
  const r = store.requests[i];
  const { name, currentFloor, dropOffFloor } = req.body;
  if (name != null) r.name = name;
  if (currentFloor != null) r.currentFloor = currentFloor;
  if (dropOffFloor != null) r.dropOffFloor = dropOffFloor;
  res.json(r);
});

app.delete('/api/requests/:id', (req, res) => {
  const i = findIndexById(store.requests, req.params.id);
  if (i === -1) return sendNotFound(res);
  store.requests.splice(i, 1);
  res.status(204).end();
});

app.get('/api/riders', (req, res) => {
  res.json(store.riders);
});

app.post('/api/riders', (req, res) => {
  if (!hasRequiredFields(req.body)) {
    return sendBadRequest(res);
  }
  const rider = ensureId(createPersonBody(req.body));
  store.riders.push(rider);
  res.status(201).json(rider);
});

app.get('/api/riders/:id', (req, res) => {
  const rider = findById(store.riders, req.params.id);
  if (!rider) return sendNotFound(res);
  res.json(rider);
});

app.delete('/api/riders/:id', (req, res) => {
  const i = findIndexById(store.riders, req.params.id);
  if (i === -1) return sendNotFound(res);
  store.riders.splice(i, 1);
  res.status(204).end();
});

app.get('/api/elevator', (req, res) => {
  res.json({
    elevator: store.elevator,
    requests: store.requests,
    riders: store.riders,
  });
});

app.post('/api/elevator/dispatch', (req, res) => {
  const e = new Elevator();
  e.currentFloor = store.elevator.currentFloor;
  e.stops = store.elevator.stops;
  e.floorsTraversed = store.elevator.floorsTraversed;
  e.requests = [...store.requests];
  e.riders = [...store.riders];
  e.dispatch();
  store.requests = e.requests;
  store.riders = e.riders;
  store.elevator = {
    currentFloor: e.currentFloor,
    stops: e.stops,
    floorsTraversed: e.floorsTraversed,
  };
  res.json({
    elevator: store.elevator,
    requests: store.requests,
    riders: store.riders,
  });
});

app.post('/api/elevator/reset', (req, res) => {
  store.requests = [];
  store.riders = [];
  store.elevator = { currentFloor: 0, stops: 0, floorsTraversed: 0 };
  res.json(store.elevator);
});

app.use(express.static(join(__dirname, '..')));

const PORT = process.env.PORT || DEFAULT_PORT;
app.listen(PORT, () => {
  console.log(`Elevator API at http://localhost:${PORT}`);
});
