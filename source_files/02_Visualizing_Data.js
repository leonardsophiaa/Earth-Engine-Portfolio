
// =====================================================
// DAY 1 – VISUALIZING GEOSPATIAL DATA
// Displaying satellite imagery and protected areas
// =====================================================


// 1. SET UP THE MAP

// Change the basemap to satellite imagery.
Map.setOptions('SATELLITE');

// Centre the map over Taranaki, New Zealand.
Map.setCenter(174.0638, -39.28, 11);


// 2. VISUALIZE A DIGITAL ELEVATION MODEL (DEM)

// Load the SRTM digital elevation dataset.
var srtm = ee.Image('CGIAR/SRTM90_V4');

// Inspect the image in the Console.
print(srtm);

// Add the elevation image to the map.
// The colour palette represents elevation values.
Map.addLayer(
  srtm,
  {
    palette: ['red', 'orange', 'yellow', 'lime', 'blue'],
    min: 0,
    max: 3000
  },
  'SRTM Elevation'
);


// 3. VISUALIZE A FEATURE COLLECTION

// Load the World Database on Protected Areas (WDPA).
var wdpa = ee.FeatureCollection('WCMC/WDPA/current/polygons');

// Add protected area boundaries to the map.
Map.addLayer(
  wdpa,
  {color: 'yellow'},
  'World Protected Areas'
);
