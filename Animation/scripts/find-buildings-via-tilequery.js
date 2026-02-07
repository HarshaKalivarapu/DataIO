import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🔍 Finding Building IDs via Mapbox Tilequery API\n');
console.log('═══════════════════════════════════════════════════════\n');

// ── Configuration ───────────────────────────────────────────────────

const MAPBOX_TOKEN = 'pk.eyJ1IjoiaGFyc2hhbGlzaGFoYmF6IiwiYSI6ImNtNWt6MTczdzBpY3oybHM4YjkyNmR0ajQifQ.gLbYR8d_6EzIh36rrGP1_w';
const TILEQUERY_URL = 'https://api.mapbox.com/v4/mapbox.mapbox-streets-v8/tilequery';
const BATCH_SIZE = 5; // Process in small batches to respect rate limits
const BATCH_DELAY = 1000; // 1 second between batches

// ── Load unmatched energy buildings ─────────────────────────────────

const matchesPath = path.join(__dirname, 'energy-matches.json');
const matchData = JSON.parse(fs.readFileSync(matchesPath, 'utf-8'));
const unmatchedEnergyNames = matchData.unmatchedEnergy;

console.log(`📊 Found ${unmatchedEnergyNames.length} unmatched energy buildings\n`);

// ── Load CSV to get coordinates ─────────────────────────────────────

const csvPath = path.join(__dirname, '../src/components/building_metadata.csv');
const csvContent = fs.readFileSync(csvPath, 'utf-8');

// Parse CSV
const lines = csvContent.trim().split('\n');
const csvBuildings = new Map(); // name -> {lat, lng}

for (let i = 1; i < lines.length; i++) {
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
  row.push(currentField.trim());
  
  const buildingname = row[0] || '';
  const formalname = row[1] || '';
  const latitude = parseFloat(row[3]);
  const longitude = parseFloat(row[4]);
  
  if (!isNaN(latitude) && !isNaN(longitude)) {
    const cleanName = buildingname.replace(/\s*\(\d+\)\s*$/g, '').trim();
    if (cleanName) csvBuildings.set(cleanName.toLowerCase(), { lat: latitude, lng: longitude });
    if (formalname) csvBuildings.set(formalname.toLowerCase(), { lat: latitude, lng: longitude });
  }
}

console.log(`📄 Loaded ${csvBuildings.size} building coordinates from CSV\n`);

// ── Load existing Mapbox buildings ──────────────────────────────────

const mergedPath = path.join(__dirname, 'merged-buildings.json');
const mergedData = JSON.parse(fs.readFileSync(mergedPath, 'utf-8'));
const existingBuildings = new Set(mergedData.buildings.map(b => b.id));

console.log(`🗺️  Loaded ${existingBuildings.size} existing Mapbox building IDs\n`);

// ── Filter to buildings with coordinates ────────────────────────────

const buildingsToQuery = [];
for (const energyName of unmatchedEnergyNames) {
  const coords = csvBuildings.get(energyName.toLowerCase());
  if (coords) {
    buildingsToQuery.push({
      name: energyName,
      lat: coords.lat,
      lng: coords.lng
    });
  }
}

console.log(`🎯 ${buildingsToQuery.length} unmatched buildings have coordinates\n`);

if (buildingsToQuery.length === 0) {
  console.log('❌ No buildings to query. Exiting.\n');
  process.exit(0);
}

// ── Helper: Query Mapbox Tilequery API ─────────────────────────────

async function queryBuildingId(lng, lat) {
  const url = `${TILEQUERY_URL}/${lng},${lat}.json?layers=building&radius=20&limit=1&access_token=${MAPBOX_TOKEN}`;
  
  try {
    const response = await fetch(url);
    
    if (!response.ok) {
      if (response.status === 429) {
        throw new Error('RATE_LIMIT');
      }
      return null;
    }
    
    const data = await response.json();
    
    if (data.features && data.features.length > 0) {
      const feature = data.features[0];
      return {
        id: feature.id,
        distance: feature.properties.tilequery.distance
      };
    }
    
    return null;
  } catch (error) {
    if (error.message === 'RATE_LIMIT') {
      throw error;
    }
    console.error(`   ⚠️  Query failed: ${error.message}`);
    return null;
  }
}

// ── Helper: Delay ───────────────────────────────────────────────────

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ── Main Processing Loop ────────────────────────────────────────────

console.log('═══════════════════════════════════════════════════════');
console.log('🔄 QUERYING MAPBOX TILEQUERY API');
console.log('═══════════════════════════════════════════════════════\n');

console.log(`Processing ${buildingsToQuery.length} buildings in batches of ${BATCH_SIZE}...`);
console.log(`Estimated time: ${Math.ceil(buildingsToQuery.length / BATCH_SIZE * BATCH_DELAY / 1000 / 60)} minutes\n`);

const results = {
  found: [],
  notFound: [],
  alreadyNamed: [],
  errors: []
};

let processed = 0;
let currentBatch = 0;

for (let i = 0; i < buildingsToQuery.length; i += BATCH_SIZE) {
  currentBatch++;
  const batch = buildingsToQuery.slice(i, i + BATCH_SIZE);
  
  console.log(`Batch ${currentBatch}/${Math.ceil(buildingsToQuery.length / BATCH_SIZE)}: Processing ${i + 1}-${Math.min(i + BATCH_SIZE, buildingsToQuery.length)}...`);
  
  const batchPromises = batch.map(async (building) => {
    try {
      const result = await queryBuildingId(building.lng, building.lat);
      
      if (result) {
        const buildingId = result.id;
        
        // Check if this ID exists in our dataset
        if (existingBuildings.has(buildingId)) {
          // Find the building in our dataset
          const mapboxBuilding = mergedData.buildings.find(b => b.id === buildingId);
          
          if (mapboxBuilding.name.startsWith('Building ')) {
            // Unnamed building - we can map the energy name to it!
            results.found.push({
              energyName: building.name,
              mapboxId: buildingId,
              mapboxName: mapboxBuilding.name,
              distance: result.distance,
              lat: building.lat,
              lng: building.lng
            });
            return 'found';
          } else {
            // Already named (might be slight name mismatch)
            results.alreadyNamed.push({
              energyName: building.name,
              mapboxId: buildingId,
              mapboxName: mapboxBuilding.name,
              distance: result.distance
            });
            return 'already_named';
          }
        } else {
          // Building ID not in our dataset
          results.notFound.push({
            name: building.name,
            reason: 'Building ID not in dataset',
            foundId: buildingId
          });
          return 'not_in_dataset';
        }
      } else {
        results.notFound.push({
          name: building.name,
          reason: 'No building found at coordinates'
        });
        return 'not_found';
      }
    } catch (error) {
      if (error.message === 'RATE_LIMIT') {
        results.errors.push({ name: building.name, error: 'Rate limited' });
        return 'rate_limit';
      }
      results.errors.push({ name: building.name, error: error.message });
      return 'error';
    }
  });
  
  await Promise.all(batchPromises);
  processed += batch.length;
  
  const foundSoFar = results.found.length;
  const progressPercent = (processed / buildingsToQuery.length * 100).toFixed(1);
  console.log(`   Progress: ${processed}/${buildingsToQuery.length} (${progressPercent}%) - Found ${foundSoFar} mappable buildings`);
  
  if (i + BATCH_SIZE < buildingsToQuery.length) {
    await delay(BATCH_DELAY);
  }
}

// ── Results Summary ─────────────────────────────────────────────────

console.log('\n═══════════════════════════════════════════════════════');
console.log('📊 TILEQUERY RESULTS');
console.log('═══════════════════════════════════════════════════════\n');

console.log(`✅ New mappable buildings: ${results.found.length}`);
console.log(`🔄 Already named (possible rematches): ${results.alreadyNamed.length}`);
console.log(`❌ Not found: ${results.notFound.length}`);
console.log(`⚠️  Errors: ${results.errors.length}\n`);

if (results.found.length > 0) {
  console.log('🎉 NEW ENERGY-TO-BUILDING MAPPINGS:\n');
  results.found.forEach(r => {
    console.log(`  "${r.energyName}"`);
    console.log(`  → Mapbox ID: ${r.mapboxId}`);
    console.log(`  (distance: ${r.distance.toFixed(1)}m)\n`);
  });
}

if (results.alreadyNamed.length > 0 && results.alreadyNamed.length <= 10) {
  console.log('Already named (might be name mismatches):');
  results.alreadyNamed.forEach(r => {
    console.log(`  "${r.energyName}" → "${r.mapboxName}"`);
  });
  console.log('');
}

// ── Save results ────────────────────────────────────────────────────

const outputPath = path.join(__dirname, 'tilequery-mappings.json');
fs.writeFileSync(outputPath, JSON.stringify(results, null, 2), 'utf-8');
console.log(`💾 Results saved to: ${outputPath}\n`);

console.log('═══════════════════════════════════════════════════════');
console.log('📈 IMPACT ANALYSIS');
console.log('═══════════════════════════════════════════════════════\n');

console.log(`Current energy matches: 124`);
console.log(`Potential new matches: +${results.found.length}`);
console.log(`Expected total: ~${124 + results.found.length}\n`);

if (results.found.length > 0) {
  console.log('⏭️  Next step: Apply these mappings to merged-buildings.json');
  console.log('   These buildings will get their energy names and can be matched.\n');
}

console.log('✅ Tilequery search complete!\n');
