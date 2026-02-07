import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🔍 Validating Energy Building Locations\n');
console.log('═══════════════════════════════════════════════════════\n');

// ── Load energy matches (has list of unmatched buildings) ──────────

const matchesPath = path.join(__dirname, 'energy-matches.json');
const matchData = JSON.parse(fs.readFileSync(matchesPath, 'utf-8'));
const unmatchedEnergyNames = matchData.unmatchedEnergy;

console.log(`📊 Found ${unmatchedEnergyNames.length} unmatched energy buildings\n`);

// ── Load CSV building metadata (has coordinates) ────────────────────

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
    // Store both names
    const cleanName = buildingname.replace(/\s*\(\d+\)\s*$/g, '').trim();
    if (cleanName) csvBuildings.set(cleanName.toLowerCase(), { lat: latitude, lng: longitude });
    if (formalname) csvBuildings.set(formalname.toLowerCase(), { lat: latitude, lng: longitude });
  }
}

console.log(`📄 Loaded ${csvBuildings.size} building coordinates from CSV\n`);

// ── Load Mapbox buildings ───────────────────────────────────────────

const mergedPath = path.join(__dirname, 'merged-buildings.json');
const mergedData = JSON.parse(fs.readFileSync(mergedPath, 'utf-8'));
const mapboxBuildings = mergedData.buildings;

const unnamedMapbox = mapboxBuildings.filter(b => b.name.startsWith('Building '));
console.log(`🗺️  Mapbox has ${unnamedMapbox.length} unnamed buildings\n`);

// ── Distance calculation ────────────────────────────────────────────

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
  
  return R * c;
}

// ── Check which unmatched energy buildings have coordinates ─────────

console.log('═══════════════════════════════════════════════════════');
console.log('🎯 VALIDATION RESULTS');
console.log('═══════════════════════════════════════════════════════\n');

const foundInCSV = [];
const notFoundInCSV = [];
const matchableInMapbox = [];
const notMatchableInMapbox = [];

for (const energyName of unmatchedEnergyNames) {
  const coords = csvBuildings.get(energyName.toLowerCase());
  
  if (coords) {
    foundInCSV.push({ name: energyName, coords });
    
    // Check if any unnamed Mapbox building is near these coordinates
    let closestMapbox = null;
    let closestDistance = Infinity;
    
    for (const mapboxBuilding of unnamedMapbox) {
      const distance = calculateDistance(
        coords.lat,
        coords.lng,
        mapboxBuilding.center.lat,
        mapboxBuilding.center.lng
      );
      
      if (distance < closestDistance) {
        closestDistance = distance;
        closestMapbox = mapboxBuilding;
      }
    }
    
    if (closestDistance < 50) { // Within 50 meters
      matchableInMapbox.push({
        name: energyName,
        mapboxId: closestMapbox.id,
        distance: closestDistance
      });
    } else {
      notMatchableInMapbox.push({
        name: energyName,
        distance: closestDistance
      });
    }
  } else {
    notFoundInCSV.push(energyName);
  }
}

console.log('📍 ENERGY BUILDINGS WITH COORDINATES IN CSV:');
console.log(`   Total: ${foundInCSV.length}/${unmatchedEnergyNames.length}\n`);

console.log('✅ POTENTIALLY MATCHABLE (unnamed Mapbox building within 50m):');
console.log(`   Total: ${matchableInMapbox.length}\n`);

if (matchableInMapbox.length > 0) {
  console.log('   Top candidates:');
  matchableInMapbox
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 20)
    .forEach(m => {
      console.log(`   • ${m.name}`);
      console.log(`     Mapbox ID: ${m.mapboxId}, Distance: ${m.distance.toFixed(1)}m`);
    });
  
  if (matchableInMapbox.length > 20) {
    console.log(`   ... and ${matchableInMapbox.length - 20} more\n`);
  } else {
    console.log('');
  }
}

console.log('❌ NOT MATCHABLE (no nearby unnamed Mapbox building):');
console.log(`   Total: ${notMatchableInMapbox.length}\n`);

if (notMatchableInMapbox.length > 0) {
  console.log('   These buildings exist in CSV but not in Mapbox 3D:');
  notMatchableInMapbox.slice(0, 10).forEach(m => {
    console.log(`   • ${m.name} (closest: ${m.distance.toFixed(0)}m away)`);
  });
  if (notMatchableInMapbox.length > 10) {
    console.log(`   ... and ${notMatchableInMapbox.length - 10} more\n`);
  } else {
    console.log('');
  }
}

console.log('🚫 NO COORDINATES IN CSV:');
console.log(`   Total: ${notFoundInCSV.length}`);
if (notFoundInCSV.length > 0 && notFoundInCSV.length <= 20) {
  notFoundInCSV.forEach(name => console.log(`   • ${name}`));
  console.log('');
}

// ── Final recommendation ────────────────────────────────────────────

console.log('\n═══════════════════════════════════════════════════════');
console.log('💡 RECOMMENDATION');
console.log('═══════════════════════════════════════════════════════\n');

const potentialGain = matchableInMapbox.length;
const percentOfUnmatched = (potentialGain / unmatchedEnergyNames.length * 100).toFixed(1);

if (potentialGain > 30) {
  console.log(`✅ OSM QUERY IS WORTH IT!`);
  console.log(`   ${potentialGain} unmatched energy buildings (${percentOfUnmatched}%) have unnamed`);
  console.log(`   Mapbox buildings nearby. Querying OSM could get us ${potentialGain}+ more matches.\n`);
  console.log(`   Expected total matches: 124 current + ${potentialGain} new = ~${124 + potentialGain}\n`);
} else if (potentialGain > 10) {
  console.log(`⚠️  OSM QUERY HAS MODERATE VALUE`);
  console.log(`   ${potentialGain} unmatched energy buildings could potentially match.`);
  console.log(`   Decision: Up to you if ${potentialGain} more matches is worth 5-10 min wait.\n`);
} else {
  console.log(`❌ OSM QUERY NOT RECOMMENDED`);
  console.log(`   Only ${potentialGain} unmatched energy buildings have nearby unnamed Mapbox buildings.`);
  console.log(`   Most unmatched energy buildings don't exist in Mapbox 3D dataset.`);
  console.log(`   Better to proceed with 124 current matches or increase CSV threshold.\n`);
}

console.log('Major missing buildings analysis:');
const majorBuildings = [
  'Ohio Stadium',
  'Schottenstein Center', 
  'Recreation and Physical Activity Center',
  'Veterinary Medical Center',
  'Rhodes Hall',
  'Graves Hall',
  'CBEC'
];

majorBuildings.forEach(name => {
  const found = matchableInMapbox.find(m => m.name === name);
  if (found) {
    console.log(`   ✅ ${name}: Can be matched (${found.distance.toFixed(1)}m from Mapbox building ${found.mapboxId})`);
  } else {
    const inCSV = foundInCSV.find(f => f.name === name);
    if (inCSV) {
      console.log(`   ❌ ${name}: In CSV but no nearby Mapbox 3D building`);
    } else {
      console.log(`   ❌ ${name}: Not in CSV database`);
    }
  }
});

console.log('\n✅ Validation complete!\n');
