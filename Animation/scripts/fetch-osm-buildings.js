/**
 * Phase 1: Fetch OSU Campus Buildings from OpenStreetMap
 * 
 * This script queries the Overpass API to get all buildings
 * within the OSU campus bounds that have a name.
 */

import fs from 'fs';

// OSU Campus Bounding Box [south, west, north, east]
const BBOX = '39.9934,-83.0371,40.0065,-83.0086';

// Overpass QL Query
const query = `
[out:json][timeout:25];
way["building"]["name"](${BBOX});
out center;
`;

console.log('🔍 Querying OpenStreetMap for OSU campus buildings...\n');
console.log('Query:', query);

const url = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`;

try {
  const response = await fetch(url);
  const text = await response.text();
  
  // Check if response is HTML (error page)
  if (text.startsWith('<?xml') || text.startsWith('<!DOCTYPE')) {
    console.error('❌ Overpass API returned an error page:');
    console.error(text.substring(0, 1000));
    process.exit(1);
  }
  
  const osmData = JSON.parse(text);
  
  // Process buildings (using 'center' from out center query)
  const buildings = [];

  osmData.elements.forEach(el => {
    if (el.type === 'way' && el.tags && el.tags.name && el.center) {
      buildings.push({
        name: el.tags.name,
        center: {
          lat: el.center.lat,
          lng: el.center.lon
        },
        height: el.tags.height ? parseFloat(el.tags.height) : null,
        levels: el.tags['building:levels'] ? parseInt(el.tags['building:levels']) : null,
        osmId: el.id
      });
    }
  });

  console.log(`✅ Found ${buildings.length} named buildings\n`);
  
  // Display sample
  console.log('Sample buildings:');
  buildings.slice(0, 10).forEach(b => {
    console.log(`  - ${b.name} at [${b.center.lng.toFixed(4)}, ${b.center.lat.toFixed(4)}]`);
  });
  
  // Save to file
  const outputPath = './scripts/osm-buildings.json';
  fs.writeFileSync(outputPath, JSON.stringify(buildings, null, 2));
  
  console.log(`\n💾 Saved to: ${outputPath}`);
  console.log('\n✨ Phase 1 Complete! Ready for Phase 2.\n');

} catch (error) {
  console.error('❌ Error:', error.message);
  process.exit(1);
}
