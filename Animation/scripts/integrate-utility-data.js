import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🔄 Integrating all utility data into Map.tsx...\n');

// ── Load utility data ───────────────────────────────────────────────

const utilityMapsPath = path.join(__dirname, '../src/components/utility_maps.json');
const utilityData = JSON.parse(fs.readFileSync(utilityMapsPath, 'utf-8'));

console.log('📊 Loaded utility data for:');
console.log(`   - ELECTRICITY: ${Object.keys(utilityData.ELECTRICITY).length} buildings`);
console.log(`   - GAS: ${Object.keys(utilityData.GAS).length} buildings`);
console.log(`   - STEAM: ${Object.keys(utilityData.STEAM).length} buildings`);
console.log(`   - COOLING: ${Object.keys(utilityData.COOLING).length} buildings`);
console.log(`   - HEAT: ${Object.keys(utilityData.HEAT).length} buildings\n`);

// ── Load energy matches ─────────────────────────────────────────────

const matchesPath = path.join(__dirname, 'energy-matches.json');
const matchData = JSON.parse(fs.readFileSync(matchesPath, 'utf-8'));

const allMatches = matchData.matches || [];

console.log(`📋 Loaded ${allMatches.length} building matches\n`);

// ── Load Map.tsx ────────────────────────────────────────────────────

const mapPath = path.join(__dirname, '../src/components/Map.tsx');
let mapContent = fs.readFileSync(mapPath, 'utf-8');

// ── Extract BUILDING_DATA ───────────────────────────────────────────

const buildingDataMatch = mapContent.match(/const BUILDING_DATA = \{([\s\S]*?)\n\};/);
if (!buildingDataMatch) {
  console.error('❌ Could not find BUILDING_DATA in Map.tsx');
  process.exit(1);
}

const buildingsText = buildingDataMatch[1];
const buildingEntries = [];

// Parse building entries - IDs can be numbers, names are in quotes
const regex = /(\d+):\s*\{\s*name:\s*"([^"]+)",\s*electricity:\s*([-\d.e+]+),\s*steam:\s*([-\d.e+]+),\s*heat:\s*([-\d.e+]+),\s*gas:\s*([-\d.e+]+),\s*cooling:\s*([-\d.e+]+),\s*totalEnergy:\s*([-\d.e+]+),\s*height:\s*([\d.]+)\s*\}/g;

let match;
while ((match = regex.exec(buildingsText)) !== null) {
  buildingEntries.push({
    id: match[1],
    name: match[2],
    electricity: parseFloat(match[3]),
    steam: parseFloat(match[4]),
    heat: parseFloat(match[5]),
    gas: parseFloat(match[6]),
    cooling: parseFloat(match[7]),
    totalEnergy: parseFloat(match[8]),
    height: parseFloat(match[9])
  });
}

console.log(`📖 Parsed ${buildingEntries.length} buildings from Map.tsx\n`);

// ── Create reverse lookup: energy name -> mapbox building ───────────

const energyToMapbox = new Map();
for (const match of allMatches) {
  energyToMapbox.set(match.energyName, match.mapName);
}

// ── Apply utility values to buildings ───────────────────────────────

let updatedCount = {
  electricity: 0,
  gas: 0,
  steam: 0,
  cooling: 0,
  heat: 0
};

const utilities = ['electricity', 'gas', 'steam', 'cooling', 'heat'];
const utilityKeys = {
  electricity: 'ELECTRICITY',
  gas: 'GAS',
  steam: 'STEAM',
  cooling: 'COOLING',
  heat: 'HEAT'
};

// Statistics tracking
const utilityStats = {
  electricity: { values: [], min: Infinity, max: -Infinity, p99: 0 },
  gas: { values: [], min: Infinity, max: -Infinity, p99: 0 },
  steam: { values: [], min: Infinity, max: -Infinity, p99: 0 },
  cooling: { values: [], min: Infinity, max: -Infinity, p99: 0 },
  heat: { values: [], min: Infinity, max: -Infinity, p99: 0 }
};

for (const building of buildingEntries) {
  // Find if this building has energy data for any utility
  let energyName = null;
  
  // Check if this mapbox building name matches any energy building
  for (const [eName, mName] of energyToMapbox.entries()) {
    if (mName === building.name) {
      energyName = eName;
      break;
    }
  }
  
  if (energyName) {
    // Update each utility if data exists
    for (const utility of utilities) {
      const utilityKey = utilityKeys[utility];
      const value = utilityData[utilityKey][energyName];
      
      if (value !== undefined && value !== null) {
        building[utility] = value;
        updatedCount[utility]++;
        
        // Track statistics
        utilityStats[utility].values.push(value);
        utilityStats[utility].min = Math.min(utilityStats[utility].min, value);
        utilityStats[utility].max = Math.max(utilityStats[utility].max, value);
      } else {
        // Set to -1 if no data for this utility
        building[utility] = -1;
      }
    }
  } else {
    // No energy data for this building - set all utilities to -1
    for (const utility of utilities) {
      building[utility] = -1;
    }
  }
}

// Calculate p99 for each utility
for (const utility of utilities) {
  const values = utilityStats[utility].values.sort((a, b) => a - b);
  if (values.length > 0) {
    const p99Index = Math.floor(values.length * 0.99);
    utilityStats[utility].p99 = values[p99Index];
  }
}

console.log('Updating building data...');
for (const utility of utilities) {
  const count = updatedCount[utility];
  const noDataCount = buildingEntries.length - count;
  console.log(`  ✅ ${utility.toUpperCase()}: ${count} buildings with data, ${noDataCount} set to gray`);
}
console.log('');

// ── Rebuild BUILDING_DATA string ────────────────────────────────────

let newBuildingsText = '';
for (const building of buildingEntries) {
  newBuildingsText += `  ${building.id}: { name: "${building.name}", electricity: ${building.electricity}, steam: ${building.steam}, heat: ${building.heat}, gas: ${building.gas}, cooling: ${building.cooling}, totalEnergy: ${building.totalEnergy}, height: ${building.height} },\n`;
}

const newBuildingData = `const BUILDING_DATA = {\n${newBuildingsText}};`;

// Replace in Map.tsx
const oldBuildingDataFull = `const BUILDING_DATA = {${buildingsText}\n};`;
mapContent = mapContent.replace(oldBuildingDataFull, newBuildingData);

fs.writeFileSync(mapPath, mapContent, 'utf-8');

console.log('═══════════════════════════════════════════════════════');
console.log('📊 UTILITY SCALE INFORMATION');
console.log('═══════════════════════════════════════════════════════\n');

for (const utility of utilities) {
  const stats = utilityStats[utility];
  if (stats.values.length > 0) {
    console.log(`${utility.toUpperCase()}:`);
    console.log(`  Min value:       ${stats.min.toExponential(2)}`);
    console.log(`  99th percentile: ${stats.p99.toExponential(2)}`);
    console.log(`  Max value:       ${stats.max.toExponential(2)}`);
    console.log(`  Log10 scale:`);
    console.log(`    Min:  ${Math.log10(stats.min).toFixed(2)}`);
    console.log(`    P99:  ${Math.log10(stats.p99).toFixed(2)}`);
    console.log('');
  }
}

console.log('✅ All utility data integration complete!\n');

console.log('📝 The getColorForValue() function already handles all utilities.');
console.log('   Gray (value === -1) will be shown for buildings with no data.\n');
