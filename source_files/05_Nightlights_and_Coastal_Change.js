
// =====================================================
// DAY 3 – NIGHTTIME LIGHTS AND GLOBAL COASTAL CHANGE
// Analysing changes in nighttime lights and population
// =====================================================


// 1. LOAD POPULATION DATA

// Load the Gridded Population of the World dataset.
var population = ee.ImageCollection(
  'CIESIN/GPWv411/GPW_Population_Count'
);

print('Population image collection:', population);

// Load population images for 2000 and 2015.
var population_2000 = ee.Image(
  'CIESIN/GPWv411/GPW_Population_Count/gpw_v4_population_count_rev11_2000_30_sec'
);

var population_2015 = ee.Image(
  'CIESIN/GPWv411/GPW_Population_Count/gpw_v4_population_count_rev11_2015_30_sec'
);

print('Population 2000:', population_2000);


// 2. DEFINE POPULATION VISUALIZATION PARAMETERS

var population_vis = {
  max: 1000.0,
  palette: [
    'ffffe7',
    '86a192',
    '509791',
    '307296',
    '2c4484',
    '000066'
  ],
  min: 0.0
};

// Optional population visualization layers.
// These were disabled in the original exercise.

// Map.addLayer(population_2000, population_vis, 'Population 2000', false);
// Map.addLayer(population_2015, population_vis, 'Population 2015', false);


// 3. LOAD NIGHTTIME LIGHT DATA

// DMSP-OLS nighttime lights dataset.
var nl = ee.ImageCollection(
  'NOAA/DMSP-OLS/NIGHTTIME_LIGHTS'
);

print('Nighttime lights collection:', nl);

// Load images for 2000 and 2013.
var nl_2000 = ee.Image(
  'NOAA/DMSP-OLS/NIGHTTIME_LIGHTS/F142000'
);

var nl_2013 = ee.Image(
  'NOAA/DMSP-OLS/NIGHTTIME_LIGHTS/F182013'
);

print('Nighttime lights 2000:', nl_2000);


// 4. SELECT AND RENAME NIGHTTIME LIGHT BANDS

// Select average visible-light brightness and rename the band.
var nl_2000_processed = ee.Image(
  'NOAA/DMSP-OLS/NIGHTTIME_LIGHTS/F142000'
).select(
  ['avg_vis'],
  ['nightlight']
);

var nl_2013_processed = ee.Image(
  'NOAA/DMSP-OLS/NIGHTTIME_LIGHTS/F182013'
).select(
  ['avg_vis'],
  ['nightlight']
);

print('Processed nighttime lights 2000:', nl_2000_processed);


// 5. VISUALIZE NIGHTTIME LIGHTS

var nighttimeLightsVis = {
  min: 0,
  max: 63,
  palette: ['white', 'yellow', 'red']
};

Map.addLayer(
  nl_2000_processed,
  nighttimeLightsVis,
  'Nighttime Lights 2000'
);

Map.addLayer(
  nl_2013_processed,
  nighttimeLightsVis,
  'Nighttime Lights 2013'
);


// 6. LOAD THE GLOBAL 5-DEGREE GRID

var grid = ee.FeatureCollection(
  'users/murrnick/mb5370/worldgrid_5deg'
);

print('Global 5-degree grid:', grid.limit(5));

Map.addLayer(
  grid,
  {color: 'white'},
  '5-Degree Global Grid'
);

print('Grid sample:', grid.limit(5));
print('Number of grid cells:', grid.size());


// 7. LOAD COASTLINE DATA

var coast = ee.FeatureCollection(
  'projects/UQ_intertidal/dataMasks/naturalEarthCoastline_v1'
);

Map.addLayer(
  coast,
  {color: 'white'},
  'Natural Earth Coastline',
  false
);


// 8. IDENTIFY GRID CELLS INTERSECTING COASTLINES

// Retain grid cells that intersect the coastline dataset.
var coastgrid = grid.filter(
  ee.Filter.bounds(coast)
);

Map.addLayer(
  coastgrid,
  {color: '0090fe'},
  'Coastal Grid Cells'
);

print('Coastal grid cells:', coastgrid);


// 9. CALCULATE NIGHTTIME LIGHT CHANGE

// Subtract 2000 brightness from 2013 brightness.
var nl_change = nl_2013_processed
  .subtract(nl_2000_processed)
  .clipToCollection(coastgrid);

Map.addLayer(
  nl_change,
  {
    min: -50,
    max: 50,
    palette: ['darkred', 'black', 'yellow']
  },
  'Nighttime Light Change'
);


// 10. CALCULATE POPULATION CHANGE

// Subtract 2000 population from 2015 population.
var pop_change = population_2015
  .subtract(population_2000)
  .clipToCollection(coastgrid);

Map.addLayer(
  pop_change,
  {
    palette: ['red', 'black', 'lime'],
    min: -500,
    max: 500
  },
  'Population Change',
  true,
  0.9
);


// 11. VISUALIZE NIGHTTIME LIGHT CHANGE

Map.addLayer(
  nl_change,
  {
    palette: ['red', 'black', 'lime'],
    min: -50,
    max: 50
  },
  'Nightlight Change',
  true,
  0.9
);


// 12. CALCULATE AVERAGE CHANGE PER COASTAL GRID CELL

// Calculate mean nighttime-light change for each grid cell.
var nl_changePerGrid = nl_change.reduceRegions({
  collection: coastgrid,
  reducer: ee.Reducer.mean(),
  scale: 1000
});

print(
  'Nighttime light change – first grid cell:',
  nl_changePerGrid.first()
);


// Calculate mean population change for each grid cell.
var pop_changePerGrid = pop_change.reduceRegions({
  collection: coastgrid,
  reducer: ee.Reducer.mean(),
  scale: 1000
});

print(
  'Population change – first grid cell:',
  pop_changePerGrid.first()
);


// 13. EXPORT RESULTS TO EARTH ENGINE ASSETS

Export.table.toAsset({
  collection: pop_changePerGrid,
  description: 'export_pop_toAsset',
  assetId: 'users/leonardsophiaa/pop_changePerGrid'
});

Export.table.toAsset({
  collection: nl_changePerGrid,
  description: 'export_nl_toAsset',
  assetId: 'users/leonardsophiaa/nl_changePerGrid'
});


// Backup asset path from the original exercise:
// users/murrnick/mb5370/nl_change_per_5deg_grid


// 14. LOAD EXPORTED RESULTS AFTER TASKS COMPLETE

var pop_result = ee.FeatureCollection(
  'users/leonardsophiaa/pop_changePerGrid'
);

var nl_result = ee.FeatureCollection(
  'users/leonardsophiaa/nl_changePerGrid'
);

print('Population results:', pop_result.limit(5));
print('Nighttime light results:', nl_result.limit(5));


// Sort results by mean change, highest first.
print(
  'Highest population change:',
  pop_result.sort('mean', false).limit(10)
);

print(
  'Highest nighttime light change:',
  nl_result.sort('mean', false).limit(10)
);


// 15. VISUALIZE GRID-LEVEL RESULTS

// Create an empty byte image for painting grid values.
var empty = ee.Image().byte();

var palette = ['green', 'yellow', 'orange', 'red'];


// Paint population change values onto the grid.
var pop_resultImage = empty.paint({
  featureCollection: pop_result,
  color: 'mean'
});

Map.addLayer(
  pop_resultImage,
  {
    min: 0,
    max: 112,
    palette: palette
  },
  'Population Change by Grid Cell'
);


// Paint nighttime-light change values onto the grid.
var nl_resultImage = empty.paint({
  featureCollection: nl_result,
  color: 'mean'
});

Map.addLayer(
  nl_resultImage,
  {
    min: 0,
    max: 10,
    palette: palette
  },
  'Nightlight Change by Grid Cell'
);
