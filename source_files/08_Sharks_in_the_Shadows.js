// 1) PREP:


// Verifying upload: 
var occurrences = ee.FeatureCollection(
  'projects/earth-engine-introduction/assets/OBIS_Elasmobranchii_GBR_2015_2025'
);

print('Occurrence records:', occurrences.size());
print('First occurrence:', occurrences.first());

// Map.addLayer(occurrences, {color: 'red'}, 'Shark and ray occurrences');
// Map.centerObject(occurrences, 6);

// Display occurrence points:
Map.addLayer(
  occurrences,
  {color: 'blue'},
  'Shark and Ray Occurrences'
);

// Zoom to the occurrence dataset:
Map.centerObject(occurrences, 6);

// Import Marine Park Boundary: 
// Seen above

// Display boundary: 
var boundary = ee.FeatureCollection(
   'projects/earth-engine-introduction/assets/Marine_Park_Boundary'
); 

Map.addLayer(
  boundary,
  {color: 'yellow'},
  'GBR Marine Park boundary'
);

Map.centerObject(boundary, 6);

// Import Marine Park Zoning:
// Seen above

// Display zoning layer:
var zoning = ee.FeatureCollection(
    'projects/earth-engine-introduction/assets/Marine_Park_Zoning'
);

Map.addLayer(
  zoning,
  {color: 'purple'},
  'GBR Marine Park zoning'
);

// ANALYSIS: 

// Identifying the zoning type field:
print('Zoning feature:', zoning.first());
print('Zoning attributes:', zoning.first().propertyNames());
print('Zone ID values:', zoning.aggregate_array('zone_id').distinct());
// Called zone (not zone_id)

// Inspect all zoning fields:
print('First zoning polygon:', zoning.first());

// Checking the 'zone' field:
print(
  'Unique zone categories:',
  zoning.aggregate_array('zone').distinct()
);

// How many polygons belong to each zone:
var zoneNames = zoning.aggregate_array('zone').distinct();

var zoneCounts = ee.FeatureCollection(
  zoneNames.map(function(name) {
    name = ee.String(name);

    return ee.Feature(null, {
      zone: name,
      polygon_count: zoning.filter(
        ee.Filter.eq('zone', name)
      ).size()
    });
  })
);

print('Polygon counts by zone:', zoneCounts);

// Looking at zone polygon count table:
print(
  'Zone polygon count table:',
  zoneCounts.sort('polygon_count', false)
);

var zoneChart = ui.Chart.feature.byFeature({
  features: zoneCounts,
  xProperty: 'zone',
  yProperties: ['polygon_count']
})
.setChartType('ColumnChart')
.setOptions({
  title: 'Number of GBR Marine Park polygons by zone',
  hAxis: {title: 'Marine Park Zone'},
  vAxis: {title: 'Number of polygons'},
  legend: {position: 'none'}
});

print(zoneChart);

zoneCounts.aggregate_array('zone').evaluate(function(zones) {
  zoneCounts.aggregate_array('polygon_count').evaluate(function(counts) {
    zones.forEach(function(zone, i) {
      print(zone || 'Unclassified', counts[i]);
    });
  });
});

// Shark and ray occurrences by marine park zone:
// First, checking whether the occurrence dataset and zoning layer cover the same geographic area and coordinate system-
print('Occurrence projection:', occurrences.first().geometry().projection());
print('Zoning projection:', zoning.first().geometry().projection());

// Count shark and ray occurrences within each marine park zone-
// Match each occurrence point to its marine park zone-
var joinedOccurrences = ee.Join.saveFirst('zone_feature').apply({
  primary: occurrences,
  secondary: zoning,
  condition: ee.Filter.intersects({
    leftField: '.geo',
    rightField: '.geo'
  })
});

// Keep only occurrences that intersect a zoning polygon-
var occurrencesInZones = ee.FeatureCollection(joinedOccurrences)
  .filter(ee.Filter.notNull(['zone_feature']));

// Attach the zone category to each occurrence-
var occurrencesWithZone = occurrencesInZones.map(function(feature) {
  var zoneFeature = ee.Feature(feature.get('zone_feature'));

  return feature.set('marine_zone', zoneFeature.get('zone'));
});

print('Occurrences inside marine park zones:', occurrencesWithZone.size());
print('Example occurrence with zone:', occurrencesWithZone.first());

// Count occurrences by marine park zone:
var occurrenceCountsByZone = ee.FeatureCollection(
  zoneNames.map(function(name) {
    name = ee.String(name);

    var count = occurrencesWithZone
      .filter(ee.Filter.eq('marine_zone', name))
      .size();

    return ee.Feature(null, {
      zone: name,
      occurrence_count: count
    });
  })
);

occurrenceCountsByZone.evaluate(function(result) {
  result.features.forEach(function(feature) {
    print(
      feature.properties.zone || 'Unclassified',
      feature.properties.occurrence_count
    );
  });
});

// Creating a bar chart of the shark and ray occurrence records by marine park zone:
var zoneChart = ui.Chart.feature.byFeature({
  features: occurrenceCountsByZone,
  xProperty: 'zone',
  yProperties: ['occurrence_count']
})
.setChartType('ColumnChart')
.setOptions({
  title: 'Shark and Ray Occurrence Records by GBR Marine Park Zone',
  hAxis: {
    title: 'Marine Park Zone',
    slantedText: true,
    slantedTextAngle: 45
  },
  vAxis: {
    title: 'Number of occurrence records'
  },
  legend: {
    position: 'none'
  }
});

print(zoneChart);

// Calculate species richness by marine park zone:
var speciesRichnessByZone = ee.FeatureCollection(
  zoneNames.map(function(name) {
    name = ee.String(name);

    var zoneOccurrences = occurrencesWithZone
      .filter(ee.Filter.eq('marine_zone', name));

    var uniqueSpecies = zoneOccurrences
      .aggregate_array('species')
      .distinct()
      .removeAll([null, '']);

    return ee.Feature(null, {
      zone: name,
      species_richness: uniqueSpecies.size()
    });
  })
);

print('Species richness by zone:', speciesRichnessByZone);

speciesRichnessByZone.evaluate(function(result) {
  result.features.forEach(function(feature) {
    print(
      feature.properties.zone || 'Unclassified',
      feature.properties.species_richness
    );
  });
});

// Create a specices richness chart:
var richnessChart = ui.Chart.feature.byFeature({
  features: speciesRichnessByZone,
  xProperty: 'zone',
  yProperties: ['species_richness']
})
.setChartType('ColumnChart')
.setOptions({
  title: 'Recorded Shark and Ray Species Richness by GBR Marine Park Zone',
  hAxis: {
    title: 'Marine Park Zone',
    slantedText: true,
    slantedTextAngle: 45
  },
  vAxis: {
    title: 'Number of recorded species'
  },
  legend: {
    position: 'none'
  }
});

print(richnessChart);

// Map species richness across the GBR:
// Create a 10 km grid over the study area-
var gridSize = 10000;

// Define study area using occurrence data bounds-
var studyArea = occurrences.geometry().bounds();

var grid = ee.FeatureCollection(
  studyArea.coveringGrid(
    ee.Projection('EPSG:3857').atScale(gridSize)
  )
);

// Display grid-
Map.addLayer(
  grid,
  {color: 'white'},
  '10 km grid',
  false
);

print('Grid cells:', grid.size());

// Assign occurrences to grid cells-
var gridJoin = ee.Join.saveAll({
  matchesKey: 'cell_occurrences',
  outer: false
});

var gridFilter = ee.Filter.intersects({
  leftField: '.geo',
  rightField: '.geo'
});

var gridWithOccurrences = ee.FeatureCollection(
  gridJoin.apply({
    primary: grid,
    secondary: occurrences,
    condition: gridFilter
  })
);

print('Grid cells containing occurrences:', gridWithOccurrences.size());

// Calculate species richness per grid cell-
var gridRichness = gridWithOccurrences.map(function(cell) {
  var cellOccurrences = ee.FeatureCollection(
    ee.List(cell.get('cell_occurrences'))
  );

  var species = cellOccurrences
    .aggregate_array('species')
    .distinct()
    .removeAll([null, '']);

  return cell.set({
    species_richness: species.size()
  });
});

print('Grid cells with species richness:', gridRichness.size());
print('Example grid cell:', gridRichness.first());

// Create shark and ray richness map:
// Visualize recorded species richness across the grid
// Map.addLayer(
//  gridRichness,
//  {
//    color: 'green'
//  },
//  'Grid species richness'
// );

// Color the grid by species richness-
// Style grid cells by recorded species richness
var richnessVis = {
  min: 1,
  max: 20,
  palette: [
    'ffffcc',
    'a1dab4',
    '41b6c4',
    '2c7fb8',
    '253494'
  ]
};

Map.addLayer(
  gridRichness,
  {
    color: 'white'
  },
  'Grid species richness outline',
  false
);

var richnessImage = gridRichness.reduceToImage({
  properties: ['species_richness'],
  reducer: ee.Reducer.first()
});

Map.addLayer(
  richnessImage,
  richnessVis,
  'Recorded species richness (10 km grid)'
);

// Check the hotspot pattern:
// Calculate a simple north–south and coastal–offshore comparison-
// Add latitude to each grid cell-
var gridWithLatitude = gridRichness.map(function(cell) {
  var centroid = cell.geometry().centroid(100);
  var latitude = centroid.coordinates().get(1);

  return cell.set({
    latitude: latitude,
    latitude_band: ee.Number(latitude).floor()
  });
});

// Calculate average richness by latitude band-
// Add a latitude band to each occurrence point-
var occurrencesWithLatitude = occurrences.map(function(point) {
  var latitude = point.geometry().coordinates().get(1);

  return point.set({
    latitude: latitude,
    latitude_band: ee.Number(latitude).floor()
  });
});

// Summarise number of occurrence records by latitude band-
var latitudeSummary = ee.FeatureCollection(
  ee.List.sequence(-25, -10).map(function(south) {
    south = ee.Number(south);

    var band = occurrencesWithLatitude
      .filter(ee.Filter.gte('latitude', south))
      .filter(ee.Filter.lt('latitude', south.add(1)));

    return ee.Feature(null, {
      latitude_band: south,
      occurrence_records: band.size(),
      recorded_species: band.aggregate_array('species').distinct().size()
    });
  })
);

print('Occurrence records and recorded species by latitude:', latitudeSummary);

// Investigate the coastal offshore pattern: 
// Add an Australian land boundary layer-
var australia = ee.FeatureCollection(
  'USDOS/LSIB_SIMPLE/2017'
).filter(
  ee.Filter.eq('country_na', 'Australia')
);

print('Australia boundary:', australia.first());

Map.addLayer(
  australia,
  {color: 'orange'},
  'Australia land boundary',
  false
);

// Calculate distance from the coast-
// Simplify Australia's land boundary to reduce processing load-
var australiaGeometry = australia.geometry().simplify(5000);

// Calculate distance from each grid cell centroid to land-
var gridWithDistance = gridRichness.map(function(cell) {
  var centroid = cell.geometry().centroid(100);

  var distanceToLand = centroid.distance(
    australiaGeometry,
    100
  ).divide(1000);

  return cell.set({
    distance_to_land_km: distanceToLand
  });
});

print('Grid cells with distance:', gridWithDistance.size());
print('Example grid cell:', gridWithDistance.first());

// Create coastal-offshore distance bands-
var gridWithDistanceBands = gridWithDistance.map(function(cell) {
  var distance = ee.Number(cell.get('distance_to_land_km'));

  var distanceBand = ee.Algorithms.If(
    distance.lte(50), '0–50 km',
    ee.Algorithms.If(
      distance.lte(100), '50–100 km',
      ee.Algorithms.If(
        distance.lte(200), '100–200 km',
        '>200 km'
      )
    )
  );

  return cell.set('distance_band', distanceBand);
});

print('Grid cells by distance band:',
  gridWithDistanceBands.aggregate_histogram('distance_band'));
  
  // Calculate mean species richness by distance band-
// Keep only the properties needed for the distance analysis
var leanGrid = gridWithDistanceBands.map(function(cell) {
  return ee.Feature(null, {
    distance_band: cell.get('distance_band'),
    species_richness: cell.get('species_richness')
  });
});

print('Lightweight grid:', leanGrid.size());

// Calculate mean species richness by distance band
var distanceBands = ['0–50 km', '50–100 km', '100–200 km', '>200 km'];

var richnessByDistance = ee.FeatureCollection(
  distanceBands.map(function(band) {
    var cells = leanGrid.filter(
      ee.Filter.eq('distance_band', band)
    );

    return ee.Feature(null, {
      distance_band: band,
      cell_count: cells.size(),
      mean_species_richness: cells.aggregate_mean('species_richness')
    });
  })
);

print('Species richness by distance from land:', richnessByDistance);

// Create a bar chart of mean species richness by distance from land
var distanceChart = ui.Chart.feature.byFeature({
  features: richnessByDistance,
  xProperty: 'distance_band',
  yProperties: ['mean_species_richness']
})
.setChartType('ColumnChart')
.setOptions({
  title: 'Mean Shark and Ray Species Richness by Distance from Land',
  hAxis: {
    title: 'Distance from land'
  },
  vAxis: {
    title: 'Mean species richness per occupied 10 km grid cell',
    minValue: 0
  },
  legend: {
    position: 'none'
  },
  colors: ['#238b8e']
});

print(distanceChart);

// Create a second graph showing how many occupied grid cells fall within each distance band:
// Create a chart showing occupied grid cells by distance from land-
var cellCountChart = ui.Chart.feature.byFeature({
  features: richnessByDistance,
  xProperty: 'distance_band',
  yProperties: ['cell_count']
})
.setChartType('ColumnChart')
.setOptions({
  title: 'Number of Occupied Grid Cells by Distance from Land',
  hAxis: {
    title: 'Distance from land'
  },
  vAxis: {
    title: 'Number of occupied 10 km grid cells',
    minValue: 0
  },
  legend: {
    position: 'none'
  },
  colors: ['#f0a35e']
});

print(cellCountChart);

// Compare species richness across the different GBR marine park zones:
// Create marine zone species richness graph-
// Create a chart of recorded species richness by marine park zone
var zoneRichnessChart = ui.Chart.feature.byFeature({
  features: speciesRichnessByZone,
  xProperty: 'zone',
  yProperties: ['species_richness']
})
.setChartType('ColumnChart')
.setOptions({
  title: 'Recorded Shark and Ray Species Richness by Marine Park Zone',
  hAxis: {
    title: 'Marine park zone',
    slantedText: true,
    slantedTextAngle: 45
  },
  vAxis: {
    title: 'Number of recorded species',
    minValue: 0
  },
  legend: {
    position: 'none'
  },
  colors: ['#238b8e']
});

print(zoneRichnessChart);

// Compare occurrence records across marine park zones:
// Create your occurrence records graph-
// Create a chart of occurrence records by marine park zone
var occurrenceZoneChart = ui.Chart.feature.byFeature({
  features: occurrenceCountsByZone,
  xProperty: 'zone',
  yProperties: ['occurrence_count']
})
.setChartType('ColumnChart')
.setOptions({
  title: 'Shark and Ray Occurrence Records by Marine Park Zone',
  hAxis: {
    title: 'Marine park zone',
    slantedText: true,
    slantedTextAngle: 45
  },
  vAxis: {
    title: 'Number of occurrence records',
    minValue: 0
  },
  legend: {
    position: 'none'
  },
  colors: ['#e69f45']
});

print(occurrenceZoneChart);

// Create a map showing the distribution of shark and ray occurrence records overlaid with the GBR Marine Park zoning boundaries:
// Create the occurrence distribution map-
// Add GBR marine park zoning-
Map.addLayer(
  zoning,
  {color: 'cyan'},
  'GBR Marine Park Zoning'
);

// Add occurrence records-
Map.addLayer(
  occurrences,
  {color: 'purple'},
  'Shark and Ray Occurrence Records'
);

// Add Australian land boundary-
Map.addLayer(
  australia,
  {color: '333333'},
  'Australian Land Boundary'
);

// Centre map on the study area-
Map.centerObject(occurrences, 6);

// Improve the map styling-
// Marine park zoning-
Map.addLayer(
  zoning.style({
    color: 'teal',
    fillColor: 'cyan',
    width: 1
  }),
  {},
  'GBR Marine Park Zoning'
);

// Occurrence records-
Map.addLayer(
  occurrences.style({
    color: 'purple',
    pointSize: 2,
    width: 1
  }),
  {},
  'Shark and Ray Occurrence Records'
);

// Australian land boundary-
Map.addLayer(
  australia.style({
    color: '333333',
    fillColor: '00000000',
    width: 2
  }),
  {},
  'Australian Land Boundary'
);

Map.centerObject(occurrences, 5);

// Creating (new) final map- Occurrences across marine management zones:
// Create a filtered occurrence layer-
// MAP 3: Occurrences across marine management zones

// Occurrences in Marine National Park Zones
var nationalParkOccurrences = occurrencesWithZone.filter(
  ee.Filter.eq('marine_zone', 'Marine National Park Zone')
);

// Occurrences in all other zones
var otherZoneOccurrences = occurrencesWithZone.filter(
  ee.Filter.neq('marine_zone', 'Marine National Park Zone')
);

// Check the number of records
print('Marine National Park Zone records:',
  nationalParkOccurrences.size());

print('Other zone records:',
  otherZoneOccurrences.size());
  
// Add the map 3 styling code-
// MAP 3: Occurrences across marine management zones

// Add Australian land boundary
Map.addLayer(
  australia.style({
    color: '333333',
    fillColor: '00000000',
    width: 2
  }),
  {},
  'Australian Land Boundary'
);

// Add GBR zoning polygons
Map.addLayer(
  zoning.style({
    color: '167D8D',
    fillColor: '167D8D22',
    width: 1
  }),
  {},
  'GBR Marine Park Zoning'
);

// Add occurrences in other marine park zones (orange)
Map.addLayer(
  otherZoneOccurrences.style({
    color: 'F28E2B',
    pointSize: 2
  }),
  {},
  'Occurrences in Other Zones'
);

// Add occurrences in Marine National Park Zones (green)
Map.addLayer(
  nationalParkOccurrences.style({
    color: 'green',
    pointSize: 3
  }),
  {},
  'Occurrences in Marine National Park Zones'
);

Map.centerObject(studyArea, 5);