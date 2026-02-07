import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🔄 Upgrading Map.tsx to 989-building merged dataset...\n');

// 1. Load merged buildings (pre-filtering, has better name coverage)
const mergedPath = path.join(__dirname, 'merged-buildings.json');
const mergedData = JSON.parse(fs.readFileSync(mergedPath, 'utf-8'));
const buildings = mergedData.buildings;

console.log(`📊 Loaded ${buildings.length} buildings from merged dataset`);
console.log(`📝 Named buildings: ${mergedData.metadata.named}`);

// 2. Generate random but deterministic utility values (using building ID as seed)
function seededRandom(id, index) {
  // Simple hash function for deterministic "randomness"
  const hash = (id * 2654435761 + index * 1103515245) >>> 0;
  return (hash % 300) + 1; // 1-300 range
}

// 3. Build BUILDING_DATA object
let buildingDataLines = [];

buildings.forEach(building => {
  const electricity = seededRandom(building.id, 1);
  const steam = seededRandom(building.id, 2);
  const heat = seededRandom(building.id, 3);
  const gas = seededRandom(building.id, 4);
  const cooling = seededRandom(building.id, 5);
  const totalEnergy = electricity + steam + heat + gas + cooling; // Will be replaced with real data
  
  const line = `  ${building.id}: { name: "${building.name}", electricity: ${electricity}, steam: ${steam}, heat: ${heat}, gas: ${gas}, cooling: ${cooling}, totalEnergy: ${totalEnergy}, height: ${building.height} }`;
  buildingDataLines.push(line);
});

const buildingDataString = `const BUILDING_DATA = {\n${buildingDataLines.join(',\n')}\n};`;

console.log(`✅ Generated BUILDING_DATA with ${buildingDataLines.length} entries`);

// 4. Read Map.tsx
const mapPath = path.join(__dirname, '../src/components/Map.tsx');
let mapContent = fs.readFileSync(mapPath, 'utf-8');

// 5. Find and replace BUILDING_DATA
const buildingDataRegex = /const BUILDING_DATA[^{]*=\s*{[^}]+(?:{[^}]*}[^}]*)*?};/s;
const match = mapContent.match(buildingDataRegex);

if (!match) {
  console.error('❌ Could not find BUILDING_DATA in Map.tsx');
  process.exit(1);
}

console.log(`📝 Found existing BUILDING_DATA (${match[0].length} characters)`);

// Replace BUILDING_DATA
mapContent = mapContent.replace(buildingDataRegex, buildingDataString);

// 6. Write back to Map.tsx
fs.writeFileSync(mapPath, mapContent, 'utf-8');

console.log(`✅ Updated Map.tsx with ${buildings.length} buildings`);
console.log('\n📊 Summary:');
console.log(`  • Total buildings: ${buildings.length} (merged dataset)`);
console.log(`  • Named buildings: ${mergedData.metadata.named}`);
console.log(`  • Unnamed buildings: ${mergedData.metadata.unnamed}`);
console.log(`  • All buildings initialized with mock utility data`);
console.log(`  • totalEnergy set to sum of 5 utilities (will be replaced with real data)`);
console.log(`  • Ready for energy data matching\n`);
console.log('⏭️  Next step: Re-run energy data matching scripts when ready\n');
