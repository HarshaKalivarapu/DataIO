import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🔄 Integrating real energy data into Map.tsx...\n');

// 1. Load matching results
const matchesPath = path.join(__dirname, 'energy-matches.json');
if (!fs.existsSync(matchesPath)) {
  console.error('❌ energy-matches.json not found! Run analyze-energy-data.js first.');
  process.exit(1);
}

const matchData = JSON.parse(fs.readFileSync(matchesPath, 'utf-8'));
const { matches, manualReview, statistics } = matchData;

console.log(`📋 Loaded ${matches.length} confirmed matches`);
console.log(`📋 Loaded ${manualReview.length} fuzzy matches (will include)`);

// Combine all matches (confident + fuzzy)
const allMatches = [...matches, ...manualReview];
console.log(`📋 Total matches to apply: ${allMatches.length}\n`);

// Create lookup: buildingId -> energyValue
const energyLookup = new Map();
allMatches.forEach(m => {
  energyLookup.set(m.mapId, m.energyValue);
});

// 2. Read Map.tsx
const mapPath = path.join(__dirname, '../src/components/Map.tsx');
let mapContent = fs.readFileSync(mapPath, 'utf-8');

// 3. Find and update each building entry
console.log('Updating building data...');

let updatedCount = 0;
let grayCount = 0;

// Regex to match building entries: id: { name: "...", electricity: ..., totalEnergy: ... }
const buildingRegex = /(\d+):\s*\{\s*name:\s*["']([^"']+)["'],\s*electricity:\s*[\d.]+,\s*steam:\s*[\d.]+,\s*heat:\s*[\d.]+,\s*gas:\s*[\d.]+,\s*cooling:\s*[\d.]+,\s*totalEnergy:\s*[\d.]+,\s*height:\s*[\d.]+\s*\}/g;

mapContent = mapContent.replace(buildingRegex, (fullMatch, id, name) => {
  const energyValue = energyLookup.get(id);
  
  if (energyValue !== undefined) {
    // Has real energy data - replace totalEnergy with real value
    const updated = fullMatch.replace(
      /totalEnergy:\s*[\d.]+/,
      `totalEnergy: ${energyValue}`
    );
    updatedCount++;
    return updated;
  } else {
    // No energy data - set to -1 (will be gray)
    const updated = fullMatch.replace(
      /totalEnergy:\s*[\d.]+/,
      `totalEnergy: -1`
    );
    grayCount++;
    return updated;
  }
});

// 4. Write updated Map.tsx
fs.writeFileSync(mapPath, mapContent, 'utf-8');

console.log(`  ✅ Updated ${updatedCount} buildings with real energy data`);
console.log(`  🔘 Set ${grayCount} buildings to gray (no data)`);

// 5. Display statistics for reference
console.log('\n═══════════════════════════════════════════════════════');
console.log('📊 ENERGY SCALE INFORMATION');
console.log('═══════════════════════════════════════════════════════\n');

if (statistics) {
  console.log(`Min value:           ${statistics.min.toExponential(2)}`);
  console.log(`99th percentile:     ${statistics.p99.toExponential(2)}`);
  console.log(`Max value (outlier): ${statistics.max.toExponential(2)}`);
  console.log(`\nLog10 scale:`);
  console.log(`  Min:  ${statistics.logMin.toFixed(2)}`);
  console.log(`  P99:  ${statistics.logP99.toFixed(2)}`);
  console.log(`\nNext step: Update getColorForValue() in Map.tsx with these values.`);
}

console.log('\n✅ Integration complete!\n');
console.log('📝 Next steps:');
console.log('   1. Update the getColorForValue() function for totalEnergy');
console.log('   2. Use log scale: log10(value)');
console.log('   3. Gray for value === -1');
console.log('   4. Cap outliers at t = 1.0\n');
