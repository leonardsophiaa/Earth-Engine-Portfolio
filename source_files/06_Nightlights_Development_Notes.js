
// =====================================================
// DAY 3 – NIGHTTIME LIGHTS DEVELOPMENT NOTES
// Earlier workflow and experimentation with coastal grids
// =====================================================


// 1. LOAD AN EXTERNAL MAP STYLE LIBRARY

var snazzy = require('users/aazuspan/snazzy:styles');

// Alternative blank map style explored during the exercise.
// snazzy.addStyle("https://snazzymaps.com/style/48750/blank-map", "Blank");

// Apply an alternative map style.
snazzy.addStyle(
  'https://snazzymaps.com/style/72543/assassins-creed-iv',
  'Assasin'
);


// 2. LOAD THE GLOBAL GRID

var grid5 = ee.FeatureCollection(
  'users/murrnick/mb5370/worldgrid_5deg'
);

print('Global 5-degree grid:', grid5.limit(5));

Map.addLayer(
  grid5,
  {color: 'white'},
  '5-Degree Grid'
);


// Load the same grid under a second variable for further styling.
var grid = ee.FeatureCollection(
  'users/murrnick/mb5370/worldgrid_5deg'
);

Map.addLayer(
  grid,
  {color: 'white'},
  'Grid',
  false,
  0.4
);


// 3. LOAD AND VISUALIZE NIGHTTIME LIGHT IMAGES

var nl_2000 = ee.Image(
  'NOAA/DMSP-OLS/NIGHTTIME_LIGHTS/F142000'
).select(
  ['avg_vis'],
  ['nightlight']
);

var nl_2013 = ee.Image(
  'NOAA/DMSP-OLS/NIGHTTIME_LIGHTS/F182013'
).select(
  ['avg_vis'],
  ['nightlight']
);


// Visualize both years.
Map.addLayer(
  nl_2000,
  {
    palette: ['black', 'FF0000'],
    min: 5,
    max: 60
  },
  'Nighttime Lights 2000',
  true,
  0.6
);

Map.addLayer(
  nl_2013,
  {
    palette: ['black', 'FF0000'],
    min: 5,
    max: 60
  },
  'Nighttime Lights 2013',
  true,
  0.6
);


// 4. LOAD COASTLINE DATA

var coast = ee.FeatureCollection(
  'projects/UQ_intertidal/dataMasks/naturalEarthCoastline_v1'
);

Map.addLayer(
  coast,
  {color: 'white'},
  'Coastline'
);


// 5. FILTER GRID CELLS BY COASTLINE

var coastgrid = grid.filter(
  ee.Filter.bounds(coast)
);

Map.addLayer(
  coastgrid,
  {color: '0090fe'},
  'Coastal Grid Cells'
);


// 6. CALCULATE NIGHTTIME LIGHT CHANGE

// Difference between 2013 and 2000.
var nl_change = nl_2013.subtract(nl_2000);

Map.addLayer(
  nl_change,
  {
    min: -5,
    max: 20,
    palette: ['darkred', 'black', 'yellow']
  },
  'Nighttime Light Change'
);


// 7. CALCULATE MEAN CHANGE PER GRID CELL

var nl_change_per_grid = nl_change.reduceRegions({
  collection: coastgrid,
  reducer: ee.Reducer.mean(),
  scale: 1000
});

print('Nighttime light change by grid cell:', nl_change_per_grid);


// 8. EXPERIMENTAL EXPORT

// This was an attempted export during the exercise.
// The original code did not specify an assetId,
// so it should be treated as an incomplete export attempt.

Export.table.toAsset({
  description: 'export nl change',
  collection: nl_change_per_grid
});
