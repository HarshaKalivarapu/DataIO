import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🌍 OpenStreetMap Building Name Enrichment\n');
console.log('═══════════════════════════════════════════════════════\n');

// ── Configuration ───────────────────────────────────────────────────

const OVERPASS_API = 'https://overpass-api.de/api/interpreter';
const SEARCH_RADIUS = 20; // meters
const BATCH_SIZE = 10; // requests per batch
const BATCH_DELAY = 2000; // milliseconds between batches (rate limiting)

// ── Load Mapbox Buildings ───────────────────────────────────────────

console.log('📂 Loading Mapbox building data...');

const mergedPath = path.join(__dirname, 'merged-buildings.json');
const mergedData = JSON.parse(fs.readFileSync(mergedPath, 'utf-8'));
const mapboxBuildings = mergedData.buildings;

const unnamedBuildings = mapboxBuildings.filter(b => b.name.startsWith('Building '));
console.log(`✅ Found ${unnamedBuildings.length} unnamed buildings\n`);

// ── Helper: Query OSM for building name ────────────────────────────

async function queryOSMBuildingName(lat, lng) {
  // Overpass QL query: find buildings within radius
  const query = `
    [out:json][timeout:10];
    (
      way["building"](around:${SEARCH_RADIUS},${lat},${lng});
      way["name"](around:${SEARCH_RADIUS},${lat},${lng});
      relation["building"](around:${SEARCH_RADIUS},${lat},${lng});
    );
    out tags;
  `;

  try {
    const response = await fetch(OVERPASS_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `data=${encodeURIComponent(query)}`
    });

    if (!response.ok) {
      if (response.status === 429) {
        throw new Error('RATE_LIMIT');
      }
      return null;
    }

    const data = await response.json();
    
    // Look for elements with name tag
    if (data.elements && data.elements.length > 0) {
      for (const element of data.elements) {
        if (element.tags && element.tags.name) {
          return element.tags.name;
        }
      }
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
console.log('🔄 QUERYING OPENSTREETMAP');
console.log('═══════════════════════════════════════════════════════\n');

console.log(`Processing ${unnamedBuildings.length} buildings in batches of ${BATCH_SIZE}...`);
console.log(`Estimated time: ${Math.ceil(unnamedBuildings.length / BATCH_SIZE * BATCH_DELAY / 1000 / 60)} minutes\n`);

const results = {
  named: [],
  notFound: [],
  errors: []
};

let processed = 0;
let currentBatch = 0;

// Process in batches
for (let i = 0; i < unnamedBuildings.length; i += BATCH_SIZE) {
  currentBatch++;
  const batch = unnamedBuildings.slice(i, i + BATCH_SIZE);
  
  console.log(`Batch ${currentBatch}/${Math.ceil(unnamedBuildings.length / BATCH_SIZE)}: Processing buildings ${i + 1}-${Math.min(i + BATCH_SIZE, unnamedBuildings.length)}...`);
  
  // Process batch in parallel
  const batchPromises = batch.map(async (building) => {
    try {
      const osmName = await queryOSMBuildingName(building.center.lat, building.center.lng);
      
      if (osmName) {
        results.named.push({
          id: building.id,
          oldName: building.name,
          newName: osmName,
          lat: building.center.lat,
          lng: building.center.lng
        });
        building.name = osmName; // Update in place
        return 'named';
      } else {
        results.notFound.push(building.id);
        return 'not_found';
      }
    } catch (error) {
      if (error.message === 'RATE_LIMIT') {
        results.errors.push({ id: building.id, error: 'Rate limited' });
        return 'rate_limit';
      }
      results.errors.push({ id: building.id, error: error.message });
      return 'error';
    }
  });
  
  await Promise.all(batchPromises);
  processed += batch.length;
  
  // Show progress
  const namedSoFar = results.named.length;
  const progressPercent = (processed / unnamedBuildings.length * 100).toFixed(1);
  console.log(`   Progress: ${processed}/${unnamedBuildings.length} (${progressPercent}%) - Found ${namedSoFar} names so far`);
  
  // Delay between batches to respect rate limits
  if (i + BATCH_SIZE < unnamedBuildings.length) {
    await delay(BATCH_DELAY);
  }
}

// ── Results Summary ─────────────────────────────────────────────────

console.log('\n═══════════════════════════════════════════════════════');
console.log('📊 OSM ENRICHMENT RESULTS');
console.log('═══════════════════════════════════════════════════════\n');

console.log(`✅ Successfully named: ${results.named.length}`);
console.log(`❌ Not found in OSM: ${results.notFound.length}`);
console.log(`⚠️  Errors: ${results.errors.length}\n`);

if (results.named.length > 0) {
  console.log('Sample newly named buildings:');
  results.named.slice(0, 20).forEach(r => {
    console.log(`  ${r.oldName} → "${r.newName}"`);
  });
  if (results.named.length > 20) {
    console.log(`  ... and ${results.named.length - 20} more\n`);
  } else {
    console.log('');
  }
}

// ── Update Statistics ───────────────────────────────────────────────

const oldNamedCount = mergedData.metadata.named;
const newNamedCount = mapboxBuildings.filter(b => !b.name.startsWith('Building ')).length;

console.log('BEFORE OSM QUERY:');
console.log(`  Named:   ${oldNamedCount} (${(oldNamedCount / mapboxBuildings.length * 100).toFixed(1)}%)`);
console.log(`  Unnamed: ${mergedData.metadata.unnamed} (${(mergedData.metadata.unnamed / mapboxBuildings.length * 100).toFixed(1)}%)\n`);

console.log('AFTER OSM QUERY:');
console.log(`  Named:   ${newNamedCount} (${(newNamedCount / mapboxBuildings.length * 100).toFixed(1)}%)`);
console.log(`  Unnamed: ${mapboxBuildings.length - newNamedCount} (${((mapboxBuildings.length - newNamedCount) / mapboxBuildings.length * 100).toFixed(1)}%)\n`);

console.log(`Total improvement: +${results.named.length} buildings named\n`);

// ── Save Enriched Data ──────────────────────────────────────────────

console.log('═══════════════════════════════════════════════════════');
console.log('💾 SAVING ENRICHED DATA');
console.log('═══════════════════════════════════════════════════════\n');

// Update metadata
mergedData.metadata.named = newNamedCount;
mergedData.metadata.unnamed = mapboxBuildings.length - newNamedCount;
mergedData.metadata.osmEnrichedAt = new Date().toISOString();
mergedData.metadata.osmEnrichedCount = results.named.length;

// Save
fs.writeFileSync(mergedPath, JSON.stringify(mergedData, null, 2), 'utf-8');
console.log(`✅ Saved to: ${mergedPath}`);

// Save detailed results for reference
const resultsPath = path.join(__dirname, 'osm-enrichment-results.json');
fs.writeFileSync(resultsPath, JSON.stringify(results, null, 2), 'utf-8');
console.log(`✅ Detailed results saved to: ${resultsPath}\n`);

console.log('⏭️  Next steps:');
console.log('   1. Re-run upgrade-to-filtered-dataset.js to update Map.tsx');
console.log('   2. Re-run analyze-energy-data.js to see new matches');
console.log('   3. Re-run integrate-real-energy-data.js to apply energy values\n');

console.log('✅ OSM enrichment complete!\n');
