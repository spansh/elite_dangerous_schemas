const path = require('path');
const { expect, use } = require('chai');
const matchApiSchema = require('api-contract-validator').chaiPlugin;

// API definitions path
const apiDefinitionsPath = path.join(__dirname, '../api.openapi.json');

// add as chai plugin
use(matchApiSchema({ apiDefinitionsPath }));

const routePlannerPaths = [
  '/api/route',
  '/api/tourist/route',
  '/api/search/tourist/route/saved-search',
  '/api/riches/route',
  '/api/exobiology/route',
  '/api/trade/route',
  '/api/trade/loops',
  '/api/trade/enroute',
  '/api/fleetcarrier/route',
  '/api/colonisation/route',
  '/api/generic/route',
  '/api/engineer/route'
];
const tradeRouteJob = '/api/results/F0B14F22-F265-11F1-99E0-ECEFFC153FF4';

// Saved API responses, for what the live API can't be relied on to give in test/api.cjs: fields that come and go,
// and routes, which would be queued on every run. A fixture marked fails must not pass.
const fixtures = [
  {
    // power_conflict_progress: only while powers are fighting over the system
    file: 'system_power_conflict.json',
    method: 'get',
    path: '/api/system/44870666611',
    check: (data) => expect(data.record).to.have.property('power_conflict_progress').that.is.not.empty
  },
  ...routePlannerPaths.map((path) => ({
    file: 'route_queued.json',
    method: 'post',
    path,
    status: 202
  })),
  {
    file: 'results_queued.json',
    method: 'get',
    path: tradeRouteJob,
    status: 202
  },
  {
    // Fields without a value left out, and a fleet carrier as carriers=1 gives
    file: 'station_lookup.json',
    method: 'get',
    path: '/api/stations',
    check: (data) => expect(data.map((station) => station.type)).to.include('Drake-Class Carrier')
  },
  {
    // Entries must have the fields every station has
    file: 'station_lookup_names_only.json',
    method: 'get',
    path: '/api/stations',
    fails: true
  },
  {
    // A field without a value is left out, not null
    file: 'station_lookup_null.json',
    method: 'get',
    path: '/api/stations',
    fails: true
  },
  {
    // Fields whose entries can be counted
    file: 'systems_searchable_fields.json',
    method: 'get',
    path: '/api/systems/searchable_fields',
    check: (data) => {
      const countable = (name) => {
        const subfields = data.fields.find((field) => field.field === name).subfields
        return Object.keys(subfields).filter((subfield) => subfields[subfield].countable)
      }
      expect(countable('bodies')).to.have.members(['type', 'subtype'])
      expect(countable('stations')).to.have.members(['type', 'controlling_minor_faction_state', 'services'])
    }
  },
  {
    file: 'results_trade_route.json',
    method: 'get',
    path: tradeRouteJob,
    check: (data) => expect(data.result).to.not.be.empty
  }
];

for (const fixture of fixtures) {
  const status = fixture.status ?? 200;
  const outcome = fixture.fails ? 'fails' : 'passes';
  it(`${fixture.method.toUpperCase()} ${fixture.path} (${status} saved in ${fixture.file}) ${outcome} OpenAPI check`, () => {
    const data = require(path.join(__dirname, 'fixtures', fixture.file));
    // The response must still have what it's here to test
    if (fixture.check) {
      fixture.check(data);
    }
    // Shaped like an axios response, as test/api.cjs checks
    const response = {
      status,
      headers: { 'content-type': 'application/json' },
      data,
      config: { method: fixture.method },
      request: { path: fixture.path }
    };
    if (fixture.fails) {
      expect(response).to.not.matchApiSchema();
    } else {
      expect(response).to.have.status(status).and.to.matchApiSchema();
    }
  });
}
