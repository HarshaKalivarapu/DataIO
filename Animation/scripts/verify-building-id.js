/**
 * Verification Script: Check where a specific building_id points to
 */

const MAPBOX_TOKEN = 'pk.eyJ1IjoiaGFyc2hha2FsIiwiYSI6ImNtbGNraHkxaDA5a3czY3B4djBxdWdwcGgifQ.HIae6FkD_M3TEcWbdfn6Nw';

// Thompson Library coordinates from OSM
const THOMPSON_COORDS = { lat: 39.9992572, lng: -83.0148821 };

console.log('🔍 Verification Test\n');
console.log('1. Checking what buildings exist at Thompson Library coordinates...\n');

// Query what's at Thompson Library location
const url = `https://api.mapbox.com/v4/mapbox.mapbox-streets-v8/tilequery/${THOMPSON_COORDS.lng},${THOMPSON_COORDS.lat}.json?layers=building&radius=100&limit=20&access_token=${MAPBOX_TOKEN}`;

try {
  const response = await fetch(url);
  const data = await response.json();
  
  console.log(`Found ${data.features.length} building features near Thompson Library:\n`);
  
  data.features.forEach((feature, idx) => {
    const id = feature.properties?.building_id || feature.id;
    const height = feature.properties?.height || 'unknown';
    const distance = Math.round(feature.properties?.tilequery?.distance || 0);
    
    console.log(`${idx + 1}. ID: ${id}`);
    console.log(`   Height: ${height}m`);
    console.log(`   Distance from center: ${distance}m`);
    console.log(`   Properties:`, feature.properties);
    console.log('');
  });
  
  // Check if 30172308 is in the list
  const targetId = 30172308;
  const found = data.features.find(f => 
    f.properties?.building_id === targetId || f.id === targetId
  );
  
  if (found) {
    console.log(`✅ ID ${targetId} WAS found at Thompson Library location`);
  } else {
    console.log(`❌ ID ${targetId} was NOT found at Thompson Library location`);
    console.log(`\n⚠️  This means 30172308 is pointing to a different building!`);
  }
  
} catch (error) {
  console.error('❌ Error:', error.message);
}
