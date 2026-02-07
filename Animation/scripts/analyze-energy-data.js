import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ── Helper: Normalize building name for matching ──────────────────────
function normalizeName(name) {
  return name
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ')
    // Remove common suffixes
    .replace(/\s+(building|hall|laboratory|center|house|tower|complex)$/i, '')
    // Normalize "Lab" vs "Laboratory"
    .replace(/\slaboratory$/i, ' lab')
    .replace(/\slaboratories$/i, ' lab')
    .trim();
}

// ── Helper: Extract significant tokens ──────────────────────────────
function getTokens(name) {
  const stopWords = new Set(['the', 'and', 'of', 'for', 'at', 'to', 'a', 'an']);
  return normalizeName(name)
    .split(' ')
    .filter(token => token.length > 2 && !stopWords.has(token));
}

// ── Helper: Calculate similarity score ──────────────────────────────
function calculateSimilarity(name1, name2) {
  const tokens1 = new Set(getTokens(name1));
  const tokens2 = new Set(getTokens(name2));
  
  if (tokens1.size === 0 || tokens2.size === 0) return 0;
  
  const intersection = new Set([...tokens1].filter(x => tokens2.has(x)));
  const union = new Set([...tokens1, ...tokens2]);
  
  return intersection.size / union.size; // Jaccard similarity
}

// ── Main Analysis ──────────────────────────────────────────────────
console.log('🔍 Analyzing energy data and matching building names...\n');

// 1. Load energy data
const energyDataPath = path.join(__dirname, '../src/components/building_windowsum.json');
const energyData = JSON.parse(fs.readFileSync(energyDataPath, 'utf-8'));
const energyBuildings = Object.keys(energyData);
console.log(`📊 Energy data loaded: ${energyBuildings.length} buildings`);

// 2. Extract building names from Map.tsx
const mapPath = path.join(__dirname, '../src/components/Map.tsx');
const mapContent = fs.readFileSync(mapPath, 'utf-8');

// Find BUILDING_DATA object
const buildingDataMatch = mapContent.match(/const BUILDING_DATA[^{]*{([^}]+(?:{[^}]*}[^}]*)*?)};/s);
if (!buildingDataMatch) {
  console.error('❌ Could not find BUILDING_DATA in Map.tsx');
  process.exit(1);
}

// Extract building entries (id: { name: "...", ... })
const buildingEntries = [];
const buildingRegex = /(\d+):\s*{\s*name:\s*["']([^"']+)["']/g;
let match;
while ((match = buildingRegex.exec(buildingDataMatch[1])) !== null) {
  buildingEntries.push({
    id: match[1],
    name: match[2]
  });
}

console.log(`🏛️  Map buildings loaded: ${buildingEntries.length} buildings\n`);

// 3. Perform multi-pass matching
const matches = [];
const manualReviewNeeded = [];
const unmatchedEnergy = new Set(energyBuildings);
const unmatchedMap = new Set(buildingEntries.map(b => b.name));

// Pass 1: Exact match (case-insensitive)
console.log('Pass 1: Exact matching...');
for (const mapBuilding of buildingEntries) {
  for (const energyName of energyBuildings) {
    if (mapBuilding.name.toLowerCase() === energyName.toLowerCase()) {
      matches.push({
        mapId: mapBuilding.id,
        mapName: mapBuilding.name,
        energyName: energyName,
        energyValue: energyData[energyName],
        matchType: 'exact',
        confidence: 1.0
      });
      unmatchedEnergy.delete(energyName);
      unmatchedMap.delete(mapBuilding.name);
    }
  }
}
console.log(`  ✓ ${matches.length} exact matches\n`);

// Pass 2: Substring match (one contains the other)
console.log('Pass 2: Substring matching...');
let pass2Count = 0;
for (const mapBuilding of buildingEntries) {
  if (!unmatchedMap.has(mapBuilding.name)) continue;
  
  for (const energyName of unmatchedEnergy) {
    const mapLower = mapBuilding.name.toLowerCase();
    const energyLower = energyName.toLowerCase();
    
    if (mapLower.includes(energyLower) || energyLower.includes(mapLower)) {
      matches.push({
        mapId: mapBuilding.id,
        mapName: mapBuilding.name,
        energyName: energyName,
        energyValue: energyData[energyName],
        matchType: 'substring',
        confidence: 0.8
      });
      unmatchedEnergy.delete(energyName);
      unmatchedMap.delete(mapBuilding.name);
      pass2Count++;
      break;
    }
  }
}
console.log(`  ✓ ${pass2Count} substring matches\n`);

// Pass 3: Normalized match (remove common words)
console.log('Pass 3: Normalized matching...');
let pass3Count = 0;
for (const mapBuilding of buildingEntries) {
  if (!unmatchedMap.has(mapBuilding.name)) continue;
  
  const normalizedMap = normalizeName(mapBuilding.name);
  
  for (const energyName of unmatchedEnergy) {
    const normalizedEnergy = normalizeName(energyName);
    
    if (normalizedMap === normalizedEnergy) {
      matches.push({
        mapId: mapBuilding.id,
        mapName: mapBuilding.name,
        energyName: energyName,
        energyValue: energyData[energyName],
        matchType: 'normalized',
        confidence: 0.9
      });
      unmatchedEnergy.delete(energyName);
      unmatchedMap.delete(mapBuilding.name);
      pass3Count++;
      break;
    }
  }
}
console.log(`  ✓ ${pass3Count} normalized matches\n`);

// Pass 4: Token-based fuzzy matching (review needed)
console.log('Pass 4: Token-based fuzzy matching...');
let pass4Count = 0;
for (const mapBuilding of buildingEntries) {
  if (!unmatchedMap.has(mapBuilding.name)) continue;
  
  let bestMatch = null;
  let bestScore = 0;
  
  for (const energyName of unmatchedEnergy) {
    const score = calculateSimilarity(mapBuilding.name, energyName);
    if (score > bestScore && score >= 0.4) { // Lowered from 0.5 to 0.4 for more flexible matching
      bestScore = score;
      bestMatch = energyName;
    }
  }
  
  if (bestMatch) {
    manualReviewNeeded.push({
      mapId: mapBuilding.id,
      mapName: mapBuilding.name,
      energyName: bestMatch,
      energyValue: energyData[bestMatch],
      matchType: 'fuzzy',
      confidence: bestScore
    });
    pass4Count++;
  }
}
console.log(`  ⚠️  ${pass4Count} fuzzy matches (need review)\n`);

// 4. Calculate statistics on matched energy values
console.log('═══════════════════════════════════════════════════════');
console.log('📈 ENERGY DATA STATISTICS');
console.log('═══════════════════════════════════════════════════════\n');

const matchedValues = matches.map(m => m.energyValue).sort((a, b) => a - b);
if (matchedValues.length > 0) {
  const min = matchedValues[0];
  const max = matchedValues[matchedValues.length - 1];
  const median = matchedValues[Math.floor(matchedValues.length / 2)];
  const mean = matchedValues.reduce((a, b) => a + b, 0) / matchedValues.length;
  
  const p10 = matchedValues[Math.floor(matchedValues.length * 0.10)];
  const p25 = matchedValues[Math.floor(matchedValues.length * 0.25)];
  const p75 = matchedValues[Math.floor(matchedValues.length * 0.75)];
  const p90 = matchedValues[Math.floor(matchedValues.length * 0.90)];
  const p95 = matchedValues[Math.floor(matchedValues.length * 0.95)];
  const p99 = matchedValues[Math.floor(matchedValues.length * 0.99)];
  
  console.log(`Matched buildings: ${matchedValues.length}`);
  console.log(`Min:     ${min.toExponential(2)}`);
  console.log(`10th %:  ${p10.toExponential(2)}`);
  console.log(`25th %:  ${p25.toExponential(2)}`);
  console.log(`Median:  ${median.toExponential(2)}`);
  console.log(`Mean:    ${mean.toExponential(2)}`);
  console.log(`75th %:  ${p75.toExponential(2)}`);
  console.log(`90th %:  ${p90.toExponential(2)}`);
  console.log(`95th %:  ${p95.toExponential(2)}`);
  console.log(`99th %:  ${p99.toExponential(2)}`);
  console.log(`Max:     ${max.toExponential(2)}`);
  
  // Identify outliers (top 1%)
  console.log('\n🔥 TOP OUTLIERS (will be capped at darkest pink):');
  const outlierThreshold = p99;
  const outliers = matches
    .filter(m => m.energyValue > outlierThreshold)
    .sort((a, b) => b.energyValue - a.energyValue);
  
  outliers.slice(0, 10).forEach(o => {
    console.log(`  • ${o.mapName}: ${o.energyValue.toExponential(2)}`);
  });
  
  console.log(`\n📏 RECOMMENDED SCALE:`);
  console.log(`  Min for scale: ${min.toExponential(2)}`);
  console.log(`  Max for scale: ${p99.toExponential(2)} (99th percentile)`);
  console.log(`  Buildings > p99: ${outliers.length} (will be darkest pink)`);
  console.log(`  Log10(min): ${Math.log10(min).toFixed(2)}`);
  console.log(`  Log10(p99): ${Math.log10(p99).toFixed(2)}`);
}

// 5. Output matching results
console.log('\n═══════════════════════════════════════════════════════');
console.log('✅ SUCCESSFUL MATCHES');
console.log('═══════════════════════════════════════════════════════\n');
console.log(`Total: ${matches.length} buildings matched\n`);

// Show first 10 matches
matches.slice(0, 10).forEach(m => {
  console.log(`${m.mapName}`);
  console.log(`  → ${m.energyName}`);
  console.log(`  Energy: ${m.energyValue.toExponential(2)} (${m.matchType}, confidence: ${m.confidence})\n`);
});
if (matches.length > 10) {
  console.log(`... and ${matches.length - 10} more\n`);
}

// 6. Manual review needed
if (manualReviewNeeded.length > 0) {
  console.log('═══════════════════════════════════════════════════════');
  console.log('⚠️  FUZZY MATCHES - MANUAL REVIEW RECOMMENDED');
  console.log('═══════════════════════════════════════════════════════\n');
  
  manualReviewNeeded
    .sort((a, b) => b.confidence - a.confidence)
    .forEach(m => {
      console.log(`[${(m.confidence * 100).toFixed(0)}%] ${m.mapName}`);
      console.log(`      → ${m.energyName}`);
      console.log(`      Energy: ${m.energyValue.toExponential(2)}\n`);
    });
}

// 7. Unmatched buildings
console.log('═══════════════════════════════════════════════════════');
console.log('❌ UNMATCHED BUILDINGS');
console.log('═══════════════════════════════════════════════════════\n');

console.log(`From Map.tsx (will be GRAY): ${unmatchedMap.size} buildings`);
[...unmatchedMap].slice(0, 20).forEach(name => console.log(`  • ${name}`));
if (unmatchedMap.size > 20) {
  console.log(`  ... and ${unmatchedMap.size - 20} more`);
}

console.log(`\nFrom energy data (unused): ${unmatchedEnergy.size} buildings`);
[...unmatchedEnergy].slice(0, 20).forEach(name => console.log(`  • ${name}`));
if (unmatchedEnergy.size > 20) {
  console.log(`  ... and ${unmatchedEnergy.size - 20} more`);
}

// 8. Save matching results to JSON for next script
const outputPath = path.join(__dirname, 'energy-matches.json');
const output = {
  matches,
  manualReview: manualReviewNeeded,
  unmatchedMap: [...unmatchedMap],
  unmatchedEnergy: [...unmatchedEnergy],
  statistics: matchedValues.length > 0 ? {
    min: matchedValues[0],
    max: matchedValues[matchedValues.length - 1],
    p99: matchedValues[Math.floor(matchedValues.length * 0.99)],
    logMin: Math.log10(matchedValues[0]),
    logP99: Math.log10(matchedValues[Math.floor(matchedValues.length * 0.99)])
  } : null
};

fs.writeFileSync(outputPath, JSON.stringify(output, null, 2));
console.log(`\n💾 Results saved to: ${outputPath}`);
console.log('\n✅ Analysis complete! Review the matches above.\n');
