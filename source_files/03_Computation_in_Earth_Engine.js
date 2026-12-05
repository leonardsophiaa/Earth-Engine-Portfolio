
// =====================================================
// DAY 2 – COMPUTATION IN GOOGLE EARTH ENGINE
// Image processing, terrain analysis and spatial statistics
// =====================================================


// 1. LOAD AND VISUALIZE ELEVATION DATA

Map.setOptions('SATELLITE');

var srtm = ee.Image('CGIAR/SRTM90_V4');

Map.addLayer(
  srtm,
  {
    palette: ['red', 'orange', 'yellow', 'lime', 'blue'],
    min: 0,
    max: 2500
  },
  'SRTM Elevation'
);


// 2. IMAGE COMPUTATION AND ELEVATION THRESHOLDS

// Identify pixels with elevation greater than 1800 metres.
var snow_line = srtm.gt(1800);

Map.addLayer(
  snow_line,
  {palette: ['black', 'pink']},
  'Elevation above 1800m'
);

// Identify pixels with elevation greater than 1015 metres.
var tree_line = srtm.gt(1015);

Map.addLayer(
  tree_line,
  {palette: ['black', 'pink']},
  'Elevation above 1015m'
);

// selfMask() masks pixels with a value of zero.
var snow_line_masked = srtm.gt(1800).selfMask();
var tree_line_masked = srtm.gt(1015).selfMask();

Map.addLayer(
  tree_line_masked,
  {palette: ['black', 'pink']},
  'Tree threshold masked'
);

Map.addLayer(
  snow_line_masked,
  {palette: ['black', 'green']},
  'Snow threshold masked'
);


// 3. TERRAIN SLOPE ANALYSIS

// Calculate slope in degrees from the elevation dataset.
var slope = ee.Terrain.slope(srtm);

Map.addLayer(
  slope,
  {palette: ['purple', 'lavender']},
  'Terrain Slope'
);


// 4. LOAD AND FILTER PROTECTED AREAS

var protected_areas = ee.FeatureCollection(
  'WCMC/WDPA/current/polygons'
);

// Select Egmont National Park in New Zealand.
var taranaki = protected_areas.filter(
  ee.Filter.eq('NAME', 'Egmont National Park')
);

Map.addLayer(
  taranaki,
  {color: 'orange'},
  'Mt Taranaki / Egmont National Park'
);


// 5. CALCULATE MEAN SLOPE WITHIN THE PARK

var slopeOutput = slope.reduceRegion({
  reducer: ee.Reducer.mean(),
  geometry: taranaki,
  scale: 90
});

print('Mean slope:', slopeOutput);


// 6. CLIP THE SLOPE IMAGE TO THE PARK

var taranakiSlope = slope.clip(taranaki);

Map.addLayer(
  taranakiSlope,
  {
    palette: ['white', 'darkred', 'black'],
    min: 0,
    max: 45
  },
  'Taranaki Slope'
);

// Calculate mean slope again using the clipped image.
var slopeOutput2 = taranakiSlope.reduceRegion({
  reducer: ee.Reducer.mean(),
  geometry: taranaki,
  scale: 90
});

print('Mean slope from clipped image:', slopeOutput2);


// 7. ELEVATION STATISTICS

// Maximum elevation.
var elevOutput_Max = srtm.reduceRegion({
  reducer: ee.Reducer.max(),
  geometry: taranaki,
  scale: 90
});

print('Maximum elevation:', elevOutput_Max);


// Minimum elevation.
var elevOutput_Min = srtm.reduceRegion({
  reducer: ee.Reducer.min(),
  geometry: taranaki,
  scale: 90
});

print('Minimum elevation:', elevOutput_Min);


// Calculate minimum and maximum together.
var elevOutput_MinMax = srtm.reduceRegion({
  reducer: ee.Reducer.minMax(),
  geometry: taranaki,
  scale: 90
});

print('Minimum and maximum elevation:', elevOutput_MinMax);


// 8. CALCULATE AREA ABOVE 1500 METRES

// Create a binary image identifying pixels above 1500m.
var elevGt1500 = srtm.gt(1500).rename('area');

// Multiply qualifying pixels by their pixel area.
var areaGt1500m = elevGt1500
  .multiply(ee.Image.pixelArea())
  .reduceRegion({
    reducer: ee.Reducer.sum(),
    geometry: taranaki,
    scale: 90
  });

print('Area above 1500m (m²):', areaGt1500m);

// Convert square metres to square kilometres.
print(
  'Area above 1500m (km²):',
  ee.Number(areaGt1500m.get('area')).divide(1000 * 1000)
);


// 9. ALTERNATIVE WORKFLOW – PROTECTED AREA STATISTICS

// Re-load datasets and calculate slope.
var srtm = ee.Image('CGIAR/SRTM90_V4');

var protected_areas = ee.FeatureCollection(
  'WCMC/WDPA/current/polygons'
);

var slope = ee.Terrain.slope(srtm);

// Visualize elevation and protected areas.
Map.addLayer(
  srtm,
  {min: 0, max: 2500, palette: ['black', 'lime', 'yellow']},
  'SRTM'
);

Map.addLayer(
  protected_areas,
  {color: 'darkgreen'},
  'Protected Areas'
);

Map.setCenter(174.0638, -39.298, 9);
Map.setOptions('SATELLITE');

// Filter to Egmont National Park.
var taranaki = protected_areas.filter(
  ee.Filter.eq('NAME', 'Egmont National Park')
);

// Calculate mean slope.
var mean_slope = slope.reduceRegion({
  reducer: ee.Reducer.mean(),
  geometry: taranaki,
  scale: 90
});

print('Mean slope:', mean_slope);

// Calculate maximum elevation.
var max_elev = srtm.reduceRegion({
  reducer: ee.Reducer.max(),
  geometry: taranaki,
  scale: 90
});

print('Maximum elevation:', max_elev);


// 10. CLIMATE DATA – WORLDCLIM

// Load the monthly WorldClim image collection.
var dataset = ee.ImageCollection('WORLDCLIM/V1/MONTHLY');

print('WorldClim monthly dataset:', dataset);

// Load January and July climate images.
var jan_climate = ee.Image('WORLDCLIM/V1/MONTHLY/01');

var july_climate = ee.Image('WORLDCLIM/V1/MONTHLY/07');

// Select average temperature and apply the 0.1 scale factor.
var jan_climate_avg = jan_climate.select('tavg').multiply(0.1);

var july_climate_avg = july_climate.select('tavg').multiply(0.1);


// Define temperature visualization parameters.
var meanTemperatureVis = {
  min: -40,
  max: 30,
  palette: ['blue', 'purple', 'cyan', 'green', 'yellow', 'red']
};

// Visualize January and July average temperatures.
Map.addLayer(
  jan_climate_avg,
  meanTemperatureVis,
  'January Average Temperature'
);

Map.addLayer(
  july_climate_avg,
  meanTemperatureVis,
  'July Average Temperature'
);


// 11. CALCULATE ANNUAL MEAN TEMPERATURE

var annualMeanTemperature = dataset
  .select('tavg')
  .mean()
  .multiply(0.1)
  .rename('annual_mean_temperature');

Map.setCenter(71.7, 52.4, 3);

Map.addLayer(
  annualMeanTemperature,
  meanTemperatureVis,
  'Annual Mean Temperature'
);
