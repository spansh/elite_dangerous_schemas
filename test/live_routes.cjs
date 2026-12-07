const path = require('path');
const axios = require("axios");
const { expect, use } = require('chai');
const matchApiSchema = require('api-contract-validator').chaiPlugin;

const apiDefinitionsPath = path.join(__dirname, '../api.openapi.json');
use(matchApiSchema({ apiDefinitionsPath }));

// Queues real routes on the live site, so only runs when asked for
const QUEUE_ROUTES = process.env.SPANSH_QUEUE_ROUTES === '1';
const SITE = 'https://spansh.co.uk';
const POLL_INTERVAL_MS = 2000;
const RESULT_WAIT_MS = 120000;
const RESULT_WAIT_MARGIN_MS = 30000;

const STAR_HOP_DISTANCE = 20;
const ABRAHAM_LINCOLN_MARKET_ID = 128016896;
const JAMESON_MEMORIAL_MARKET_ID = 128666762;
const ship = {
  base_mass: 400,
  optimal_mass: 1800,
  tank_size: 32,
  internal_tank_size: 0.5,
  max_fuel_per_jump: 8,
  fuel_multiplier: 0.012,
  fuel_power: 2.45
};
// The ten systems nearest Sol, for the tourist route over a saved search
const nearSolSearch = {
  filters: { distance: { min: '0', max: '10' } },
  reference_system: 'Sol',
  sort: [{ distance: { direction: 'asc' } }],
  size: 10,
  page: 0
};

const routes = [
  { path: '/api/route', form: { from: 'Sol', to: 'Alpha Centauri', range: STAR_HOP_DISTANCE } },
  { path: '/api/tourist/route', form: { source: 'Sol', destination: ['Alpha Centauri', "Barnard's Star"], range: STAR_HOP_DISTANCE } },
  { path: '/api/search/tourist/route/{guid}', form: { source: 'Sol', range: STAR_HOP_DISTANCE } },
  { path: '/api/riches/route', form: { from: 'Sol', range: 30, radius: 25, max_results: 5 } },
  { path: '/api/exobiology/route', form: { from: 'Sol', range: 30, radius: 25, max_results: 5 } },
  { path: '/api/trade/route', form: { starting_market_id: ABRAHAM_LINCOLN_MARKET_ID, max_hops: 1 } },
  { path: '/api/trade/loops', form: { near_market_id: ABRAHAM_LINCOLN_MARKET_ID, within: STAR_HOP_DISTANCE } },
  { path: '/api/trade/enroute', form: { starting_market_id: ABRAHAM_LINCOLN_MARKET_ID, ending_market_id: JAMESON_MEMORIAL_MARKET_ID } },
  { path: '/api/fleetcarrier/route', form: { source_system: 'Sol', destination_systems: ['Alpha Centauri'] } },
  { path: '/api/colonisation/route', form: { destination_system: 'Alpha Centauri' } },
  { path: '/api/generic/route', form: { source_system: 'Sol', destination_system: 'Alpha Centauri', ...ship } },
  {
    path: '/api/engineer/route',
    json: { source: 'Sol', blueprints: [{ item: 'int_hyperdrive_size5_class5', blueprint: 'fsd_longrange', grade: 5 }] }
  }
];

function formBody(form) {
  const body = new URLSearchParams();
  for (const [name, value] of Object.entries(form)) {
    for (const each of [value].flat()) {
      body.append(name, each);
    }
  }
  return body;
}

function sleep(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

async function request(method, url, data) {
  return axios({ method, url: `${SITE}${url}`, data, validateStatus: () => true });
}

// The job's results once it has finished, checking each answer on the way
async function finishedResults(job) {
  const deadline = Date.now() + RESULT_WAIT_MS;
  for (;;) {
    const response = await request('get', `/api/results/${job}`);
    expect(response).to.matchApiSchema();
    if (response.status !== 202 || Date.now() > deadline) {
      return response;
    }
    await sleep(POLL_INTERVAL_MS);
  }
}

describe('routes queued on the live site (set SPANSH_QUEUE_ROUTES=1 to run)', function () {
  this.timeout(RESULT_WAIT_MS + RESULT_WAIT_MARGIN_MS);
  let savedSearch;

  before(async function () {
    if (!QUEUE_ROUTES) {
      this.skip();
    }
    const response = await request('post', '/api/systems/search/save', nearSolSearch);
    savedSearch = response.data.search_reference;
    expect(savedSearch, 'saved search').to.be.a('string');
  });

  for (const route of routes) {
    it(`POST ${route.path} queues a route whose results pass OpenAPI check`, async () => {
      const url = route.path.replace('{guid}', savedSearch);
      const queued = await request('post', url, route.json ?? formBody(route.form));
      expect(queued).to.have.status(202).and.to.matchApiSchema();

      const results = await finishedResults(queued.data.job);
      expect(results, JSON.stringify(results.data).slice(0, 500)).to.have.status(200);
      expect(results.data.result).to.not.be.empty;
    });
  }
});
