/**
 * Grid-Scan Campus: Discover ALL Mapbox Buildings
 * 
 * This script creates a dense grid of query points across OSU campus
 * and uses Mapbox Tilequery API to discover every building that Mapbox
 * knows about, regardless of OSM tagging or naming.
 */

import fs from 'fs';

const MAPBOX_TOKEN = 'pk.eyJ1IjoiaGFyc2hha2FsIiwiYSI6ImNtbGNraHkxaDA5a3czY3B4djBxdWdwcGgifQ.HIae6FkD_M3TEcWbdfn6Nw';

// OSU Campus Bounding Box [south, west, north, east]
const BBOX = {
  south: 39.9934,
  west: -83.0371,
  north: 40.0065,
  east: -83.0086
};

// Grid spacing in degrees (~150 meters at this latitude)
// 1 degree latitude ≈ 111km, so 0.0015 ≈ 166 meters
const GRID_SPACING_LAT = 0.0015;
const GRID_SPACING_LNG = 0.002; // Adjusted for longitude at ~40° latitude

// Tilequery radius in meters (covering area between grid points)
const RADIUS = 120;

// Generate grid points across campus
function generateGrid() {
  const points = [];
  for (let lat = BBOX.south; lat <= BBOX.north; lat += GRID_SPACING_LAT) {
    for (let lng = BBOX.west; lng <= BBOX.east; lng += GRID_SPACING_LNG) {
      points.push({ lat, lng });
    }
  }
  return points;
}

// Query Tilequery API at a specific point
async function queryPoint(lat, lng) {
  // Tilequery format: /v4/{map_id}/tilequery/{longitude},{latitude}.json
  const url = `https://api.mapbox.com/v4/mapbox.mapbox-streets-v8/tilequery/${lng},${lat}.json?radius=${RADIUS}&limit=50&layers=building&dedupe=true&access_token=${MAPBOX_TOKEN}`;
  
  try {
    const response = await fetch(url);
    if (!response.ok) {
      console.error(`\n❌ API Error at [${lat.toFixed(5)}, ${lng.toFixed(5)}]: ${response.status} ${response.statusText}`);
      return [];
    }
    
    const data = await response.json();
    return data.features || [];
  } catch (error) {
    console.error(`\n❌ Network Error at [${lat.toFixed(5)}, ${lng.toFixed(5)}]:`, error.message);
    return [];
  }
}

// Delay helper for rate limiting
function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Main execution
console.log('🏗️  Grid-Scan: Discovering ALL Mapbox Buildings on OSU Campus\n');
console.log('📍 Campus Bounds:', BBOX);

const gridPoints = generateGrid();
console.log(`📍 Generated ${gridPoints.length} grid points (spacing: ~${Math.round(GRID_SPACING_LAT * 111000)}m)`);
console.log(`🔍 Query radius: ${RADIUS}m per point`);
console.log(`⏱️  Estimated time: ${Math.ceil(gridPoints.length * 0.35 / 60)} minutes (with rate limiting)\n`);
console.log('Starting scan...\n');

const allBuildings = new Map(); // building_id -> building data
let processedPoints = 0;
let apiCalls = 0;
const startTime = Date.now();

for (const point of gridPoints) {
  const features = await queryPoint(point.lat, point.lng);
  apiCalls++;
  
  for (const feature of features) {
    // Extract building_id (from properties first, fallback to feature.id)
    const buildingId = feature.properties?.building_id || feature.id;
    
    if (buildingId && !allBuildings.has(buildingId)) {
      // Try to extract name from various property fields
      const name = feature.properties?.name || 
                   feature.properties?.name_en || 
                   feature.properties?.['name:en'] ||
                   null; // Don't assign placeholder yet
      
      // Extract height
      const height = feature.properties?.height || 
                     feature.properties?.min_height || 
                     12; // Default height
      
      // Store building data
      allBuildings.set(buildingId, {
        id: buildingId,
        name: name,
        center: {
          lat: feature.geometry?.coordinates?.[1] || point.lat,
          lng: feature.geometry?.coordinates?.[0] || point.lng
        },
        height: typeof height === 'number' ? height : parseFloat(height) || 12,
        type: feature.properties?.type || null,
        properties: {
          ...feature.properties,
          discoveredAt: { lat: point.lat, lng: point.lng }
        }
      });
    }
  }
  
  processedPoints++;
  
  // Progress update every 5 points
  if (processedPoints % 5 === 0) {
    const elapsed = Math.round((Date.now() - startTime) / 1000);
    const rate = processedPoints / elapsed;
    const remaining = Math.round((gridPoints.length - processedPoints) / rate);
    process.stdout.write(`\r🔍 Progress: ${processedPoints}/${gridPoints.length} points | ${allBuildings.size} buildings | ~${remaining}s remaining   `);
  }
  
  // Rate limiting: 300ms delay = ~200 requests/min (well under 600/min limit)
  await delay(300);
}

console.log('\n\n✅ Grid scan complete!\n');
console.log('📊 Statistics:');
console.log(`   • API calls made: ${apiCalls}`);
console.log(`   • Unique buildings found: ${allBuildings.size}`);
console.log(`   • Buildings with names: ${Array.from(allBuildings.values()).filter(b => b.name).length}`);
console.log(`   • Buildings without names: ${Array.from(allBuildings.values()).filter(b => !b.name).length}`);
console.log(`   • Total time: ${Math.round((Date.now() - startTime) / 1000)}s\n`);

// Separate named and unnamed buildings
const namedBuildings = Array.from(allBuildings.values()).filter(b => b.name);
const unnamedBuildings = Array.from(allBuildings.values()).filter(b => !b.name);

// Save complete results
const output = {
  metadata: {
    scannedAt: new Date().toISOString(),
    totalBuildings: allBuildings.size,
    namedBuildings: namedBuildings.length,
    unnamedBuildings: unnamedBuildings.length,
    gridPoints: gridPoints.length,
    bbox: BBOX
  },
  named: namedBuildings,
  unnamed: unnamedBuildings,
  all: Array.from(allBuildings.values())
};

fs.writeFileSync(
  'scripts/grid-scan-results.json',
  JSON.stringify(output, null, 2)
);

console.log('💾 Saved complete results to: scripts/grid-scan-results.json\n');

// Generate summary
console.log('🎯 Sample of discovered buildings:\n');
console.log('Named buildings (showing first 10):');
namedBuildings.slice(0, 10).forEach(b => {
  console.log(`   ${b.id}: ${b.name} (type: ${b.type || 'N/A'})`);
});

if (unnamedBuildings.length > 0) {
  console.log('\nUnnamed buildings (showing first 10):');
  unnamedBuildings.slice(0, 10).forEach(b => {
    console.log(`   ${b.id}: [No Name] (type: ${b.type || 'N/A'}, height: ${b.height}m)`);
  });
}

console.log('\n✨ Next steps:');
console.log('   1. Review scripts/grid-scan-results.json');
console.log('   2. Run merge script to combine with existing OSM data');
console.log('   3. Manually name important unnamed buildings (like stadiums)');
