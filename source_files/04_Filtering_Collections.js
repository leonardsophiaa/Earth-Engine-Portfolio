
// =====================================================
// DAY 2 – FILTERING COLLECTIONS IN EARTH ENGINE
// Attribute filtering, sorting and spatial queries
// =====================================================


// 1. SET UP THE MAP AND LOAD DATA

Map.setOptions('SATELLITE');
Map.setCenter(174.0638, -39.28, 11);

// Load and visualize SRTM elevation data.
var srtm = ee.Image('CGIAR/SRTM90_V4');

print('SRTM elevation image:', srtm);

Map.addLayer(
  srtm,
  {
    palette: ['red', 'orange', 'yellow', 'lime', 'blue'],
    min: 0,
    max: 3000
  },
  'SRTM Elevation'
);

// Load the World Database on Protected Areas.
var protected_areas = ee.FeatureCollection(
  'WCMC/WDPA/current/polygons'
);

Map.addLayer(
  protected_areas,
  {color: 'yellow'},
  'World Protected Areas'
);


// 2. COUNT FEATURES IN A COLLECTION

var no_pas = protected_areas.size();

print('Number of protected areas:', no_pas);


// 3. ACCESS THE FIRST FEATURE

var first_pa = protected_areas.first();

print('First protected area:', first_pa);


// 4. SORT PROTECTED AREAS BY ESTABLISHMENT YEAR

// Sort from earliest to latest establishment year.
var first_pa = protected_areas.sort('STATUS_YR').first();

print('First protected area after ascending sort:', first_pa);

// Sort from latest to earliest establishment year.
var first_pa = protected_areas.sort('STATUS_YR', false).first();

print('First protected area after descending sort:', first_pa);


// 5. FILTER BY ATTRIBUTE – IUCN CATEGORY

// IUCN category II generally represents national parks.
var national_parks = protected_areas.filter(
  ee.Filter.eq('IUCN_CAT', 'II')
);

print('Number of national parks:', national_parks.size());

Map.addLayer(
  national_parks,
  {color: 'purple'},
  'IUCN Category II National Parks'
);


// 6. LOAD COUNTRY BOUNDARIES

var countries = ee.FeatureCollection(
  'USDOS/LSIB_SIMPLE/2017'
);

print('Country boundaries:', countries);

Map.addLayer(
  countries,
  {},
  'Country Boundaries'
);


// 7. FILTER TO NEW ZEALAND

var nz = countries.filter(
  ee.Filter.eq('country_co', 'NZ')
);

Map.addLayer(
  nz,
  {color: 'white'},
  'New Zealand'
);


// 8. SPATIAL FILTER – PROTECTED AREAS IN NEW ZEALAND

// Select protected areas that intersect New Zealand's boundary.
var nz_pas = protected_areas.filter(
  ee.Filter.bounds(nz)
);

print('Number of protected areas in New Zealand:', nz_pas.size());

Map.addLayer(
  nz_pas,
  {color: 'red'},
  'New Zealand Protected Areas'
);


// 9. COMBINE ATTRIBUTE AND SPATIAL FILTERS

// Select Category II national parks located in New Zealand.
var nz_nps = national_parks.filter(
  ee.Filter.bounds(nz)
);

print('Number of national parks in New Zealand:', nz_nps.size());

Map.addLayer(
  nz_nps,
  {color: 'blue'},
  'New Zealand National Parks'
);


// 10. ALTERNATIVE FILTERING WORKFLOW

// Re-load New Zealand boundaries and filter to country code NZ.
var nz2 = ee.FeatureCollection(
  'USDOS/LSIB_SIMPLE/2017'
).filter(
  ee.Filter.eq('country_co', 'NZ')
);

// Re-load protected areas, filter by IUCN category,
// then apply the spatial filter.
var nz_nps2 = ee.FeatureCollection(
  'WCMC/WDPA/current/polygons'
)
  .filter(ee.Filter.eq('IUCN_CAT', 'II'))
  .filter(ee.Filter.bounds(nz2));

print('Number of national parks in New Zealand (alternative workflow):', nz_nps2.size());
