import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Read the current Map.tsx file
const mapFilePath = path.join(__dirname, '..', 'src', 'components', 'Map.tsx');
let content = fs.readFileSync(mapFilePath, 'utf8');

// Find the BUILDING_DATA section and update it
const buildingDataRegex = /const BUILDING_DATA: Record<number, BuildingData> = \{([\s\S]*?)\};/;
const match = content.match(buildingDataRegex);

if (!match) {
  console.error('Could not find BUILDING_DATA in Map.tsx');
  process.exit(1);
}

const buildingDataContent = match[1];

// Parse each building entry and add heat, gas, cooling, totalEnergy values
const updatedContent = buildingDataContent.replace(
  /(\d+): \{ name: "([^"]+)", electricity: (\d+), steam: (\d+), heat: (\d+), gas: (\d+), cooling: (\d+), height: (\d+) \}/g,
  (match, id, name, electricity, steam, heat, gas, cooling, height) => {
    // Calculate total energy as sum of all utilities
    const totalEnergy = parseInt(electricity) + parseInt(steam) + parseInt(heat) + parseInt(gas) + parseInt(cooling);
    
    return `${id}: { name: "${name}", electricity: ${electricity}, steam: ${steam}, heat: ${heat}, gas: ${gas}, cooling: ${cooling}, totalEnergy: ${totalEnergy}, height: ${height} }`;
  }
);

// Replace in the file
const newContent = content.replace(buildingDataRegex, `const BUILDING_DATA: Record<number, BuildingData> = {${updatedContent}};`);

// Write back
fs.writeFileSync(mapFilePath, newContent, 'utf8');

console.log('✅ Successfully added totalEnergy property to all buildings');
