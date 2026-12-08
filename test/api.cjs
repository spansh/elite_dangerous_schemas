const path = require('path');
const axios = require("axios");
const { expect, use } = require('chai');
const matchApiSchema = require('api-contract-validator').chaiPlugin;

// API definitions path
const apiDefinitionsPath = path.join(__dirname, '../api.openapi.json'); 


// add as chai plugin
use(matchApiSchema({ apiDefinitionsPath }));

const requests = [
    {
      resultKey: 'system',
      attributes: {
        name: 'Sol',
      },
      method: 'get',
      path: '/api/dump/10477373803'
    },
    {
      resultKey: 'record',
      attributes: {
        name: 'Sol',
      },
      method: 'get',
      path: '/api/system/10477373803'
    },
    {
      resultKey: 'record',
      attributes: {
        name: 'Sol',
      },
      method: 'get',
      path: '/api/body/10477373803'
    },
    {
      resultKey: 'record',
      attributes: {
        name: 'Fuelum A 8 e',
      },
      method: 'get',
      path: '/api/body/828667363158102746'
    },
    {
      resultKey: 'record',
      attributes: {
        name: 'Jameson Memorial',
      },
      method: 'get',
      path: '/api/station/128666762'
    },
    {
      // nearest_populated_distance
      resultKey: 'record',
      attributes: {
        name: 'Gloaduae IK-A d1',
      },
      method: 'get',
      path: '/api/system/44770561795'
    },
    {
      // genuses
      resultKey: 'record',
      attributes: {
        name: 'Plua Thua NY-R e4-0 B 10 b',
      },
      method: 'get',
      path: '/api/body/900719927158146092'
    },
    {
      // body_has_atmosphere
      resultKey: 'record',
      attributes: {
        name: "Zel'dovich Hub",
      },
      method: 'get',
      path: '/api/station/4324402435'
    },
    {
      method: 'get',
      path: '/api/systems',
      params: { q: 'Sol' },
      check: (data) => expect(data).to.include('Sol')
    },
    {
      method: 'get',
      path: '/api/stations',
      params: { q: 'Jameson Memorial' },
      check: (data) => {
        const station = data.find((found) => found.name === 'Jameson Memorial');
        expect(station).to.include({ system: 'Shinrarta Dezhra', market_id: 128666762 });
      }
    },
    {
      // Fleet carriers only when asked for
      method: 'get',
      path: '/api/stations',
      params: { q: 'Sol' },
      check: (data) => expect(data.map((station) => station.type)).to.not.include('Drake-Class Carrier')
    },
    {
      method: 'get',
      path: '/api/stations',
      params: { q: 'Sol', carriers: 1 }
    },
    {
      // Most of the first stations named Alvares have no known market
      method: 'get',
      path: '/api/stations',
      params: { q: 'Alvares', markets: 1 },
      check: (data) => {
        expect(data).to.have.lengthOf(20);
        expect(data.every((station) => station.has_market)).to.equal(true);
      }
    },
    {
      method: 'get',
      path: '/api/search/systems',
      params: { q: 'Sol' },
      check: (data) => expect(data.results[0].name).to.equal('Sol')
    },
    {
      method: 'get',
      path: '/api/search',
      params: { q: 'Jameson Memorial' },
      check: (data) => expect(data.results.map((result) => result.type)).to.include('station')
    },
    {
      method: 'get',
      path: '/api/search',
      params: { q: 'Sol' },
      check: (data) => expect(data.results.map((result) => result.type)).to.include.members(['system', 'body'])
    },
    {
      resultKey: 'system',
      attributes: {
        name: 'Sol',
      },
      method: 'get',
      path: '/api/nearest',
      params: { x: 0, y: 0, z: 0 }
    },
    {
      method: 'get',
      path: '/api/nearest',
      params: { x: 0 },
      status: 400
    },
    ...['bodies', 'systems', 'stations'].flatMap((kind) => ['sortable', 'searchable'].map((list) => ({
      method: 'get',
      path: `/api/${kind}/${list}_fields`,
      check: (data) => expect(data.fields).to.not.be.empty
    }))),
    // Route requests missing what they need, so no route is queued
    ...[
      ['/api/route', 'from, to and range are required'],
      ['/api/tourist/route', 'source, destination and range are required'],
      ['/api/search/tourist/route/no-such-search', 'source, search and range are required'],
      ['/api/riches/route', 'from, range, radius and max_results are required'],
      ['/api/exobiology/route', 'from, range, radius and max_results are required'],
      ['/api/trade/route', 'starting_market_id, or system and station, are required'],
      ['/api/trade/loops', 'near_market_id and within are required to search near a station', { within: 10 }],
      ['/api/trade/enroute', 'starting_market_id and ending_market_id are required'],
      ['/api/fleetcarrier/route', 'source and destination are required'],
      ['/api/colonisation/route', 'destination is required'],
      ['/api/generic/route', 'source and destination are required'],
    ].map(([path, error, form = {}]) => ({
      method: 'post',
      path,
      form,
      status: 400,
      check: (data) => expect(data.error).to.equal(error)
    })),
    {
      method: 'post',
      path: '/api/engineer/route',
      json: { source: 'Sol', blueprints: [] },
      status: 400,
      check: (data) => expect(data.error).to.equal('No blueprints to compile')
    },
    {
      method: 'get',
      path: '/api/results/no-such-job',
      status: 404
    }
];

function requestBody(request) {
  if (request.form) {
    return new URLSearchParams(request.form);
  }
  return request.json;
}

for (const request of requests) {
  const status = request.status ?? 200;
  const query = request.params ? `?${new URLSearchParams(request.params)}` : '';
  it(`${request.method.toUpperCase()} ${request.path}${query} (${status}) passes OpenAPI check`, async () => {
    const response = await axios({
      method: request.method,
      url: `https://spansh.co.uk${request.path}`,
      params: request.params,
      data: requestBody(request),
      validateStatus: () => true
    });
    expect(response).to.have.status(status).and.to.matchApiSchema();
    for (const attribute in request.attributes) {
      expect(response.data).to.have.property(request.resultKey);
      expect(response.data[request.resultKey][attribute]).to.equal(request.attributes[attribute]);
    }
    if (request.check) {
      request.check(response.data);
    }
  })
}
