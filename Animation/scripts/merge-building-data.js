/**
 * Merge Building Data: Combine OSM and Grid-Scan Results
 * 
 * This script merges buildings from:
 * 1. OSM data (osm-buildings.json) - has names
 * 2. Grid scan results (grid-scan-results.json) - comprehensive coverage
 * 
 * Priority: OSM names take precedence, but include all buildings from grid scan.
 */

import fs from 'fs';

console.log('🔄 Merging building data from multiple sources...\n');

// Load OSM buildings
let osmBuildings = [];
try {
  const osmData = fs.readFileSync('scripts/osm-buildings.json', 'utf8');
  osmBuildings = JSON.parse(osmData);
  console.log(`✅ Loaded ${osmBuildings.length} buildings from OSM`);
} catch (error) {
  console.log('⚠️  No OSM data found (osm-buildings.json missing)');
}

// Load grid scan results
let gridScanData;
try {
  const gridData = fs.readFileSync('scripts/grid-scan-results.json', 'utf8');
  gridScanData = JSON.parse(gridData);
  console.log(`✅ Loaded ${gridScanData.all.length} buildings from grid scan`);
} catch (error) {
  console.error('❌ Error: grid-scan-results.json not found. Run grid-scan-campus.js first.');
  process.exit(1);
}

// Create a Map with all grid-scanned buildings (building_id -> data)
const mergedBuildings = new Map();

// Add all grid-scanned buildings
gridScanData.all.forEach(building => {
  mergedBuildings.set(building.id, {
    id: building.id,
    name: building.name || `Building ${building.id}`,
    center: building.center,
    height: building.height,
    type: building.type,
    source: building.name ? 'grid-named' : 'grid-unnamed'
  });
});

// Overlay OSM building names (OSM names take priority)
// Match by proximity: OSM buildings within ~50m of grid buildings
const MATCH_THRESHOLD = 0.0005; // ~55 meters in degrees

let osmMatched = 0;
let osmUnmatched = 0;

osmBuildings.forEach(osmBuilding => {
  let matched = false;
  
  // Try to find a matching grid building by proximity
  for (const [id, gridBuilding] of mergedBuildings.entries()) {
    const latDiff = Math.abs(gridBuilding.center.lat - osmBuilding.center.lat);
    const lngDiff = Math.abs(gridBuilding.center.lng - osmBuilding.center.lng);
    
    if (latDiff < MATCH_THRESHOLD && lngDiff < MATCH_THRESHOLD) {
      // Match found - update with OSM name
      gridBuilding.name = osmBuilding.name;
      gridBuilding.osmId = osmBuilding.id;
      gridBuilding.source = 'osm-matched';
      matched = true;
      osmMatched++;
      break;
    }
  }
  
  if (!matched) {
    osmUnmatched++;
    console.log(`   ⚠️  OSM building not matched: ${osmBuilding.name}`);
  }
});

console.log(`\n📊 Merge Statistics:`);
console.log(`   • Total unique buildings: ${mergedBuildings.size}`);
console.log(`   • OSM buildings matched: ${osmMatched}`);
console.log(`   • OSM buildings unmatched: ${osmUnmatched}`);
console.log(`   • Grid-only buildings: ${mergedBuildings.size - osmMatched}`);

// Separate buildings by naming status
const namedBuildings = [];
const unnamedBuildings = [];

mergedBuildings.forEach(building => {
  if (building.name && !building.name.startsWith('Building ')) {
    namedBuildings.push(building);
  } else {
    unnamedBuildings.push(building);
  }
});

console.log(`   • Named buildings: ${namedBuildings.length}`);
console.log(`   • Unnamed buildings: ${unnamedBuildings.length}\n`);

// Generate TypeScript building data with mock electricity/steam values
function generateRandomValue(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

let tsContent = `/**
 * Complete Building Data (Merged from OSM + Grid Scan)
 * 
 * This file contains ALL buildings discovered on OSU campus:
 * - Named buildings: ${namedBuildings.length}
 * - Unnamed buildings: ${unnamedBuildings.length}
 * - Total: ${mergedBuildings.size}
 * 
 * Generated: ${new Date().toISOString()}
 * 
 * Copy the BUILDING_DATA object below into Map.tsx
 */

interface BuildingData {
  name: string;
  electricity: number;
  steam: number;
  height: number;
}

const BUILDING_DATA: Record<number, BuildingData> = {\n`;

// Add named buildings first (sorted by ID)
const sortedNamed = namedBuildings.sort((a, b) => a.id - b.id);
sortedNamed.forEach(building => {
  const electricity = generateRandomValue(100, 300);
  const steam = generateRandomValue(50, 200);
  const height = Math.round(building.height);
  
  tsContent += `  ${building.id}: { name: "${building.name}", electricity: ${electricity}, steam: ${steam}, height: ${height} },\n`;
});

// Add unnamed buildings (sorted by ID)
const sortedUnnamed = unnamedBuildings.sort((a, b) => a.id - b.id);
if (sortedUnnamed.length > 0) {
  tsContent += '\n  // Unnamed buildings (discovered via grid scan)\n';
  sortedUnnamed.forEach(building => {
    const electricity = generateRandomValue(100, 300);
    const steam = generateRandomValue(50, 200);
    const height = Math.round(building.height);
    const typeInfo = building.type ? ` [type: ${building.type}]` : '';
    
    tsContent += `  ${building.id}: { name: "Building ${building.id}${typeInfo}", electricity: ${electricity}, steam: ${steam}, height: ${height} },\n`;
  });
}

tsContent += `};\n\n`;
tsContent += `// Statistics:\n`;
tsContent += `// - Total buildings: ${mergedBuildings.size}\n`;
tsContent += `// - Named: ${namedBuildings.length}\n`;
tsContent += `// - Unnamed: ${unnamedBuildings.length}\n`;
tsContent += `// - Generated: ${new Date().toISOString()}\n`;

// Save merged TypeScript file
fs.writeFileSync('scripts/building-data-complete.ts', tsContent);
console.log('✅ Generated TypeScript data: scripts/building-data-complete.ts');

// Save merged JSON for reference
fs.writeFileSync(
  'scripts/merged-buildings.json',
  JSON.stringify({
    metadata: {
      total: mergedBuildings.size,
      named: namedBuildings.length,
      unnamed: unnamedBuildings.length,
      generatedAt: new Date().toISOString()
    },
    buildings: Array.from(mergedBuildings.values())
  }, null, 2)
);
console.log('✅ Saved reference data: scripts/merged-buildings.json');

console.log('\n🎯 Next steps:');
console.log('   1. Review scripts/building-data-complete.ts');
console.log('   2. Check unnamed buildings - manually name important ones (Stadium, etc.)');
console.log('   3. Copy BUILDING_DATA into Map.tsx to replace current data');

// Show sample of unnamed buildings for manual review
if (unnamedBuildings.length > 0) {
  console.log('\n📝 Unnamed buildings to review (showing first 15):');
  unnamedBuildings.slice(0, 15).forEach(b => {
    console.log(`   ${b.id}: type="${b.type || 'N/A'}", height=${b.height}m, location=[${b.center.lat.toFixed(5)}, ${b.center.lng.toFixed(5)}]`);
  });
  
  if (unnamedBuildings.length > 15) {
    console.log(`   ... and ${unnamedBuildings.length - 15} more`);
  }
}
