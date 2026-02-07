/**
 * Filter Buildings by Type
 * 
 * Filters the merged building data to include only specific building types.
 */

import fs from 'fs';

// Types to include
const INCLUDED_TYPES = [
  'dormitory',
  'garage',
  'office',
  'parking',
  'university',
  'building',
  'building:part'
];

console.log('🔍 Filtering buildings by type...\n');
console.log('Including types:', INCLUDED_TYPES.join(', '));

// Load merged buildings
const mergedData = JSON.parse(
  fs.readFileSync('scripts/merged-buildings.json', 'utf8')
);

console.log(`\n📦 Total buildings in merged data: ${mergedData.buildings.length}`);

// Filter buildings
const filteredBuildings = mergedData.buildings.filter(building => {
  return INCLUDED_TYPES.includes(building.type);
});

// Also keep all named buildings regardless of type (OSM matched buildings)
const namedBuildings = mergedData.buildings.filter(building => {
  return building.source === 'osm-matched' || 
         (building.name && !building.name.startsWith('Building '));
});

// Combine filtered and named, remove duplicates
const buildingsMap = new Map();

// Add named buildings first
namedBuildings.forEach(b => buildingsMap.set(b.id, b));

// Add filtered buildings (will override if duplicate)
filteredBuildings.forEach(b => buildingsMap.set(b.id, b));

const finalBuildings = Array.from(buildingsMap.values()).sort((a, b) => a.id - b.id);

console.log(`✅ Named buildings (OSM matched): ${namedBuildings.length}`);
console.log(`✅ Filtered by type: ${filteredBuildings.length}`);
console.log(`✅ Final unique buildings: ${finalBuildings.length}\n`);

// Show breakdown by type
console.log('📊 Buildings by type:');
const typeCounts = {};
finalBuildings.forEach(b => {
  typeCounts[b.type] = (typeCounts[b.type] || 0) + 1;
});
Object.entries(typeCounts).sort((a, b) => b[1] - a[1]).forEach(([type, count]) => {
  console.log(`   ${type}: ${count}`);
});

// Generate TypeScript building data
function generateRandomValue(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

let tsContent = `/**
 * Filtered Building Data
 * 
 * Buildings filtered to include:
 * ${INCLUDED_TYPES.map(t => `- ${t}`).join('\n * ')}
 * 
 * Plus all named buildings from OSM
 * 
 * Total buildings: ${finalBuildings.length}
 * Generated: ${new Date().toISOString()}
 */

interface BuildingData {
  name: string;
  electricity: number;
  steam: number;
  height: number;
}

const BUILDING_DATA: Record<number, BuildingData> = {\n`;

finalBuildings.forEach(building => {
  const electricity = generateRandomValue(100, 300);
  const steam = generateRandomValue(50, 200);
  const height = Math.round(building.height);
  
  // Clean up name for unnamed buildings
  let displayName = building.name;
  if (displayName.startsWith('Building ') && building.type) {
    // Replace generic name with type
    const typeLabel = building.type.charAt(0).toUpperCase() + building.type.slice(1);
    displayName = `${typeLabel} ${building.id}`;
  }
  
  tsContent += `  ${building.id}: { name: "${displayName}", electricity: ${electricity}, steam: ${steam}, height: ${height} },\n`;
});

tsContent += `};\n\nexport default BUILDING_DATA;\n`;

// Save filtered TypeScript file
fs.writeFileSync('scripts/building-data-filtered.ts', tsContent);
console.log('\n✅ Generated: scripts/building-data-filtered.ts');

// Save filtered JSON for reference
fs.writeFileSync(
  'scripts/filtered-buildings.json',
  JSON.stringify({
    metadata: {
      total: finalBuildings.length,
      includedTypes: INCLUDED_TYPES,
      generatedAt: new Date().toISOString()
    },
    buildings: finalBuildings
  }, null, 2)
);
console.log('✅ Saved reference: scripts/filtered-buildings.json');

console.log('\n🎯 Next step: Copy BUILDING_DATA from building-data-filtered.ts into Map.tsx');
