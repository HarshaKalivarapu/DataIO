/**
 * Diagnostic: Check property structure for multiple buildings
 */

const MAPBOX_TOKEN = 'pk.eyJ1IjoiaGFyc2hha2FsIiwiYSI6ImNtbGNraHkxaDA5a3czY3B4djBxdWdwcGgifQ.HIae6FkD_M3TEcWbdfn6Nw';

// Test a few buildings
const testBuildings = [
  { name: "Thompson Library", id: 30172308, lat: 39.9992572, lng: -83.0148821 },
  { name: "Orton Hall", id: 140338936, lat: 40.0026871, lng: -83.0205819 },
  { name: "Math Tower", id: 38917471, lat: 40.0069599, lng: -83.0300456 },
  { name: "Baker Hall", id: 154204179, lat: 40.0022788, lng: -83.0164034 },
];

async function checkBuilding(building) {
  const url = `https://api.mapbox.com/v4/mapbox.mapbox-streets-v8/tilequery/${building.lng},${building.lat}.json?layers=building&radius=50&limit=5&access_token=${MAPBOX_TOKEN}`;
  
  try {
    const response = await fetch(url);
    const data = await response.json();
    
    console.log(`\n━━━ ${building.name} (Expected ID: ${building.id}) ━━━`);
    
    const relevantFeatures = data.features.filter(f => 
      f.properties?.extrude === 'true' || f.properties?.extrude === true
    );
    
    if (relevantFeatures.length === 0) {
      console.log(`⚠️  No extruded features found!`);
      return;
    }
    
    relevantFeatures.forEach((f, idx) => {
      console.log(`\nFeature ${idx + 1}:`);
      console.log(`  feature.id: ${f.id}`);
      console.log(`  properties.building_id: ${f.properties?.building_id || 'NOT SET'}`);
      console.log(`  properties.type: ${f.properties?.type}`);
      console.log(`  properties.extrude: ${f.properties?.extrude}`);
      
      // Check if either matches our expected ID
      const hasId = f.id === building.id || f.properties?.building_id === building.id;
      console.log(`  ✓ Matches expected ID: ${hasId}`);
    });
    
  } catch (error) {
    console.error(`❌ Error:`, error.message);
  }
}

async function runDiagnostics() {
  console.log('🔍 Checking property structure of buildings...\n');
  
  for (const building of testBuildings) {
    await checkBuilding(building);
    await new Promise(resolve => setTimeout(resolve, 200));
  }
  
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('\n📊 DIAGNOSIS:');
  console.log('If buildings have building_id in properties → Match expression works');
  console.log('If buildings only have feature.id → Need to use feature.id instead');
}

runDiagnostics();
