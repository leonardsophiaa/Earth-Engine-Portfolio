// Assignment: Mapping the world's deep ocean ecosystems
// MB5370 Module 5 - Assignment 3.9

// Author: Sophia Leonard
// Date: December 7, 2026

// 1. MAP SETUP: 
Map.setOptions('SATELLITE');
Map.setCenter(0, 10, 2); // world view


// 2. IMPORT DATA:

// ETOPO1 global relief model; ocean depths are negative values (metres)
var etopo = ee.Image('NOAA/NGDC/ETOPO1');
print('ETOPO1', etopo); // look at the data properties

// Using the 'bedrock' band-
var bedrock = etopo.select('bedrock');

// 3. BUILD THE ECOSYSTEM MAPS:

// Hadal trenches and troughs (deeper than 6000 m)-
var hadal = bedrock.lt(-6000).selfMask();

// Abyssal plains (3000 - 6000 m deep)-
var abyssal = bedrock.gt(-6000).and(bedrock.lt(-3000)).selfMask();

// Continental and island slopes (250 - 3000 m deep)-
var slopes = bedrock.gt(-3000).and(bedrock.lt(-250)).selfMask();

// Submarine canyons (deeper than 200 m AND slope greater than 6 degrees)

// Use the terrain algorithm to get slope from the elevation image-
var terrain = ee.Terrain.products(bedrock);
var slope = terrain.select(['slope']);
var canyons = bedrock.lt(-200).and(slope.gt(6)).selfMask();

// 4. VECTOR DATASET:

// Marine protected areas from the World Database on Protected Areas 
// MARINE property: 0 = terrestrial, 1 = coastal, 2 = marine-
var protected_areas = ee.FeatureCollection('WCMC/WDPA/current/polygons');
var marine_pas = protected_areas.filter(ee.Filter.inList('MARINE', ['1', '2']));

// EEZ data: Flanders Marine Institute (2023). Maritime Boundaries Geodatabase:
// Maritime Boundaries and Exclusive Economic Zones (200NM), version 12.
// Available online at https://www.marineregions.org/ (low resolution version used, uploaded to Earth Engine as a personal asset).
var eez = ee.FeatureCollection('projects/earth-engine-introduction/assets/eez_v12_lowres');
var eezOutline = ee.Image().byte().paint({
  featureCollection: eez,
  color: 1,
  width: 1
});

// 5. VISUALIZE:

// Colour scheme: light to dark blues for increasing depth, orange for canyons-
var slopeColour = '9ecae1';
var abyssalColour = '3182bd';
var hadalColour = '08306b';
var canyonColour = 'fd8d3c';

Map.addLayer(slopes, {palette: [slopeColour]}, 'Continental & island slopes (250-3000 m)');
Map.addLayer(abyssal, {palette: [abyssalColour]}, 'Abyssal plains (3000-6000 m)');
Map.addLayer(hadal, {palette: [hadalColour]}, 'Hadal trenches & troughs (>6000 m)');
Map.addLayer(canyons, {palette: [canyonColour]}, 'Submarine canyons');
Map.addLayer(marine_pas, {color: 'lime'}, 'Marine protected areas (WDPA)', false);

// Adding EEZ layer- 
Map.addLayer(eezOutline, {palette: ['yellow']}, 'Exclusive Economic Zones (EEZ)');

// 6. INSERTING LEGEND AND TITLE:

var legend = ui.Panel({
  style: {position: 'bottom-left', padding: '8px 12px'}
});

legend.add(ui.Label('Deep ocean ecosystems', {
  fontWeight: 'bold',
  fontSize: '16px',
  margin: '0 0 6px 0'
}));

// Adding some details- 
var makeRow = function(colour, name) {
  var colourBox = ui.Label('', {
    backgroundColor: '#' + colour,
    padding: '8px',
    margin: '0 8px 4px 0'
  });
  var description = ui.Label(name, {margin: '0 0 4px 0'});
  return ui.Panel([colourBox, description], ui.Panel.Layout.Flow('horizontal'));
};

legend.add(makeRow(slopeColour, 'Continental & island slopes (250-3000 m)'));
legend.add(makeRow(abyssalColour, 'Abyssal plains (3000-6000 m)'));
legend.add(makeRow(hadalColour, 'Hadal trenches & troughs (>6000 m)'));
legend.add(makeRow(canyonColour, 'Submarine canyons (>200 m, slope >6 degrees)'));
legend.add(makeRow('ffff00', 'Exclusive Economic Zones (outline)'));

// Title and description- 
var title = ui.Panel({
  style: {position: 'top-left', padding: '8px 12px', width: '320px'}
});
title.add(ui.Label("Mapping the world's deep ocean ecosystems", {
  fontWeight: 'bold',
  fontSize: '18px',
  margin: '0 0 6px 0'
}));
title.add(ui.Label(
  'Ecosystems are classified from ETOPO1 bathymetry using depth and slope thresholds. ' +
  'The yellow outlines show Exclusive Economic Zones (EEZs), the areas of ocean under ' +
  'national jurisdiction, so you can see which deep ocean ecosystems fall within EEZs and ' +
  'which lie in the high seas. Marine protected areas (WDPA) can be switched on in the layers menu.',
  {fontSize: '12px', margin: '0'}
));
Map.add(title);

Map.add(legend);