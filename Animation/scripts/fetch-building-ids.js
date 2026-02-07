/**
 * Phase 2: Map OSM Buildings to Mapbox Building IDs
 * 
 * This script takes the OSM building data and queries the Mapbox
 * Tilequery API to find the corresponding building_id for each building.
 */

import fs from 'fs';

const MAPBOX_TOKEN = 'pk.eyJ1IjoiaGFyc2hha2FsIiwiYSI6ImNtbGNraHkxaDA5a3czY3B4djBxdWdwcGgifQ.HIae6FkD_M3TEcWbdfn6Nw';
const DELAY_MS = 100; // Delay between API calls to avoid rate limiting

// Read OSM buildings
const osmBuildings = JSON.parse(fs.readFileSync('./scripts/osm-buildings.json', 'utf8'));

console.log(`🔍 Processing ${osmBuildings.length} buildings from OSM...\n`);

// Filter to main campus buildings (exclude commercial areas)
const mainCampusBuildings = osmBuildings.filter(b => {
  const lat = b.center.lat;
  const lng = b.center.lng;
  // Tighter bounds for main campus
  return lat >= 39.995 && lat <= 40.006 && lng >= -83.035 && lng <= -83.008;
});

console.log(`📍 Filtered to ${mainCampusBuildings.length} main campus buildings\n`);

// Process ALL buildings (or set a custom limit here)
const buildingsToProcess = mainCampusBuildings; // Process all!

console.log(`🎯 Processing ${buildingsToProcess.length} buildings...\n`);

const results = [];
let successCount = 0;
let failCount = 0;

async function queryMapbox(building) {
  const { lat, lng } = building.center;
  // Increase radius to 50m to catch nearby buildings
  const url = `https://api.mapbox.com/v4/mapbox.mapbox-streets-v8/tilequery/${lng},${lat}.json?layers=building&radius=50&limit=10&access_token=${MAPBOX_TOKEN}`;
  
  try {
    const response = await fetch(url);
    const data = await response.json();
    
    if (data.features && data.features.length > 0) {
      // Look at ALL features, not just extrude=true
      for (const feature of data.features) {
        // Check for building_id in either properties or id
        const buildingId = feature.properties?.building_id || 
                          (feature.id && typeof feature.id === 'number' ? feature.id : null);
        
        if (buildingId) {
          const height = feature.properties?.height || 40; // Default height
        
        // Generate mock energy data (you can update these later)
        const electricity = Math.floor(Math.random() * 200) + 100; // 100-300
        const steam = Math.floor(Math.random() * 150) + 50; // 50-200
        
        successCount++;
        console.log(`✅ ${building.name}: ID ${buildingId}`);
        
        return {
          buildingId,
          name: building.name,
          electricity,
          steam,
          height: Math.round(height)
        };
        }
      }
    }
    
    failCount++;
    console.log(`⚠️  ${building.name}: No building_id found`);
    return null;
    
  } catch (error) {
    failCount++;
    console.error(`❌ ${building.name}: ${error.message}`);
    return null;
  }
}

// Process buildings sequentially with delay
async function processAll() {
  for (const building of buildingsToProcess) {
    const result = await queryMapbox(building);
    if (result) {
      results.push(result);
    }
    // Delay to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, DELAY_MS));
  }
  
  console.log(`\n📊 Summary:`);
  console.log(`   ✅ Success: ${successCount}`);
  console.log(`   ❌ Failed: ${failCount}`);
  console.log(`   📦 Total: ${results.length} building IDs found\n`);
  
  // Generate TypeScript code
  const tsCode = generateTypeScriptCode(results);
  
  // Save to file
  const outputPath = './scripts/building-data-generated.ts';
  fs.writeFileSync(outputPath, tsCode);
  
  console.log(`💾 Saved to: ${outputPath}`);
  console.log(`\n✨ Phase 2 Complete!`);
  console.log(`\n📋 Next Step: Copy the BUILDING_DATA object from ${outputPath} into Map.tsx\n`);
}

function generateTypeScriptCode(results) {
  const entries = results.map(r => 
    `  ${r.buildingId}: { name: "${r.name}", electricity: ${r.electricity}, steam: ${r.steam}, height: ${r.height} },`
  ).join('\n');
  
  return `/**
 * Generated Building Data
 * 
 * Copy the BUILDING_DATA object below and paste it into Map.tsx
 * to replace the existing BUILDING_DATA constant.
 */

const BUILDING_DATA: Record<number, BuildingData> = {
${entries}
};

// Total buildings: ${results.length}
// Generated: ${new Date().toISOString()}
`;
}

// Start processing
processAll().catch(error => {
  console.error('❌ Fatal error:', error);
  process.exit(1);
});
