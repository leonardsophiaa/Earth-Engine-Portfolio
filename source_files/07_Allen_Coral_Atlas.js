
// =====================================================
// DAY 4 – ALLEN CORAL ATLAS
// Mapping and quantifying coral reef habitat
// =====================================================


// 1. SET UP THE MAP

Map.setOptions('SATELLITE');


// 2. LOAD THE ALLEN CORAL ATLAS BENTHIC HABITAT DATA

var aca = ee.Image('ACA/reef_habitat/v2_0')
  .select('benthic');

Map.addLayer(
  aca,
  {},
  'Allen Coral Atlas – Benthic Habitat'
);

// Pixel value 15 represents the coral class
// used in this exercise.


// 3. DEFINE FIELD STATION LOCATIONS

// Heron Island, Great Barrier Reef.
var Heron = ee.Feature(
  ee.Geometry.Point([151.9148, -23.4423]),
  {name: 'Heron Island'}
);

// Orpheus Island, Great Barrier Reef.
var Orpheus = ee.Feature(
  ee.Geometry.Point([146.4963, -18.6177]),
  {name: 'Orpheus Island'}
);

// Combine the two locations into a feature collection.
var field_stations = ee.FeatureCollection([
  Heron,
  Orpheus
]);

print('Field station locations:', field_stations);

Map.addLayer(
  field_stations,
  {color: 'yellow'},
  'Field Stations'
);

Map.centerObject(field_stations);


// 4. EXTRACT THE CORAL HABITAT CLASS

// Identify pixels classified as class 15.
var coral = aca.eq(15).selfMask();

Map.addLayer(
  coral,
  {palette: ['coral']},
  'Coral Habitat Class'
);


// 5. CREATE 800-METRE BUFFERS AROUND FIELD STATIONS

// Function to buffer each field station.
var makeBuffer = function(feature) {
  var buffered = feature.buffer(800);
  return buffered;
};

// Apply the buffer function to all field stations.
var bufferedStations = field_stations.map(makeBuffer);

print('Buffered field stations:', bufferedStations);

Map.addLayer(
  bufferedStations,
  {color: 'yellow'},
  '800m Field Station Buffers'
);


// 6. CALCULATE CORAL AREA WITHIN EACH BUFFER

// Multiply coral-class pixels by their pixel area,
// then sum the area within each station buffer.
var coral_area = coral
  .multiply(ee.Image.pixelArea())
  .reduceRegions({
    reducer: ee.Reducer.sum(),
    collection: bufferedStations,
    scale: 5
  });

print('Coral area within field station buffers:', coral_area);


// 7. VISUALIZE THE RESULTS

Map.addLayer(
  coral_area,
  {},
  'Coral Area Results'
);


// 8. EXPORT RESULTS TO GOOGLE DRIVE

Export.table.toDrive({
  collection: coral_area,
  description: 'exportToDrive',
  fileNamePrefix: 'research_stations',
  fileFormat: 'CSV'
});
