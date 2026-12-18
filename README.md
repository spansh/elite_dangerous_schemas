# Elite Dangerous: Index Schemas

A set of schemas to help dealing with data produced by https://spansh.co.uk/

## Description

These schema files can be used to validate the data which can be downloaded from https://spansh.co.uk/.  The most recent version of these schemas can always be downloaded from the following links.

* <https://docs.spansh.co.uk/api.openapi.json> OpenAPI 3.1
* <https://docs.spansh.co.uk/model.openapi.json> OpenAPI 3.1
* <https://docs.spansh.co.uk/systems.schema.json> JSON Schema Draft 4
* <https://docs.spansh.co.uk/galaxy.schema.json> JSON Schema Draft 4
* <https://docs.spansh.co.uk/factions.schema.json> JSON Schema Draft 4
* <https://docs.spansh.co.uk/station_popularity.schema.json> JSON Schema Draft 4, for
  <https://downloads.spansh.co.uk/station_popularity.json.gz>

However, old versions of each of these schemas can be downloaded via the putting the relevant values into following link.

* <https://docs.spansh.co.uk/[version]/[file]>

For example

* https://docs.spansh.co.uk/2.0.1/galaxy.schema.json
* https://docs.spansh.co.uk/2.1.0/api.openapi.json

## Usage

If you have the [pnpm package manager](https://pnpm.io/) (recommended) you can validate a schema file like so, though it is limited in memory usage.

```
pnpm dlx --package ajv-cli --package ajv --package ajv-formats ajv validate -c ajv-formats -s galaxy.schema.json -d galaxy.json
```

I do also have a C++ schema validator using [RapidJSON](https://rapidjson.org/md_doc_schema.html) which streams the file and can process the whole galaxy dump.  If there is a lot of interest for people to use that I can share the code for that.

## Version History

Patch versions will only ever add entries to enum fields, reduce validation rules or correct typographical errors.
Minor versions may add new fields.
Major versions will contain breaking changes.

* 1.0.1
    * Initial Release
* 1.0.2
    * Switch to draft 4 of JSON Schema
* 1.2.0
    * Add enum to genuses, remove maximum from powerConflictProgress
* 1.3.0
    * Added mostly deprecated Thargoid fields
* 1.3.1
    * Fix typo in description
    * Allow nulls for controllingFaction 
    * Rremoved minimum value for powerStateControlProgress
* 1.4.0
    * Fixed extra type declaration
* 1.5.0
    * Added new faction state fields
    * Consolidated faction definition
* 1.5.1
    * Updated descriptions of faction states
    * Removed duplicated type attribute
* 2.0.0
    * Converted schemas to OpenAPI 3.1
    * Added description of /dump/{id64}
    * Added description of /system/{id64}
    * Added description of /body/{id64}
    * Added tests for each of the schemas
    * Created downgrade scripts to convert the OpenAPI 3.1 to JSON Schema Draft 4
* 2.1.0
    * Added description of /system/{marketId}
    * Recovered test files
* 2.1.1
    * Updated README.md to reflect current values
* 2.2.0
    * Added Lynx Highliner
    * Added Mk II Passenger Cabins
    * Added schema for faction download
* 2.3.0
    * Fix broken $id and $schema
* 2.3.1
    * Added Commodity values
    * Added Influence values
    * Added Allegiance values
* 2.3.2
    * Added new Modules
    * Added missing SpectralClass
* 2.3.3
    * Added new Modules
    * Added new Commodities
    * Added new Category mercgear
* 3.0.0
    * Now uses Redoc to generate JSONSchema bundles which makes $ref more readable
    * Converted bash pipeline to script for readability and maintainability
    * Fixed $refs which were linking too deeply in JSONSchema bundle
* 3.1.0
    * Release script
    * Updated galaxy.schema.json, systems.schema.json and factions.schema.json in repository
* 3.1.1
    * Update base files in repo
* 3.2.0
    * Typos in descriptions
    * Added WC3 type
* 3.3.0
    * Added Formidine Rift region name (the game's name; The Formidine Rift is kept)
    * Fixed the API model to match the API: nearest_populated_distance is a number, power_conflict_progress
      entries name the power in power, genuses are objects with a name, and stations have body_has_atmosphere
* 3.3.1
    * Corrected units: semi major axis is in AU, distance to arrival in light seconds, ring and belt radii in metres
      and star age in millions of years
    * Added units to coordinates (light years) and prices and values (credits)
    * Typos in descriptions
* 3.4.0
    * Documented the name lookups (/systems, /stations, /search/systems, /search) and the nearest system
    * Documented the searchable and sortable field lists
    * Documented the route planners' requests and the outline of their results (/results/{job})
    * Added Anaconda Mk II to the ships
    * Added a check that queues a route on the live site with each route planner, run with `pnpm run test_live_routes`
* 3.5.0
    * /stations gives each station's market id, type, distance to arrival and market update time, whether it has a
      market and a large pad and is planetary, its carrier name, and its system's id64 and coordinates, leaving out
      any without a value
    * /stations leaves fleet carriers out unless carriers=1, and then also finds them by their carrier name
* 3.6.0
    * /stations gives only stations known to have a market with markets=1
* 3.7.0
    * Stations in search results have how many times they were docked at in the last 6, 12 and 24 hours,
      7 and 30 days and in all, and how much busier the last 24 hours were than usual, all searchable
    * station_popularity.json.gz in the downloads: each station's dock counts, every 30 minutes
* 3.8.0
    * station_popularity.json.gz is a JSON array, with each station's name and system laid out as the galaxy dumps
      lay them out
* 3.9.0
    * station_popularity.schema.json for the station popularity download
    * factions.schema.json is titled Spansh Factions
* 3.9.1
    * Added Copperhead to the ships
* 3.9.2
    * Station and system names are the StationName and SystemName definitions, instead of name and name-2 in
      station_popularity.schema.json
* 3.9.3
    * Added Drag Seeker Missile Rack, Emissions Sink Stabiliser, FSD Destabiliser Mine Launcher, Heat Efficient Power
      Plant, Lightweight Thermal Seeker Missile Rack, Manifest Scan Neutraliser, Rapid Plasma Accelerator and Scanner
      Scrambler to the module names
* 3.9.4
    * Added High Criminal, Medium Criminal, Low Criminal and Lawless to the security levels
    * Added Record Cleaner and Initiatives to the station services
    * Added system_region to stations
* 3.10.0
    * Added countable to the searchable fields, for the fields whose filter entries can say how many nested entries
      they match
* 3.11.0
    * Moved countable from the searchable fields to their subfields, for those whose filter values can say how many
      nested entries they match
* 3.12.0
    * Removed trips_per_station from the trade loops request

## See Also

* [Elite: Dangerous Index](https://spansh.co.uk)
* [Galaxy Dumps](https://spansh.co.uk/dumps)
* [Spansh API Documentation](https://docs.spansh.co.uk/)
* [Elite: Dangerous Commnunity Developers Discord](https://discord.gg/RyHVFcF)
* [JSON schema](https://json-schema.org/)
* [AJV schema validator](https://ajv.js.org/)
* [RapidJSON](https://rapidjson.org/)

## License

The MIT License (MIT)

Copyright (c) 2025 Gareth Harper

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

