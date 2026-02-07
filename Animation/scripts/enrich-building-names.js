import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🏗️  Building Name Enrichment System\n');
console.log('═══════════════════════════════════════════════════════\n');

// ── STEP 1: Parse CSV Building Database ────────────────────────────

console.log('📄 Step 1: Loading CSV building database...');

const csvPath = path.join(__dirname, '../src/components/building_metadata.csv');
const csvContent = fs.readFileSync(csvPath, 'utf-8');

// Parse CSV
const lines = csvContent.trim().split('\n');
const headers = lines[0].split(',').map(h => h.replace(/"/g, '').trim());

const csvBuildings = [];
for (let i = 1; i < lines.length; i++) {
  // Simple CSV parser (handles quoted fields)
  const line = lines[i];
  const row = [];
  let currentField = '';
  let inQuotes = false;
  
  for (let j = 0; j < line.length; j++) {
    const char = line[j];
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      row.push(currentField.trim());
      currentField = '';
    } else {
      currentField += char;
    }
  }
  row.push(currentField.trim()); // Last field
  
  const buildingname = row[0] || '';
  const formalname = row[1] || '';
  const alsoknownas = row[2] || '';
  const latitude = parseFloat(row[3]);
  const longitude = parseFloat(row[4]);
  
  // Skip if no coordinates
  if (isNaN(latitude) || isNaN(longitude)) continue;
  
  // Clean building name (remove codes like "(0038)")
  const cleanBuildingName = buildingname.replace(/\s*\(\d+\)\s*$/g, '').trim();
  
  csvBuildings.push({
    buildingname: cleanBuildingName,
    formalname: formalname,
    alsoknownas: alsoknownas,
    latitude,
    longitude,
    // Create search strings (all names in one string for matching)
    searchText: [cleanBuildingName, formalname, alsoknownas]
      .filter(n => n)
      .join('|')
      .toLowerCase()
  });
}

console.log(`✅ Loaded ${csvBuildings.length} buildings from CSV\n`);

// ── STEP 2: Helper Functions ─────────────────────────────────────

// Haversine distance formula (returns meters)
function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371000; // Earth radius in meters
  const φ1 = lat1 * Math.PI / 180;
  const φ2 = lat2 * Math.PI / 180;
  const Δφ = (lat2 - lat1) * Math.PI / 180;
  const Δλ = (lon2 - lon1) * Math.PI / 180;
  
  const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ/2) * Math.sin(Δλ/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  
  return R * c; // Distance in meters
}

// Normalize name for matching
function normalizeName(name) {
  return name
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/\s+(building|hall|laboratory|center|house|tower|complex)$/i, '')
    .replace(/\slaboratory$/i, ' lab')
    .replace(/\slaboratories$/i, ' lab')
    .trim();
}

// Calculate similarity between two names
function calculateNameSimilarity(name1, name2) {
  const n1 = normalizeName(name1);
  const n2 = normalizeName(name2);
  
  // Exact match
  if (n1 === n2) return 1.0;
  
  // Substring match
  if (n1.includes(n2) || n2.includes(n1)) return 0.8;
  
  // Token-based (Jaccard similarity)
  const tokens1 = new Set(n1.split(' ').filter(t => t.length > 2));
  const tokens2 = new Set(n2.split(' ').filter(t => t.length > 2));
  
  if (tokens1.size === 0 || tokens2.size === 0) return 0;
  
  const intersection = new Set([...tokens1].filter(x => tokens2.has(x)));
  const union = new Set([...tokens1, ...tokens2]);
  
  return intersection.size / union.size;
}

// ── STEP 3: Load Mapbox Building Data ────────────────────────────

console.log('🗺️  Step 2: Loading Mapbox building data...');

const mergedPath = path.join(__dirname, 'merged-buildings.json');
const mergedData = JSON.parse(fs.readFileSync(mergedPath, 'utf-8'));
const mapboxBuildings = mergedData.buildings;

console.log(`✅ Loaded ${mapboxBuildings.length} Mapbox buildings`);
console.log(`   Named: ${mergedData.metadata.named}`);
console.log(`   Unnamed: ${mergedData.metadata.unnamed}\n`);

// ── STEP 4: Refine Already-Named Buildings ──────────────────────

console.log('═══════════════════════════════════════════════════════');
console.log('🔍 Step 3: Refining already-named buildings...');
console.log('═══════════════════════════════════════════════════════\n');

const namedBuildings = mapboxBuildings.filter(b => !b.name.startsWith('Building '));
const unnamedBuildings = mapboxBuildings.filter(b => b.name.startsWith('Building '));

console.log(`Processing ${namedBuildings.length} named buildings...`);

let refinedCount = 0;
let refinedBuildings = [];

for (const mapboxBuilding of namedBuildings) {
  let bestMatch = null;
  let bestScore = 0;
  let bestDistance = Infinity;
  
  // Try to find matching CSV building
  for (const csvBuilding of csvBuildings) {
    // Calculate name similarity
    const nameSim = Math.max(
      calculateNameSimilarity(mapboxBuilding.name, csvBuilding.buildingname),
      calculateNameSimilarity(mapboxBuilding.name, csvBuilding.formalname),
      csvBuilding.alsoknownas ? calculateNameSimilarity(mapboxBuilding.name, csvBuilding.alsoknownas) : 0
    );
    
    // If names are similar, check distance
    if (nameSim >= 0.5) {
      const distance = calculateDistance(
        mapboxBuilding.center.lat,
        mapboxBuilding.center.lng,
        csvBuilding.latitude,
        csvBuilding.longitude
      );
      
      // Must be within 50 meters and have good name match
      if (distance < 50 && nameSim > bestScore) {
        bestScore = nameSim;
        bestDistance = distance;
        bestMatch = csvBuilding;
      }
    }
  }
  
  // If we found a good match, use the formal name from CSV
  if (bestMatch && bestScore >= 0.7) {
    const newName = bestMatch.formalname || bestMatch.buildingname;
    
    if (newName !== mapboxBuilding.name) {
      refinedBuildings.push({
        id: mapboxBuilding.id,
        oldName: mapboxBuilding.name,
        newName: newName,
        similarity: bestScore,
        distance: bestDistance
      });
      
      mapboxBuilding.name = newName;
      refinedCount++;
    }
  }
}

console.log(`✅ Refined ${refinedCount} building names\n`);

if (refinedBuildings.length > 0) {
  console.log('Sample refinements:');
  refinedBuildings.slice(0, 5).forEach(r => {
    console.log(`  "${r.oldName}"`);
    console.log(`  → "${r.newName}"`);
    console.log(`  (similarity: ${(r.similarity * 100).toFixed(0)}%, distance: ${r.distance.toFixed(1)}m)\n`);
  });
  if (refinedBuildings.length > 5) {
    console.log(`  ... and ${refinedBuildings.length - 5} more\n`);
  }
}

// ── STEP 5: Name Unnamed Buildings by Coordinates ──────────────

console.log('═══════════════════════════════════════════════════════');
console.log('📍 Step 4: Naming unnamed buildings by coordinates...');
console.log('═══════════════════════════════════════════════════════\n');

console.log(`Processing ${unnamedBuildings.length} unnamed buildings...`);
console.log('(This may take a few seconds)\n');

const DISTANCE_THRESHOLD = 20; // meters
let namedByCoordinates = 0;
let closeMatches = [];
let noMatches = [];

for (let i = 0; i < unnamedBuildings.length; i++) {
  const mapboxBuilding = unnamedBuildings[i];
  
  // Show progress every 100 buildings
  if (i > 0 && i % 100 === 0) {
    console.log(`  Progress: ${i}/${unnamedBuildings.length} buildings processed...`);
  }
  
  let closestCSV = null;
  let closestDistance = Infinity;
  
  // Find closest CSV building
  for (const csvBuilding of csvBuildings) {
    const distance = calculateDistance(
      mapboxBuilding.center.lat,
      mapboxBuilding.center.lng,
      csvBuilding.latitude,
      csvBuilding.longitude
    );
    
    if (distance < closestDistance) {
      closestDistance = distance;
      closestCSV = csvBuilding;
    }
  }
  
  // If close enough, adopt the name
  if (closestDistance <= DISTANCE_THRESHOLD && closestCSV) {
    const newName = closestCSV.formalname || closestCSV.buildingname;
    
    closeMatches.push({
      id: mapboxBuilding.id,
      oldName: mapboxBuilding.name,
      newName: newName,
      distance: closestDistance
    });
    
    mapboxBuilding.name = newName;
    namedByCoordinates++;
  } else {
    noMatches.push({
      id: mapboxBuilding.id,
      distance: closestDistance,
      closestName: closestCSV ? (closestCSV.formalname || closestCSV.buildingname) : 'N/A'
    });
  }
}

console.log(`\n✅ Named ${namedByCoordinates} buildings by coordinate matching\n`);

if (closeMatches.length > 0) {
  console.log('Sample coordinate matches:');
  closeMatches.slice(0, 5).forEach(m => {
    console.log(`  ${m.oldName}`);
    console.log(`  → "${m.newName}"`);
    console.log(`  (distance: ${m.distance.toFixed(1)}m)\n`);
  });
  if (closeMatches.length > 5) {
    console.log(`  ... and ${closeMatches.length - 5} more\n`);
  }
}

// ── STEP 6: Generate Statistics Report ──────────────────────────

console.log('═══════════════════════════════════════════════════════');
console.log('📊 ENRICHMENT RESULTS');
console.log('═══════════════════════════════════════════════════════\n');

const totalNamed = mapboxBuildings.filter(b => !b.name.startsWith('Building ')).length;
const totalUnnamed = mapboxBuildings.filter(b => b.name.startsWith('Building ')).length;

console.log('BEFORE:');
console.log(`  Named:   ${mergedData.metadata.named} (${(mergedData.metadata.named / mapboxBuildings.length * 100).toFixed(1)}%)`);
console.log(`  Unnamed: ${mergedData.metadata.unnamed} (${(mergedData.metadata.unnamed / mapboxBuildings.length * 100).toFixed(1)}%)\n`);

console.log('AFTER:');
console.log(`  Named:   ${totalNamed} (${(totalNamed / mapboxBuildings.length * 100).toFixed(1)}%)`);
console.log(`  Unnamed: ${totalUnnamed} (${(totalUnnamed / mapboxBuildings.length * 100).toFixed(1)}%)\n`);

console.log('IMPROVEMENTS:');
console.log(`  Refined existing names: ${refinedCount}`);
console.log(`  New names from coordinates: ${namedByCoordinates}`);
console.log(`  Total improvement: +${refinedCount + namedByCoordinates} named buildings\n`);

console.log('DISTANCE STATISTICS (coordinate matches):');
if (closeMatches.length > 0) {
  const distances = closeMatches.map(m => m.distance).sort((a, b) => a - b);
  const avgDistance = distances.reduce((a, b) => a + b, 0) / distances.length;
  const medianDistance = distances[Math.floor(distances.length / 2)];
  
  console.log(`  Average: ${avgDistance.toFixed(1)}m`);
  console.log(`  Median:  ${medianDistance.toFixed(1)}m`);
  console.log(`  Min:     ${distances[0].toFixed(1)}m`);
  console.log(`  Max:     ${distances[distances.length - 1].toFixed(1)}m\n`);
}

console.log(`Buildings beyond threshold (no match): ${noMatches.length}`);
if (noMatches.length > 0) {
  const nearMisses = noMatches.filter(n => n.distance < 50).length;
  console.log(`  Within 50m but beyond 20m threshold: ${nearMisses}`);
  if (nearMisses > 0) {
    console.log(`  (Could lower threshold to capture these)\n`);
  }
}

// ── STEP 7: Save Enriched Data ──────────────────────────────────

console.log('\n═══════════════════════════════════════════════════════');
console.log('💾 Step 5: Saving enriched building data...');
console.log('═══════════════════════════════════════════════════════\n');

// Update metadata
mergedData.metadata.named = totalNamed;
mergedData.metadata.unnamed = totalUnnamed;
mergedData.metadata.enrichedAt = new Date().toISOString();
mergedData.metadata.csvSource = 'building_metadata.csv';

// Save back to file
fs.writeFileSync(mergedPath, JSON.stringify(mergedData, null, 2), 'utf-8');

console.log(`✅ Saved enriched data to: ${mergedPath}`);
console.log(`\n📈 Coverage increased from ${(mergedData.metadata.named - (refinedCount + namedByCoordinates)) / mapboxBuildings.length * 100}% to ${(totalNamed / mapboxBuildings.length * 100).toFixed(1)}%\n`);

console.log('⏭️  Next steps:');
console.log('   1. Re-run upgrade-to-filtered-dataset.js to update Map.tsx');
console.log('   2. Re-run analyze-energy-data.js to get new matches');
console.log('   3. Re-run integrate-real-energy-data.js to apply energy values\n');

console.log('✅ Enrichment complete!\n');
