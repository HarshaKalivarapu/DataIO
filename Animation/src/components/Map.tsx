import { useEffect, useRef } from "react";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;

// ── Building Data (Manual Catalog) ─────────────────────────────
// Add building_id mappings as you discover them by clicking

type UtilityType = "electricity" | "steam" | "heat" | "gas" | "cooling" | "totalEnergy";

interface BuildingData {
  name: string;
  electricity: number;
  steam: number;
  heat: number;
  gas: number;
  cooling: number;
  totalEnergy: number;
  height: number;
}

const BUILDING_DATA: Record<string, BuildingData> = {
  791566863: { name: "Building 791566863", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.1 },
  5312215253107225: { name: "Chambers Road", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.341637 },
  791566857: { name: "Building 791566857", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5 },
  791566862: { name: "Building 791566862", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5 },
  791566858: { name: "Building 791566858", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.9 },
  10993987: { name: "Building 10993987", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5 },
  2812602243739125: { name: "Building 2812602243739125", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4.4 },
  791566859: { name: "Building 791566859", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.4 },
  791566864: { name: "Essex Boutique Collection", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 15.5 },
  5297685012123795: { name: "Building 5297685012123795", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3.4 },
  791566861: { name: "Building 791566861", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.9 },
  791566877: { name: "Building 791566877", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.4 },
  777446715: { name: "Building 777446715", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5 },
  1545941893510225: { name: "Building 1545941893510225", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4.7 },
  791566878: { name: "Building 791566878", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5 },
  777446716: { name: "Building 777446716", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5 },
  1472144211: { name: "Building 1472144211", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  4250686026472815: { name: "Building 4250686026472815", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 2.4 },
  791566856: { name: "Building 791566856", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4.2 },
  791566897: { name: "Building 791566897", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.7 },
  3685741212198695: { name: "Building 3685741212198695", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 2.1 },
  1472144210: { name: "Building 1472144210", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144352: { name: "Building 1472144352", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  791566898: { name: "Building 791566898", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4.6 },
  1472144350: { name: "Building 1472144350", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  791566901: { name: "Building 791566901", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4.6 },
  791566853: { name: "Building 791566853", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5 },
  1472144351: { name: "Building 1472144351", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  791566902: { name: "Building 791566902", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4.6 },
  2306085055897425: { name: "Building 2306085055897425", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3.6 },
  791566852: { name: "Building 791566852", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.3 },
  1472144349: { name: "Building 1472144349", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  791566908: { name: "Building 791566908", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.2 },
  1848790288898665: { name: "Building 1848790288898665", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 2.8 },
  791566899: { name: "Building 791566899", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 7.1 },
  791566903: { name: "Building 791566903", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 7 },
  1472144348: { name: "Building 1472144348", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  777446717: { name: "Building 777446717", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5 },
  4917765842107165: { name: "Building 4917765842107165", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 2.9 },
  1472144209: { name: "Building 1472144209", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  791566904: { name: "Building 791566904", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 7 },
  1472144208: { name: "Building 1472144208", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145764: { name: "Building 1472145764", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  3578725757618285: { name: "Building 3578725757618285", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3.3 },
  1472144347: { name: "Building 1472144347", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145763: { name: "Building 1472145763", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  791566900: { name: "Building 791566900", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 8.6 },
  791566905: { name: "Building 791566905", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.6 },
  1472144212: { name: "Building 1472144212", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  5146567997155075: { name: "Building 5146567997155075", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 2.9 },
  1472145762: { name: "Building 1472145762", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  791566887: { name: "Building 791566887", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4.8 },
  791566906: { name: "Building 791566906", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.5 },
  1472144346: { name: "Building 1472144346", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145760: { name: "Building 1472145760", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  791566884: { name: "Building 791566884", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.4 },
  813977231467855: { name: "Building 813977231467855", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 2.5 },
  791566907: { name: "Building 791566907", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6 },
  1472144216: { name: "Building 1472144216", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144217: { name: "Building 1472144217", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144214: { name: "Building 1472144214", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144215: { name: "Building 1472144215", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144320: { name: "Building 1472144320", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  3139577198668775: { name: "Building 3139577198668775", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 2.8 },
  1472144213: { name: "Building 1472144213", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144321: { name: "Building 1472144321", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144343: { name: "Building 1472144343", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144341: { name: "Building 1472144341", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144342: { name: "Building 1472144342", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144340: { name: "Building 1472144340", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144322: { name: "Building 1472144322", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  951061643869895: { name: "Building 951061643869895", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 2.5 },
  1472144344: { name: "Building 1472144344", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144339: { name: "Building 1472144339", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144345: { name: "Building 1472144345", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  3353777383735315: { name: "Building 3353777383735315", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 2.1 },
  1472144338: { name: "Building 1472144338", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144323: { name: "Building 1472144323", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  4854767609861905: { name: "Building 4854767609861905", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.1 },
  1762228764638435: { name: "Building 1762228764638435", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 2.3 },
  1472144337: { name: "Building 1472144337", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  4297828565999605: { name: "Building 4297828565999605", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 2.4 },
  1472144335: { name: "Building 1472144335", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145497: { name: "Sells Avenue", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145498: { name: "Building 1472145498", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144326: { name: "Building 1472144326", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145496: { name: "Building 1472145496", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145500: { name: "Building 1472145500", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  791566909: { name: "Building 791566909", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4.9 },
  1472145499: { name: "Building 1472145499", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144336: { name: "Building 1472144336", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144324: { name: "Building 1472144324", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144334: { name: "Building 1472144334", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145495: { name: "Building 1472145495", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  2372607582444905: { name: "Building 2372607582444905", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 2.4 },
  775691571: { name: "Building 775691571", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.7 },
  1472144333: { name: "Building 1472144333", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145501: { name: "Building 1472145501", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145485: { name: "Building 1472145485", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145486: { name: "Building 1472145486", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145484: { name: "Building 1472145484", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144354: { name: "Building 1472144354", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145483: { name: "Building 1472145483", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144357: { name: "Building 1472144357", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144358: { name: "Building 1472144358", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144355: { name: "Building 1472144355", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  3192871551680045: { name: "Building 3192871551680045", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 2.2 },
  1472144353: { name: "Building 1472144353", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144356: { name: "Building 1472144356", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144360: { name: "Building 1472144360", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145482: { name: "Building 1472145482", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144179: { name: "Building 1472144179", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144359: { name: "Building 1472144359", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144180: { name: "Building 1472144180", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144178: { name: "West Eighth Avenue", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144332: { name: "Building 1472144332", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144331: { name: "Building 1472144331", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144361: { name: "Building 1472144361", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144330: { name: "Building 1472144330", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144176: { name: "Building 1472144176", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144181: { name: "Building 1472144181", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144362: { name: "Building 1472144362", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  2153501523322975: { name: "Building 2153501523322975", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 2.3 },
  1472145481: { name: "Building 1472145481", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144367: { name: "Building 1472144367", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144329: { name: "Building 1472144329", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144175: { name: "Building 1472144175", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144177: { name: "Building 1472144177", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144365: { name: "Building 1472144365", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144368: { name: "Building 1472144368", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144369: { name: "Building 1472144369", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144366: { name: "Building 1472144366", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144170: { name: "Building 1472144170", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144174: { name: "Building 1472144174", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143911: { name: "Building 1472143911", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144364: { name: "Building 1472144364", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  2102908449683705: { name: "Building 2102908449683705", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4.9666667 },
  1472144169: { name: "Building 1472144169", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143908: { name: "Rhoda Avenue", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144328: { name: "Building 1472144328", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144168: { name: "Building 1472144168", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143906: { name: "Building 1472143906", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  791888316: { name: "Building 791888316", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3.2 },
  791888318: { name: "Building 791888318", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.3 },
  1472144166: { name: "Building 1472144166", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  4045955211623565: { name: "Building 4045955211623565", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 2.5 },
  1472144171: { name: "Building 1472144171", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144167: { name: "Building 1472144167", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  791888317: { name: "Building 791888317", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143910: { name: "Building 1472143910", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144172: { name: "Building 1472144172", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  30266709: { name: "Building 30266709", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3.1 },
  1472143909: { name: "Building 1472143909", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143907: { name: "Building 1472143907", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144173: { name: "Building 1472144173", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  532076515: { name: "Building 532076515", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.9 },
  167030366: { name: "Building 167030366", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.9 },
  30266712: { name: "Building 30266712", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.9 },
  166951975: { name: "Sally Beauty", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.9 },
  2575733622837305: { name: "Building 2575733622837305", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  167152094: { name: "Building 167152094", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4.9 },
  167103485: { name: "Building 167103485", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4.9 },
  167152091: { name: "Building 167152091", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4.9 },
  732445629: { name: "Wexner Medical Center Garage", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: 5189526.534871486, height: 6 },
  154204562: { name: "McCampbell, Eugene F, Hall", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 12.4 },
  472087808161475: { name: "Building 472087808161475", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 11.120795 },
  369874095: { name: "Building 369874095", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 12.4 },
  470300829: { name: "Building 470300829", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4.9 },
  369874094: { name: "Building 369874094", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 12.4 },
  884705648: { name: "Building 884705648", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 16.1 },
  470300828: { name: "Building 470300828", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4.9 },
  369940121: { name: "Building 369940121", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 2.7 },
  1365638827: { name: "University Hospital", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  369946066: { name: "Atwell, Robert J, Hall", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 11.7 },
  369945605: { name: "Building 369945605", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 15.7 },
  369946068: { name: "SAFEAUTO Hospitals Garage", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: 13207093.372158037, height: 3 },
  369946067: { name: "Building 369946067", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  369946069: { name: "Building 369946069", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  369946070: { name: "Building 369946070", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  162932204: { name: "Building 162932204", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6 },
  369947416: { name: "Panera Bread", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 20.7 },
  154204721: { name: "Ross Heart Hospital", electricity: 66392502.586103596, steam: 205621195.232942, heat: -1, gas: -1, cooling: 29349389.10618748, totalEnergy: 301363086.92523307, height: 16.1 },
  369947414: { name: "Building 369947414", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 20.7 },
  369947417: { name: "Building 369947417", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 20.7 },
  369601355: { name: "Bus Shelter 32 - Med Center and 9th Ave", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6 },
  369601361: { name: "Building 369601361", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 12.6 },
  370270131: { name: "Building 370270131", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 12.6 },
  154204604: { name: "Meiling, Richard Lewis, Hall", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 10.5 },
  154204429: { name: "Building 154204429", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 10.5 },
  369601365: { name: "Building 369601365", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 10.4 },
  369601354: { name: "Building 369601354", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6 },
  369601363: { name: "Building 369601363", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.7 },
  1006746255: { name: "Heminger Hall", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 10.5 },
  369601367: { name: "Building 369601367", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 10.4 },
  373552734: { name: "Building 373552734", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4.1 },
  154204613: { name: "Newton, Mildred E, Hall", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 10.5 },
  373549896: { name: "Building 373549896", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 8.2 },
  373549897: { name: "Building 373549897", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 8.4 },
  377400312: { name: "William Hall Complex - Neil Building", electricity: 14094435.849680642, steam: -1, heat: -1, gas: 40706402.128879234, cooling: -1, totalEnergy: 54800837.97855988, height: 6.6 },
  369601358: { name: "Telecommunications Network Center", electricity: 12095846.604262393, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: 12095846.604262393, height: 5.2 },
  373549899: { name: "Building 373549899", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 7.3 },
  369601369: { name: "Building 369601369", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.2 },
  539545961: { name: "Neil Avenue", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 7.8 },
  397182018: { name: "West 9th Avenue", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.2 },
  373549898: { name: "Building 373549898", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.6 },
  539545963: { name: "Building 539545963", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.5 },
  536191991: { name: "Building 536191991", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.2 },
  536191990: { name: "Building 536191990", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.2 },
  539716544: { name: "Building 539716544", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.7 },
  539716548: { name: "Building 539716548", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.8 },
  539716549: { name: "Building 539716549", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.6 },
  539716545: { name: "Building 539716545", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 7.2 },
  539716546: { name: "Building 539716546", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.7 },
  232071678: { name: "William Hall Complex - Scholars House East", electricity: 965940.8385811929, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: 965940.8385811929, height: 14.2 },
  511180185: { name: "Pomerene Alumnae Scholarship House", electricity: 298478.66173612006, steam: -1, heat: -1, gas: 916073.324415022, cooling: -1, totalEnergy: 1214551.986151142, height: 10 },
  539716547: { name: "Building 539716547", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 7.1 },
  511180186: { name: "William Hall Complex - Scholars House West", electricity: 1051504.6468618813, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: 1051504.6468618813, height: 10.1 },
  511180187: { name: "Pomerene Alumnae Scholarship House", electricity: 298478.66173612006, steam: -1, heat: -1, gas: 916073.324415022, cooling: -1, totalEnergy: 1214551.986151142, height: 9.5 },
  511180188: { name: "William Hall Complex - Scholars House West", electricity: 1051504.6468618813, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: 1051504.6468618813, height: 8.4 },
  536191997: { name: "Building 536191997", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.9 },
  539545965: { name: "Building 539545965", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 7.4 },
  539716550: { name: "Building 539716550", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.2 },
  539716556: { name: "Building 539716556", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  539716555: { name: "Building 539716555", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.6 },
  536191998: { name: "Building 536191998", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 7.8 },
  539545969: { name: "Building 539545969", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.2 },
  539716551: { name: "Building 539716551", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.4 },
  539545967: { name: "Building 539545967", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 7.8 },
  539716557: { name: "Building 539716557", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4.9 },
  7809357: { name: "Building 7809357", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 7 },
  539716552: { name: "Building 539716552", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 7.2 },
  1458648117: { name: "Building 1458648117", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  7809356: { name: "Building 7809356", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 7.1 },
  539545970: { name: "Building 539545970", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.9 },
  232071677: { name: "The Residence on Tenth", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 18.6 },
  977664786: { name: "Building 977664786", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.3 },
  977664785: { name: "Building 977664785", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 7 },
  10745756: { name: "Building 10745756", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 12.4 },
  536192004: { name: "Building 536192004", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.2 },
  536192002: { name: "Building 536192002", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.6 },
  536192006: { name: "Building 536192006", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9.3 },
  536192003: { name: "Building 536192003", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.5 },
  536192005: { name: "Highland Street", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.9 },
  536192001: { name: "Building 536192001", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 7.6 },
  536192007: { name: "Building 536192007", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9.3 },
  536191978: { name: "Building 536191978", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 7.6 },
  536191966: { name: "Building 536191966", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3.2 },
  536192008: { name: "Building 536192008", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9.3 },
  977664759: { name: "Building 977664759", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 7.9 },
  539716554: { name: "Building 539716554", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.7 },
  536191967: { name: "Building 536191967", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4.2 },
  977664761: { name: "Building 977664761", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 7.8 },
  536191976: { name: "Building 536191976", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.8 },
  536192009: { name: "Building 536192009", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.2 },
  536191965: { name: "Building 536191965", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 2.9 },
  536191968: { name: "Building 536191968", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4.2 },
  539716553: { name: "Building 539716553", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.3 },
  536191977: { name: "Building 536191977", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 7.7 },
  977664758: { name: "Building 977664758", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.1 },
  536192011: { name: "Building 536192011", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.2 },
  977664757: { name: "Building 977664757", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4.3 },
  536191964: { name: "Building 536191964", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 7.7 },
  536191963: { name: "Building 536191963", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 7.7 },
  536191962: { name: "Building 536191962", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 8.8 },
  7809358: { name: "Building 7809358", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 12.4 },
  775850743: { name: "Building 775850743", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 10.6 },
  536192012: { name: "Building 536192012", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 7.5 },
  977664756: { name: "Building 977664756", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 7 },
  536191961: { name: "Building 536191961", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9 },
  536191969: { name: "Building 536191969", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4.1 },
  775850742: { name: "Building 775850742", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 10.6 },
  536191960: { name: "Building 536191960", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9 },
  977664755: { name: "Building 977664755", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 8.1 },
  1461991534: { name: "Building 1461991534", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  977664789: { name: "Building 977664789", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.8 },
  977664788: { name: "Building 977664788", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  776937680: { name: "Building 776937680", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5 },
  536191970: { name: "Building 536191970", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 7 },
  536192014: { name: "Building 536192014", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9.3 },
  536191959: { name: "Building 536191959", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9.8 },
  536192019: { name: "Building 536192019", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4.7 },
  536192018: { name: "Building 536192018", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3.7 },
  536192020: { name: "Building 536192020", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.5 },
  536192016: { name: "Building 536192016", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.2 },
  536192015: { name: "Building 536192015", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6 },
  536192025: { name: "Building 536192025", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.1 },
  536192022: { name: "Building 536192022", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3.6 },
  536191953: { name: "Building 536191953", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9.3 },
  536191954: { name: "Building 536191954", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9.3 },
  536191951: { name: "Building 536191951", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9.3 },
  536192027: { name: "Building 536192027", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.8 },
  536191952: { name: "Building 536191952", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5 },
  776937667: { name: "Building 776937667", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.3 },
  776937668: { name: "Building 776937668", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.3 },
  776937669: { name: "Building 776937669", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.1 },
  776937666: { name: "Building 776937666", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.6 },
  776937670: { name: "Building 776937670", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.9 },
  536192028: { name: "Building 536192028", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9.3 },
  536192023: { name: "Building 536192023", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 2.9 },
  776937671: { name: "Building 776937671", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.9 },
  777028296: { name: "Building 777028296", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.4 },
  536191950: { name: "Building 536191950", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 7.2 },
  536191955: { name: "Building 536191955", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9.3 },
  776937674: { name: "Building 776937674", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3.8 },
  536191949: { name: "Building 536191949", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 7.3 },
  536191948: { name: "Building 536191948", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.2 },
  776937675: { name: "Building 776937675", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4.7 },
  536191947: { name: "Building 536191947", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 8.5 },
  776937673: { name: "Building 776937673", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  536191957: { name: "Building 536191957", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.9 },
  776937676: { name: "Building 776937676", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.9 },
  776937672: { name: "Building 776937672", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4.1 },
  536192031: { name: "Building 536192031", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.2 },
  536191946: { name: "Building 536191946", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.8 },
  536191958: { name: "Building 536191958", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 7.7 },
  977664762: { name: "Building 977664762", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.7 },
  776937681: { name: "Building 776937681", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 7.5 },
  448586211: { name: "Building 448586211", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 7.1 },
  448586204: { name: "Building 448586204", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.2 },
  448586205: { name: "Building 448586205", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.2 },
  536191945: { name: "Building 536191945", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.3 },
  791566860: { name: "Building 791566860", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.2 },
  777446718: { name: "Building 777446718", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.5 },
  777446713: { name: "Building 777446713", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.7 },
  777446712: { name: "Building 777446712", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.8 },
  791566888: { name: "Building 791566888", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.1 },
  791566891: { name: "Building 791566891", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4.8 },
  791566889: { name: "Building 791566889", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.3 },
  777446719: { name: "Building 777446719", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.4 },
  777446714: { name: "Building 777446714", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.5 },
  791566896: { name: "Building 791566896", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4.5 },
  504905169: { name: "Building 504905169", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.7 },
  504905168: { name: "Building 504905168", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6 },
  791566890: { name: "Sells Avenue", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.6 },
  791566893: { name: "Building 791566893", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.1 },
  791566895: { name: "Building 791566895", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.9 },
  791566886: { name: "Building 791566886", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4.8 },
  1472145747: { name: "Building 1472145747", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145748: { name: "Building 1472145748", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  791566885: { name: "Building 791566885", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.7 },
  1472145746: { name: "Building 1472145746", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145749: { name: "Building 1472145749", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145745: { name: "Building 1472145745", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145765: { name: "Building 1472145765", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145744: { name: "Building 1472145744", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  928963578514435: { name: "Building 928963578514435", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 2.6 },
  4083523815418135: { name: "Building 4083523815418135", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 2.3 },
  1472145743: { name: "Building 1472145743", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  3148909314586435: { name: "Building 3148909314586435", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 2.8 },
  1472145756: { name: "Building 1472145756", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145754: { name: "Building 1472145754", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145755: { name: "Building 1472145755", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145757: { name: "Building 1472145757", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145753: { name: "Building 1472145753", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  5082670452578505: { name: "Building 5082670452578505", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 2.6 },
  1472145742: { name: "Kenny Road", electricity: 1737354.0702699008, steam: -1, heat: -1, gas: 4552400.999211722, cooling: -1, totalEnergy: 6289755.069481622, height: 3 },
  1472145761: { name: "Building 1472145761", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145758: { name: "Building 1472145758", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145752: { name: "Building 1472145752", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145759: { name: "Building 1472145759", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145741: { name: "Building 1472145741", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145750: { name: "Building 1472145750", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1539895604153545: { name: "Building 1539895604153545", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3.2 },
  1472145751: { name: "Building 1472145751", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145740: { name: "Building 1472145740", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  5071623175505895: { name: "Building 5071623175505895", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3.3 },
  462585274: { name: "Building 462585274", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145489: { name: "Building 1472145489", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145487: { name: "Building 1472145487", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  4256310460823095: { name: "Building 4256310460823095", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 2.8 },
  4638976860046385: { name: "Building 4638976860046385", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4.3550944 },
  1472145488: { name: "Building 1472145488", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145492: { name: "Building 1472145492", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145493: { name: "Building 1472145493", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  4178984231843045: { name: "Building 4178984231843045", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3.9170897 },
  1472145491: { name: "Building 1472145491", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145513: { name: "Building 1472145513", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145505: { name: "Building 1472145505", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145504: { name: "Building 1472145504", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145506: { name: "Building 1472145506", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145503: { name: "Building 1472145503", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  2037198967398985: { name: "Building 2037198967398985", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3.7 },
  1472145507: { name: "Building 1472145507", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145490: { name: "Building 1472145490", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145514: { name: "Building 1472145514", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145502: { name: "Building 1472145502", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  628078383632375: { name: "Building 628078383632375", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 2.2 },
  1472145508: { name: "Building 1472145508", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  4111299895426415: { name: "Building 4111299895426415", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 2 },
  1472145515: { name: "Building 1472145515", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  3706040491747435: { name: "Building 3706040491747435", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 2.5 },
  1472145510: { name: "Building 1472145510", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145631: { name: "Building 1472145631", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145632: { name: "Hess Boulevard", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145630: { name: "Building 1472145630", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  69261158909745: { name: "Building 69261158909745", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3.2 },
  1472145516: { name: "Building 1472145516", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145633: { name: "Building 1472145633", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145509: { name: "Building 1472145509", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145529: { name: "Building 1472145529", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145494: { name: "Building 1472145494", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145636: { name: "Building 1472145636", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145634: { name: "West Tenth Avenue", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145517: { name: "Building 1472145517", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145524: { name: "Building 1472145524", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145525: { name: "Building 1472145525", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145523: { name: "Building 1472145523", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145527: { name: "Building 1472145527", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145526: { name: "Building 1472145526", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145622: { name: "Building 1472145622", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145621: { name: "Building 1472145621", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145528: { name: "Building 1472145528", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145530: { name: "Building 1472145530", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145624: { name: "Building 1472145624", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143898: { name: "Building 1472143898", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143897: { name: "Building 1472143897", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145623: { name: "Building 1472145623", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145625: { name: "Building 1472145625", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145620: { name: "Building 1472145620", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143894: { name: "Building 1472143894", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143899: { name: "Building 1472143899", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145627: { name: "Building 1472145627", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143893: { name: "Building 1472143893", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143900: { name: "Building 1472143900", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145626: { name: "Building 1472145626", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143896: { name: "Building 1472143896", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145628: { name: "Building 1472145628", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143895: { name: "Building 1472143895", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143892: { name: "Building 1472143892", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145531: { name: "Building 1472145531", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143901: { name: "Building 1472143901", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145617: { name: "Building 1472145617", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143902: { name: "Building 1472143902", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145618: { name: "Building 1472145618", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472144363: { name: "Building 1472144363", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  264222800582115: { name: "Building 264222800582115", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 2.4 },
  1472145629: { name: "Building 1472145629", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143891: { name: "Building 1472143891", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145619: { name: "Building 1472145619", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143903: { name: "Building 1472143903", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  350082693424955: { name: "Building 350082693424955", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 2.5 },
  2536815369944485: { name: "Building 2536815369944485", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 2.6 },
  1472145644: { name: "Building 1472145644", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  892441187084405: { name: "Building 892441187084405", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 2.7 },
  1472143890: { name: "Building 1472143890", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145643: { name: "Building 1472145643", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143904: { name: "Building 1472143904", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  791888319: { name: "Building 791888319", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.1 },
  504843028: { name: "Building 504843028", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4.1 },
  1716633784482085: { name: "Building 1716633784482085", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 2.4 },
  504843021: { name: "Building 504843021", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4.7 },
  504843025: { name: "Building 504843025", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4.5 },
  504843024: { name: "Building 504843024", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3.9 },
  4536424065245155: { name: "Building 4536424065245155", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3.2 },
  30266701: { name: "Building 30266701", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.9 },
  504843020: { name: "Building 504843020", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3.7 },
  166951974: { name: "Staples", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.9 },
  166951976: { name: "Building 166951976", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.9 },
  166951977: { name: "Bath & Body Works", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.9 },
  167030364: { name: "Men's Wearhouse", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: 233, height: 6.9 },
  532076510: { name: "Sephora", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.9 },
  532076511: { name: "Building 532076511", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.9 },
  369777537: { name: "Building 369777537", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 16.1 },
  154204750: { name: "Harding Hospital", electricity: 15520486.650507282, steam: 0, heat: -1, gas: -1, cooling: 0, totalEnergy: 15520486.650507282, height: 15.2 },
  154204638: { name: "Building 154204638", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 16.1 },
  372404741: { name: "The Ohio State University Comprehensive Cancer Center - Arthur G. James Cancer Hospital and Richard J. Solove Research Institute", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 16.1 },
  154204685: { name: "Building 154204685", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 16.1 },
  370806797: { name: "Building 370806797", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 16.1 },
  372404740: { name: "Building 372404740", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 27.8 },
  154204631: { name: "Prior, John A, Hall", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 33.8 },
  371052457: { name: "Starling Loving Hall", electricity: 5660346.308649296, steam: -1, heat: 0, gas: -1, cooling: -1, totalEnergy: 5660346.308649296, height: 11.6 },
  372632829: { name: "Fry Hall", electricity: 7369735.681489516, steam: -1, heat: 6900938.580961986, gas: -1, cooling: -1, totalEnergy: 14270674.262451502, height: 3 },
  371052459: { name: "Building 371052459", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 11.6 },
  154204758: { name: "Fry, Glenn Ansel, Hall", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 14.4 },
  370807427: { name: "University Hospital Pavilion", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 37.2 },
  371052460: { name: "University Hospital Pavilion", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6 },
  378067608: { name: "Doan Hall", electricity: 53597735.846753135, steam: 820061321.1742299, heat: -1, gas: 11775132.179173447, cooling: 80596768.72344139, totalEnergy: 966030957.9235978, height: 16.1 },
  370807428: { name: "Building 370807428", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 16.1 },
  376709746: { name: "Optometry Clinic and Health Sciences Faculty Office Building", electricity: 16639193.106540391, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: 16639193.106540391, height: 12.3 },
  376709744: { name: "Building 376709744", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 12.3 },
  699283035: { name: "Building 699283035", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 12.3 },
  373552742: { name: "Building 373552742", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 12.3 },
  373552739: { name: "Neil Ave, 1618-1624", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.2 },
  373552738: { name: "Building 373552738", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  373552737: { name: "Younkin Success Center", electricity: 3488791.1793915923, steam: -1, heat: -1, gas: 7046081.1723755775, cooling: -1, totalEnergy: 10534872.35176717, height: 3.3 },
  154204174: { name: "Mack Hall", electricity: 7064074.270725755, steam: -1, heat: 2527023.6738472497, gas: -1, cooling: -1, totalEnergy: 9591097.944573004, height: 12.4 },
  373547727: { name: "11th Avenue Garage", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: 2564489.4518137164, height: 6 },
  1467902488: { name: "W 11th Ave & Worthington St", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: 2564489.4518137164, height: 3 },
  154204466: { name: "Building 154204466", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 7.2 },
  154204173: { name: "Fechko, Ruth, Alumnae Scholarship House", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: 1415461.785134671, height: 31 },
  433859940: { name: "Canfield Hall", electricity: 2761791.666397081, steam: -1, heat: 2143211.59122075, gas: -1, cooling: -1, totalEnergy: 4905003.257617831, height: 9.3 },
  445050071: { name: "Building 445050071", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 12.4 },
  154204789: { name: "Siebert Hall", electricity: 5804242.281999993, steam: -1, heat: 5715242.189636302, gas: -1, cooling: 2040990.42334793, totalEnergy: 13560474.894984225, height: 31 },
  1467902489: { name: "Building 1467902489", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  154204807: { name: "Creative Living", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.7 },
  154204811: { name: "Highland St, 1615", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 7.3 },
  154204805: { name: "Highland St, 1615", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3.1 },
  448586218: { name: "German House", electricity: -1, steam: -1, heat: -1, gas: 467566.060367944, cooling: -1, totalEnergy: 467566.060367944, height: 6.2 },
  326171331: { name: "Highland St, 1596", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9.3 },
  231976895: { name: "Park-Stradley Hall", electricity: 0, steam: -1, heat: 0, gas: -1, cooling: 1561063.3181530824, totalEnergy: 1561063.3181530824, height: 34.1 },
  326171260: { name: "Building 326171260", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.2 },
  326171259: { name: "Building 326171259", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.2 },
  448586216: { name: "Eleventh Ave, 53 W", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.2 },
  536131447: { name: "Eleventh Ave, 75 W", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4 },
  448586217: { name: "Eleventh Ave, 45 W", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.2 },
  448586206: { name: "Building 448586206", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 7.2 },
  1455370014: { name: "Building 1455370014", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  154204650: { name: "Smith-Steeb Hall", electricity: 15006819.274341343, steam: -1, heat: 0, gas: -1, cooling: 4234441.188549777, totalEnergy: 19241260.46289112, height: 34.1 },
  448586214: { name: "Eleventh Ave, 33 W", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9 },
  448586207: { name: "Building 448586207", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 8.3 },
  448586208: { name: "Building 448586208", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.6 },
  154204472: { name: "Drinko Hall", electricity: 17544320.540882695, steam: -1, heat: 26508326.812971693, gas: -1, cooling: -1, totalEnergy: 44052647.35385439, height: 9.9 },
  448586210: { name: "Building 448586210", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.2 },
  504905174: { name: "Building 504905174", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4.4 },
  504905175: { name: "Building 504905175", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.3 },
  504905176: { name: "Rogue Fitness", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.3 },
  504905177: { name: "Building 504905177", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.2 },
  5392098434824855: { name: "Building 5392098434824855", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 2.6925066 },
  504905172: { name: "Building 504905172", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.2 },
  504905183: { name: "Building 504905183", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  504905182: { name: "Building 504905182", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4.6 },
  1472145737: { name: "Building 1472145737", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145736: { name: "Building 1472145736", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145738: { name: "Building 1472145738", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145735: { name: "Building 1472145735", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145654: { name: "Building 1472145654", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145739: { name: "Building 1472145739", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  504905181: { name: "Building 504905181", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4.4 },
  1472145653: { name: "Building 1472145653", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145652: { name: "Building 1472145652", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  504905180: { name: "Building 504905180", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4.3 },
  1472145663: { name: "Building 1472145663", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145662: { name: "Building 1472145662", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145651: { name: "Building 1472145651", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145664: { name: "Building 1472145664", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145661: { name: "Building 1472145661", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145665: { name: "Building 1472145665", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145660: { name: "Building 1472145660", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1936121091749415: { name: "Building 1936121091749415", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3.3 },
  1472145666: { name: "Building 1472145666", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145650: { name: "Building 1472145650", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145667: { name: "Building 1472145667", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145659: { name: "Building 1472145659", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145648: { name: "Building 1472145648", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  504905178: { name: "Building 504905178", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4.6 },
  1472145658: { name: "Building 1472145658", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143810: { name: "Building 1472143810", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143809: { name: "Building 1472143809", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143811: { name: "Building 1472143811", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145520: { name: "Building 1472145520", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143812: { name: "Building 1472143812", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  2033222483019355: { name: "Building 2033222483019355", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 2.3 },
  1472143808: { name: "Hess Boulevard", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  5481807090452225: { name: "Building 5481807090452225", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 2.6 },
  1472145521: { name: "Building 1472145521", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143871: { name: "Building 1472143871", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143813: { name: "Building 1472143813", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145518: { name: "Building 1472145518", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145519: { name: "Building 1472145519", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143870: { name: "Building 1472143870", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143820: { name: "Building 1472143820", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143814: { name: "Building 1472143814", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145512: { name: "Building 1472145512", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  4823686851375695: { name: "Building 4823686851375695", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 2.6 },
  783422214179915: { name: "Building 783422214179915", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 2.6 },
  1472143869: { name: "Building 1472143869", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143819: { name: "Building 1472143819", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143868: { name: "Building 1472143868", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145511: { name: "Building 1472145511", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143803: { name: "Building 1472143803", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143805: { name: "Building 1472143805", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143802: { name: "Building 1472143802", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143806: { name: "Building 1472143806", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143800: { name: "Building 1472143800", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143818: { name: "Building 1472143818", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143799: { name: "Building 1472143799", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143798: { name: "Building 1472143798", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143804: { name: "Building 1472143804", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143866: { name: "Building 1472143866", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143801: { name: "Building 1472143801", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143867: { name: "Building 1472143867", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145635: { name: "Building 1472145635", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143823: { name: "Building 1472143823", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143882: { name: "Building 1472143882", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143881: { name: "Building 1472143881", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143824: { name: "Building 1472143824", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143822: { name: "Building 1472143822", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143885: { name: "Building 1472143885", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143878: { name: "Building 1472143878", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143825: { name: "Building 1472143825", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143821: { name: "Building 1472143821", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143886: { name: "Building 1472143886", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143884: { name: "Lennox Flats Drive", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143883: { name: "Building 1472143883", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143826: { name: "Building 1472143826", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143863: { name: "Building 1472143863", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143879: { name: "Building 1472143879", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  4486665045960765: { name: "Building 4486665045960765", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 2.2 },
  4544660678656715: { name: "Building 4544660678656715", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3.2 },
  1472143817: { name: "Building 1472143817", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143887: { name: "Building 1472143887", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143880: { name: "Building 1472143880", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143864: { name: "Building 1472143864", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143877: { name: "Building 1472143877", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143862: { name: "Building 1472143862", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143816: { name: "Building 1472143816", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  504843027: { name: "Lennox Flats Drive", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4 },
  504843022: { name: "Building 504843022", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.1 },
  1472143888: { name: "Building 1472143888", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145642: { name: "Building 1472145642", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143889: { name: "Building 1472143889", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143875: { name: "Lennox Flats leasing office", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143865: { name: "Building 1472143865", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143791: { name: "Building 1472143791", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145641: { name: "Building 1472145641", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143815: { name: "Building 1472143815", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  504843019: { name: "Building 504843019", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.1 },
  1472143792: { name: "Building 1472143792", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  504843018: { name: "Building 504843018", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.1 },
  1472145639: { name: "Building 1472145639", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  504843029: { name: "Building 504843029", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4.1 },
  1472143873: { name: "Building 1472143873", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143790: { name: "Building 1472143790", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  504843017: { name: "Building 504843017", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4 },
  504843030: { name: "Building 504843030", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4.5 },
  504843023: { name: "Building 504843023", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.1 },
  504843031: { name: "Building 504843031", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  504843026: { name: "Building 504843026", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.3 },
  30266745: { name: "The Capital Grille", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5 },
  30266748: { name: "Bravo", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4.6 },
  372894883: { name: "Building 372894883", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3.4 },
  372894881: { name: "Olentangy Trail", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  372894879: { name: "Building 372894879", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  372894878: { name: "OSU Electric Substation", electricity: 722936155051.2072, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: 722936155051.2072, height: 3 },
  393046070: { name: "Parks, Lloyd M, Hall", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 15.1 },
  372894876: { name: "Building 372894876", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 11.1 },
  393046071: { name: "Riffe, Vernal G, Jr, Building", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 15.1 },
  154204802: { name: "Biological Sciences Building", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: 29632097.588451743, height: 15.1 },
  464956921: { name: "Harding Hospital", electricity: 15520486.650507282, steam: 0, heat: -1, gas: -1, cooling: 0, totalEnergy: 15520486.650507282, height: 15.2 },
  154204803: { name: "Biomedical Research Tower", electricity: 134798495.99906555, steam: -1, heat: -1, gas: 121854.61166666668, cooling: -1, totalEnergy: 134920350.61073223, height: 27.8 },
  154204781: { name: "Tzagournis, Manuel, Medical Research Facilty", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: 57862332.83524036, height: 16.1 },
  391047205: { name: "Wiseman Hall", electricity: 24901356.23955645, steam: 42837638.98108707, heat: -1, gas: 54725.124999999985, cooling: -1, totalEnergy: 67793720.34564352, height: 16.1 },
  370806798: { name: "Building 370806798", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 16.1 },
  373704487: { name: "Bus Shelter 49 - Harding Hospital", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6 },
  373704488: { name: "Bus Shelter 49 - Harding Hospital", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 16.1 },
  154204734: { name: "Aronoff, Stanley J, Laboratory", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 16.1 },
  391112966: { name: "Bus Shelter 49 - Harding Hospital", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 16.1 },
  381560886: { name: "Aronoff Laboratory", electricity: 15969605.184, steam: -1, heat: 58634242.547717236, gas: 1001104.9533333333, cooling: -1, totalEnergy: 75604952.68505056, height: 16.1 },
  373705613: { name: "Jennings Hall", electricity: 16162845.126000043, steam: -1, heat: 38722201.32366149, gas: 53265.78833333333, cooling: -1, totalEnergy: 54938312.23799487, height: 9.9 },
  377922810: { name: "Herrick Dr, 393", electricity: 658712.3719999966, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: 658712.3719999966, height: 3.1 },
  370807430: { name: "Jennings Hall", electricity: 16162845.126000043, steam: -1, heat: 38722201.32366149, gas: 53265.78833333333, cooling: -1, totalEnergy: 54938312.23799487, height: 3 },
  162932157: { name: "Parking Garage - Neil Ave", electricity: 4486939.790059923, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: 4486939.790059923, height: 6 },
  445050070: { name: "Oxley Hall", electricity: 1841690.215266645, steam: -1, heat: 3749757.514287316, gas: -1, cooling: -1, totalEnergy: 5591447.729553961, height: 12.4 },
  381165722: { name: "Bus Shelter 41 - Mack Hall", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  445050069: { name: "Kennedy, June F, Commons", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 7.8 },
  154204627: { name: "Pomerene Hall", electricity: 6120046.862366676, steam: -1, heat: 4141240.2624801304, gas: -1, cooling: 0, totalEnergy: 10261287.124846807, height: 9.3 },
  445050067: { name: "Bradley, Carolyn, Hall", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 12.4 },
  445050068: { name: "Paterson, Alma W, Hall", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 12.4 },
  433859928: { name: "Paterson, Alma W, Hall", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 7.8 },
  154204523: { name: "Kuhn, Albert J, Honors and Scholars House", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: 2060201.7342967228, height: 5.9 },
  7071345: { name: "Building 7071345", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9.8 },
  154204179: { name: "Building 154204179", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 12.4 },
  465004181: { name: "Baker Hall", electricity: 8531204.746374398, steam: -1, heat: 31959375.631080583, gas: -1, cooling: 324808.26304542064, totalEnergy: 40815388.640500404, height: 3.1 },
  465004180: { name: "Building 465004180", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3.1 },
  154204619: { name: "Building 154204619", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9.3 },
  1472145972: { name: "Building 1472145972", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  493365032: { name: "Building 493365032", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.5 },
  1386419967: { name: "Building 1386419967", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  493365034: { name: "Building 493365034", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3.1 },
  504905179: { name: "Building 504905179", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3.1 },
  901997855906695: { name: "Building 901997855906695", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.9 },
  504843006: { name: "Kenny Rd, 1900", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.2 },
  1472145647: { name: "Building 1472145647", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145649: { name: "Building 1472145649", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  4655475008568825: { name: "Building 4655475008568825", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  504843004: { name: "Building 504843004", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.3 },
  1472145645: { name: "Building 1472145645", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145646: { name: "Building 1472145646", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145655: { name: "Building 1472145655", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  504843009: { name: "Center for Automotive Research", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: 31536554.759174492, height: 4.8 },
  1472143779: { name: "Kinnear Road", electricity: 5617972.484303003, steam: -1, heat: -1, gas: 11996242.451830592, cooling: -1, totalEnergy: 17614214.936133597, height: 3 },
  513055790399695: { name: "Building 513055790399695", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143778: { name: "Building 1472143778", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143780: { name: "Building 1472143780", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143777: { name: "Building 1472143777", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143781: { name: "Building 1472143781", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143782: { name: "Building 1472143782", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1013453117673845: { name: "Building 1013453117673845", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 2.7 },
  4805569603245275: { name: "Building 4805569603245275", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 2.8 },
  1472143783: { name: "Building 1472143783", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143807: { name: "Building 1472143807", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143784: { name: "Building 1472143784", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472145656: { name: "Building 1472145656", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  504843011: { name: "Building 504843011", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4 },
  504843010: { name: "Building 504843010", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4.9 },
  1472143785: { name: "Building 1472143785", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  3964414392314615: { name: "Building 3964414392314615", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 2.8 },
  1472145657: { name: "Building 1472145657", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143796: { name: "Building 1472143796", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143797: { name: "Building 1472143797", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  504843016: { name: "Building 504843016", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.1 },
  1472143795: { name: "Building 1472143795", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  4617431756279085: { name: "Building 4617431756279085", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 2.4 },
  1472143794: { name: "Building 1472143794", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  504843012: { name: "Stadium View Apartments", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.2 },
  504843013: { name: "Building 504843013", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.3 },
  1472143876: { name: "Building 1472143876", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  504843032: { name: "Building 504843032", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  504843033: { name: "Building 504843033", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.1 },
  1472143872: { name: "Building 1472143872", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143786: { name: "Building 1472143786", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143787: { name: "Rhoda Avenue", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143874: { name: "Building 1472143874", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143788: { name: "Building 1472143788", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1472143789: { name: "Building 1472143789", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  4487885251665365: { name: "Building 4487885251665365", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3.1 },
  1472143793: { name: "Building 1472143793", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  504843014: { name: "Kinnear Rd, 760", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: 17472607.151279267, height: 5.5 },
  504843015: { name: "Building 504843015", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.3 },
  374777564: { name: "Building 374777564", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  761199116095615: { name: "Building 761199116095615", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 2.6662087 },
  5540760948993215: { name: "Building 5540760948993215", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3.3901942 },
  43397985: { name: "Lincoln, Abraham, Tower", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 74.4 },
  547166533: { name: "Building 547166533", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9.3 },
  162848152: { name: "Women's Field House", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: 605, height: 6 },
  621626973: { name: "Building 621626973", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  372884595: { name: "Building 372884595", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4.4 },
  691433971: { name: "Building 691433971", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9.6 },
  154204566: { name: "Building 154204566", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9.6 },
  154204387: { name: "Cunz, Dieter, Hall", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9.6 },
  154204633: { name: "Psychology Building", electricity: 23598046.31427198, steam: -1, heat: 0, gas: 7296.683333333334, cooling: 12967594.607899403, totalEnergy: 36572937.605504714, height: 12.4 },
  2075436: { name: "Building 2075436", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9.1 },
  154204534: { name: "Lazenby Hall", electricity: 4491595.538676121, steam: 8628580.909166494, heat: -1, gas: 241520.21833333332, cooling: 13621708.818846159, totalEnergy: 26983405.48502211, height: 12.4 },
  30172308: { name: "William Oxley Thompson Memorial Library", electricity: 27600038.27013342, steam: -1, heat: 71802461.62297077, gas: 2918.673333333333, cooling: 28812312.482574075, totalEnergy: 128217731.0490116, height: 16.1 },
  1450168114: { name: "Mirror Lake Pump House", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  154204412: { name: "Faculty Club", electricity: 3246932.5046666507, steam: -1, heat: 16825671.879243586, gas: 1372604.5976610207, cooling: -1, totalEnergy: 21445208.981571257, height: 9.3 },
  140338936: { name: "Orton Hall", electricity: 1559448.9693413181, steam: -1, heat: 0, gas: 104357165.03333333, cooling: -1, totalEnergy: 105916614.00267465, height: 9.3 },
  154204609: { name: "Mendenhall, Thomas C, Laboratory", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9.3 },
  2075434: { name: "Building 2075434", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 12.4 },
  1080856636: { name: "Hagerty Hall", electricity: 11394524.928438842, steam: -1, heat: 13663408.176663825, gas: 815718.2050113057, cooling: -1, totalEnergy: 25873651.310113974, height: 3 },
  554354563: { name: "Bus Shelter 43 - Ohio Union SB", electricity: 28519812.3878, steam: -1, heat: 101034703.49681045, gas: 11383555.668333333, cooling: -1, totalEnergy: 140938071.5529438, height: 3 },
  162877497: { name: "Parking Garage - Ohio Union South", electricity: 2087185.0148506837, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: 2087185.0148506837, height: 6 },
  554354564: { name: "Bus Shelter 44 - Ohio Union NB", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  30172346: { name: "Page Hall", electricity: 5360015.847256186, steam: -1, heat: 9978913.422009602, gas: 0, cooling: -1, totalEnergy: 15338929.26926579, height: 6 },
  1450159618: { name: "Building 1450159618", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1673845380812325: { name: "Building 1673845380812325", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 2.9115853 },
  374583496: { name: "Building 374583496", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.9 },
  3885113010670085: { name: "Building 3885113010670085", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4.279184 },
  1472145971: { name: "Building 1472145971", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  504843002: { name: "Research Administration Building", electricity: 7083773.286949318, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: 7083773.286949318, height: 11.5 },
  469590192: { name: "Center for Integrative Medicine", electricity: -1, steam: -1, heat: -1, gas: 1230698.2438749315, cooling: -1, totalEnergy: 1230698.2438749315, height: 5.6 },
  1426092423: { name: "Bus Testing Facility", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  469590191: { name: "Building 469590191", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  469536644: { name: "Building 469536644", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 2.8 },
  469536648: { name: "Building 469536648", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  469536646: { name: "Building 469536646", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  469536649: { name: "Building 469536649", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  469536645: { name: "Building 469536645", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  469536654: { name: "Building 469536654", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4 },
  3488646726916585: { name: "Goss, Leonard W, Laboratory", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.8259325 },
  154204426: { name: "Building 154204426", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  503833670: { name: "Veterinary Medicine Academic", electricity: 18592377.861760724, steam: 59494547.596704125, heat: -1, gas: 85371.19499999999, cooling: 6109244.6308766, totalEnergy: 84281541.28434145, height: 3 },
  154204424: { name: "Building 154204424", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9.3 },
  503833669: { name: "Sisson Hall", electricity: 13066887.535529403, steam: 51173996.84227177, heat: -1, gas: 2189.0049999999997, cooling: 3932027.7661667424, totalEnergy: 68175101.14896792, height: 3 },
  43397984: { name: "Morrill, Justin S, Tower", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 25.2 },
  547166531: { name: "Building 547166531", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9.3 },
  48208477: { name: "Building 48208477", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 8.9 },
  433864287: { name: "Building 433864287", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 8.9 },
  1639190: { name: "Building 1639190", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 8.5 },
  158711263: { name: "Physical Activity and Education Services - PAES", electricity: 8700681.462253397, steam: -1, heat: 21425346.875474244, gas: -1, cooling: 7493033.0711949235, totalEnergy: 37619061.40892257, height: 8.9 },
  158702631: { name: "Wilce, John W, Student Health Center", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: 23130994.341192983, height: 8.1 },
  154204681: { name: "Townshend Hall", electricity: 4364989.060644649, steam: -1, heat: 11910904.081081076, gas: -1, cooling: 2543793.6544199693, totalEnergy: 18819686.796145696, height: 12.4 },
  173849218: { name: "Building 173849218", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  154204455: { name: "Independence Hall", electricity: 1262469.3350079604, steam: 5453293.365841336, heat: -1, gas: -1, cooling: 414544.5198977661, totalEnergy: 7130307.220747062, height: 9 },
  50058180: { name: "University Hall", electricity: 2960732.9376746537, steam: -1, heat: 9378050.4160506, gas: -1, cooling: 245724.87059259575, totalEnergy: 12584508.224317849, height: 11.7 },
  154204623: { name: "Building 154204623", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 12.4 },
  154204440: { name: "Hughes Hall", electricity: 909811.762791996, steam: -1, heat: 13508917.598649975, gas: -1, cooling: -1, totalEnergy: 14418729.361441972, height: 9.3 },
  154204675: { name: "Sullivant, Joseph, Hall", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9.3 },
  1345206164: { name: "Building 1345206164", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  537538847: { name: "Building 537538847", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 17.6 },
  154204611: { name: "Wexner Center for the Arts", electricity: 13509385.9361124, steam: -1, heat: 27667465.168124903, gas: -1, cooling: 17024569.892978426, totalEnergy: 58201420.99721573, height: 17.6 },
  918044386: { name: "Building 918044386", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.3 },
  770472412: { name: "Building 770472412", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 15.5 },
  1362769268: { name: "Building 1362769268", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  838647044: { name: "Building 838647044", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6 },
  469536655: { name: "Building 469536655", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 31 },
  838647045: { name: "Building 838647045", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  469536656: { name: "Martha Morehouse Outpatient Care", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: 242285554.77035177, height: 9.3 },
  1924107101538535: { name: "Building 1924107101538535", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3.11126 },
  850329847: { name: "Building 850329847", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.5 },
  469536659: { name: "Building 469536659", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.5 },
  4272221533169385: { name: "Building 4272221533169385", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1306947520: { name: "Equine Arena", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  2184586863378645: { name: "Building 2184586863378645", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.445049 },
  876288350: { name: "Cogeneration Plant", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3.5 },
  154204448: { name: "Learning Gardens Storage Shed", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  65314133677855: { name: "OSU Veterinary Medical Center", electricity: 62041432.17358421, steam: -1, heat: 107962721.2265729, gas: 19044343.5, cooling: 0, totalEnergy: 189048496.9001571, height: 7.8653846 },
  849834795: { name: "Frank Stanton Veterinary Spectrum of Care Clinic", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: 4006998.619999998, height: 5.6 },
  161311532: { name: "Ornamental Plant Germplasm Center", electricity: 2653615.3141173585, steam: 17157114.85745355, heat: -1, gas: -1, cooling: -1, totalEnergy: 19810730.171570912, height: 5 },
  60822820: { name: "Building 60822820", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 15.4 },
  1133883295: { name: "Coffey Rd Recreation Complex", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3.1 },
  1818797913012365: { name: "Building 1818797913012365", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4.082465 },
  154204810: { name: "Smith, Thomas, Electrical Substation", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: 6395033.3017173465, height: 9.2 },
  154204567: { name: "McCracken Power Plant", electricity: 120146250.84181133, steam: 5356053734854388, heat: 21022184.21705603, gas: 3998609334102895, cooling: 138836141.80730075, totalEnergy: 9354663348961860, height: 15.4 },
  380154470: { name: "Generator Building", electricity: 3838571.709239997, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: 3838571.709239997, height: 15.4 },
  158686845: { name: "Building 158686845", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 15.4 },
  154204210: { name: "Baker Systems Engineering Building", electricity: 5276413.032215935, steam: -1, heat: 0, gas: -1, cooling: 79600578.65465389, totalEnergy: 84876991.68686983, height: 16 },
  154204784: { name: "Maintenance Building", electricity: 2955471.7109636473, steam: -1, heat: 18193602.223267883, gas: -1, cooling: -1, totalEnergy: 21149073.93423153, height: 12.6 },
  154204363: { name: "Building 154204363", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 12.4 },
  154204365: { name: "Cockins, Edith, Hall", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 15.5 },
  50058181: { name: "Dulles, Foster Rhea, Hall", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 12.4 },
  158694852: { name: "Mathematics Tower", electricity: 13803924.82906666, steam: -1, heat: 92361026.77037185, gas: -1, cooling: 6724167.821062932, totalEnergy: 112889119.42050144, height: 15.5 },
  38917471: { name: "209 W. 18th Avenue", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: 6087974.770704697, height: 24.8 },
  154204804: { name: "Eighteenth Ave, 209 W", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: 6087974.770704697, height: 8 },
  158684152: { name: "Journalism Building", electricity: 6448197.522666689, steam: -1, heat: 15958899.84921222, gas: -1, cooling: 2840763.9310751897, totalEnergy: 25247861.3029541, height: 16 },
  2075433: { name: "Building 2075433", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 16 },
  140338939: { name: "Bricker, John W, Hall", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9.3 },
  6618923: { name: "Denney, Joseph Villiers, Hall", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9.3 },
  154204395: { name: "18th Avenue Library", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: 30484709.587772142, height: 15.5 },
  154204806: { name: "Eighteenth Avenue Library", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 16 },
  154204447: { name: "Building 154204447", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 15.5 },
  4600549324555165: { name: "Building 4600549324555165", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3.3835256 },
  154204452: { name: "Building 154204452", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9.3 },
  693909171: { name: "Timashev Family Music Building", electricity: 6283852.722658682, steam: -1, heat: 8009794.267422819, gas: -1, cooling: 1985320.63576531, totalEnergy: 16278967.62584681, height: 8.3 },
  154204673: { name: "Stillman Hall", electricity: 6790030.073673901, steam: -1, heat: 10171973.802381955, gas: 437.801000000001, cooling: -1, totalEnergy: 16962441.677055854, height: 12.4 },
  693909170: { name: "Theatre, Film and Media Arts Building", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  537538846: { name: "Weigel, Eugene J, Hall", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 17.6 },
  1025308628546435: { name: "Building 1025308628546435", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  8205503: { name: "Building 8205503", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 18.6 },
  156337669: { name: "Arps, George F, Hall", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9.3 },
  770472407: { name: "University District District 1", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 15.5 },
  154215415: { name: "Building 154215415", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9.4 },
  154215389: { name: "Building 154215389", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9.4 },
  376913069: { name: "Blankenship, Michael, Hall", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.5 },
  2095262329275535: { name: "Building 2095262329275535", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 2.2915156 },
  3151305038478555: { name: "Building 3151305038478555", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  2654570144298915: { name: "Building 2654570144298915", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  154204831: { name: "Adventure Recreation Center", electricity: 11841438.590564007, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: 11841438.590564007, height: 8.7 },
  154204791: { name: "Parker, Thomas L, Food Science and Technology Building", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: 51177793.08969587, height: 3 },
  154204451: { name: "Howlett, Freeman S, Hall", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  154204801: { name: "Animal Science Building", electricity: 6876425.0308039915, steam: 2548529.003961426, heat: -1, gas: 20994452.513559744, cooling: -1, totalEnergy: 30419406.548325162, height: 6.3 },
  60822819: { name: "Plumb Hall", electricity: 2346071.15180967, steam: 0, heat: -1, gas: 4883132.083625822, cooling: -1, totalEnergy: 7229203.235435492, height: 8.5 },
  38911610: { name: "Building 38911610", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6 },
  38911612: { name: "Dreese Laboratories", electricity: 33265144.399009753, steam: -1, heat: 29594897.507972315, gas: -1, cooling: -1, totalEnergy: 59581493780.306114, height: 18.6 },
  300842706: { name: "Northwest Garage", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: 1891475.8146746426, height: 32 },
  162882711: { name: "Building 162882711", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  8663659: { name: "Building 8663659", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 13.1 },
  158681433: { name: "Caldwell Laboratory", electricity: 11842838.583299393, steam: -1, heat: 46365768.5078271, gas: -1, cooling: 76971735.635815, totalEnergy: 135180342.7269415, height: 16 },
  162882710: { name: "Building 162882710", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.2 },
  154204218: { name: "Bolz, Harold A, Hall", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 16 },
  154204714: { name: "Physics Research Building", electricity: 68021945.53352532, steam: -1, heat: 115955649.55841833, gas: 77344.84333333332, cooling: 34951015.01371946, totalEnergy: 219005954.94899645, height: 13.6 },
  154204443: { name: "Hitchcock Hall", electricity: 12834769.290991014, steam: -1, heat: 14011705.712035302, gas: 0, cooling: 2646576.228397044, totalEnergy: 29493051.23142336, height: 16 },
  154204656: { name: "Smith, Alpheus, Laboratory", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 25 },
  154204575: { name: "McPherson Chemical Laboratory", electricity: 11020361294.400124, steam: 0, heat: 0, gas: 45969.10499999999, cooling: 6971190.83452762, totalEnergy: 11027378454.339651, height: 20 },
  331932595: { name: "Chemical & Biomolecular Engineering Building", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  547179648: { name: "Celeste, Richard F, Laboratory of Chemistry", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: 65282941.33974052, height: 9.3 },
  636732817: { name: "Fontana, Mars G, Laboratories", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 15.5 },
  154204357: { name: "Building 154204357", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  154204745: { name: "Evans, William Lloyd, Laboratory", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 15.5 },
  154204411: { name: "Building 154204411", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9.3 },
  547179649: { name: "Building 547179649", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9.3 },
  30172348: { name: "Parking Garage - Arps", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: 13427404.09087667, height: 18.6 },
  1188557487: { name: "BMEC Phase 2", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 11 },
  511180184: { name: "Chilled Water Plant, East Regional", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: 1623371367.7697945, height: 8.8 },
  391599099: { name: "Building 391599099", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.2 },
  391599524: { name: "Building 391599524", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.3 },
  391599920: { name: "Building 391599920", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.2 },
  154204635: { name: "Ramseyer Hall", electricity: 4846391.863437997, steam: -1, heat: 12532377.805441191, gas: -1, cooling: -1, totalEnergy: 17378769.66887919, height: 13.6 },
  391599523: { name: "Building 391599523", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.2 },
  480740255: { name: "Building 480740255", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.2 },
  480740266: { name: "Building 480740266", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4.5 },
  527035059: { name: "The View on High", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9.3 },
  480740256: { name: "Building 480740256", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.2 },
  154215398: { name: "Mount, John T. Hall", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 11.9 },
  154215408: { name: "Building 154215408", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  259943875: { name: "Building 259943875", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.9 },
  2260700262242915: { name: "Building 2260700262242915", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  2707172357710145: { name: "Building 2707172357710145", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1408478457955255: { name: "Building 1408478457955255", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 2.0167186 },
  5609308249207865: { name: "Building 5609308249207865", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 2.0337396 },
  651464598648745: { name: "Building 651464598648745", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  1825957577113945: { name: "Building 1825957577113945", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3.6552305 },
  4591629835449235: { name: "Building 4591629835449235", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 8.03316 },
  4332533975012315: { name: "Building 4332533975012315", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 8.903588 },
  5388275088567095: { name: "Building 5388275088567095", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 10.323378 },
  860417995564215: { name: "Building 860417995564215", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 7.988954 },
  363192048013655: { name: "Building 363192048013655", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 2.0867715 },
  154204727: { name: "Agricultural Engineering Building", electricity: 8292329.932682632, steam: -1, heat: 17492079.338282898, gas: 5837.346666666666, cooling: -1, totalEnergy: 25790246.617632195, height: 6.7 },
  154204645: { name: "Saint John Arena", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: 43914988.32271447, height: 7.6 },
  154204809: { name: "Pfahl, John K, Executive Education Building", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: 35483870.05789182, height: 13.1 },
  154204679: { name: "Daley Family Pavilion", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 24.8 },
  554354570: { name: "Bus Shelter 57 - Knowlton Hall", electricity: 20953410.442008033, steam: -1, heat: 0, gas: 345.7322601614751, cooling: 0, totalEnergy: 20953756.174268194, height: 3 },
  154204386: { name: "Converse, George L, Hall", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9.3 },
  1299899578: { name: "Fisher, Max M, Hall", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  158742503: { name: "Building 158742503", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 24.8 },
  154204737: { name: "Mason, Raymond E, Hall", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 12.1 },
  154204764: { name: "Building 154204764", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 13.6 },
  554354569: { name: "Bus Shelter 56 - Mason Hall", electricity: 13437042.572070755, steam: -1, heat: 13771793.525620814, gas: -1, cooling: 20167969.613982104, totalEnergy: 47376805.71167367, height: 3 },
  160626242: { name: "Mendoza House", electricity: 1223418.160138518, steam: -1, heat: -1, gas: 6101139.875639611, cooling: -1, totalEnergy: 7324558.035778129, height: 12.4 },
  154204725: { name: "Gerlach, John B, Graduate Programs Building", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: 54397682.9877231, height: 9.9 },
  454962372: { name: "Scott House", electricity: 19083846.249541283, steam: -1, heat: 25395991.085833274, gas: 60530562.35836468, cooling: 6848585.154572764, totalEnergy: 111858984.848312, height: 21.7 },
  554354568: { name: "Building 554354568", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  454962354: { name: "Blackburn House", electricity: 7225216.11105869, steam: -1, heat: 15000354.78144281, gas: -1, cooling: 3400461.842612027, totalEnergy: 25626032.735113528, height: 24.8 },
  154204812: { name: "Norton House", electricity: 0, steam: -1, heat: 444.10029831707993, gas: -1, cooling: -1, totalEnergy: 444.10029831707993, height: 12.4 },
  154204776: { name: "Haverfield House", electricity: 1856961.9580079983, steam: -1, heat: 0, gas: -1, cooling: -1, totalEnergy: 1856961.9580079983, height: 12.4 },
  154204554: { name: "Building 154204554", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 18.6 },
  454962351: { name: "Davis, Tom W, Tower", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 18.6 },
  538597078: { name: "Davis, Tom W, Tower", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 22.9 },
  375728895: { name: "Curl Hall", electricity: 4479946.429992004, steam: -1, heat: 1799405.764642658, gas: 23047261.844400946, cooling: 1483375.1199389521, totalEnergy: 30809989.158974558, height: 6.2 },
  154204814: { name: "Barrett House", electricity: 2075906.5599919995, steam: -1, heat: 2109509.9235400283, gas: -1, cooling: -1, totalEnergy: 4185416.483532028, height: 12.4 },
  154204778: { name: "Halloran House", electricity: 1151293.093341321, steam: -1, heat: 906.7313329455131, gas: -1, cooling: -1, totalEnergy: 1152199.8246742666, height: 12.4 },
  7809355: { name: "Building 7809355", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 8.1 },
  527035054: { name: "Building 527035054", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 8.2 },
  527035057: { name: "Building 527035057", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9.3 },
  156336555: { name: "Ohio Stater Mall", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4.2 },
  454962361: { name: "Donatos Pizza", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 21.7 },
  527035046: { name: "Building 527035046", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6 },
  527179496: { name: "Building 527179496", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.2 },
  527035050: { name: "Building 527035050", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 12.4 },
  527035040: { name: "Building 527035040", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.7 },
  527179497: { name: "Building 527179497", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.2 },
  527179515: { name: "Building 527179515", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.2 },
  527035043: { name: "Building 527035043", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4.3 },
  980414638: { name: "Building 980414638", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.8 },
  527035048: { name: "Building 527035048", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.2 },
  527179498: { name: "Building 527179498", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.2 },
  375856188: { name: "Bowen House", electricity: 5780900.154016005, steam: -1, heat: 7521950.23288084, gas: -1, cooling: 3703908.0320765786, totalEnergy: 17006758.418973424, height: 18.6 },
  3720812695389265: { name: "Building 3720812695389265", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  839112214: { name: "Innovation Way", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  839112215: { name: "Energy Advancement and Innovation Center", electricity: 0, steam: 421078525.43999994, heat: 1442850.824098071, gas: -1, cooling: 14035704.341289593, totalEnergy: 436557080.6053876, height: 3 },
  504465673: { name: "Fisher Commons", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: 173212152.54076105, height: 9.3 },
  504465672: { name: "Building 504465672", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9.3 },
  504465670: { name: "Building 504465670", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9.3 },
  504465671: { name: "Building 504465671", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9.3 },
  504465668: { name: "Building 504465668", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9.3 },
  504465669: { name: "Building 504465669", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9.3 },
  504465675: { name: "Building 504465675", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4.3 },
  504465676: { name: "Building 504465676", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.1 },
  504465674: { name: "Building 504465674", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3.2 },
  160500615: { name: "Agricultural Administration Building", electricity: 7005292.89394133, steam: -1, heat: 3184.8321560102777, gas: -1, cooling: -1, totalEnergy: 7008477.726097341, height: 8 },
  141245407463815: { name: "Gas House 22", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 2.2380261 },
  154204420: { name: "Building 154204420", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 7.6 },
  154204766: { name: "Ice Rink", electricity: 10597528.922015987, steam: -1, heat: 8580014.110414585, gas: -1, cooling: -1, totalEnergy: 19177543.03243057, height: 7.6 },
  158734277: { name: "Parking Garage - Lane Ave", electricity: 4127829.648058681, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: 4127829.648058681, height: 6 },
  158734273: { name: "Student Academic Services Building", electricity: 9456614.10618404, steam: -1, heat: 1154146.46227857, gas: 80993.185, cooling: 7144229.136000005, totalEnergy: 17835982.889462613, height: 18.6 },
  161308319: { name: "The Point on Lane", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4.6 },
  154204458: { name: "Jesse Owens Recreation Center North", electricity: 1429124.5302500408, steam: -1, heat: -1, gas: 0, cooling: -1, totalEnergy: 1429124.5302500408, height: 5.4 },
  154204796: { name: "Archer, John F, House", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 12.4 },
  1323767043: { name: "Shell", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  375725690: { name: "Building 375725690", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 24.8 },
  154204818: { name: "Torres House", electricity: 6672022.751458673, steam: -1, heat: 10632831.644653462, gas: 24989731.625989713, cooling: 4430885.342742661, totalEnergy: 46725471.36484451, height: 37.2 },
  18116986: { name: "Building 18116986", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  396264917: { name: "Building 396264917", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 3 },
  454962355: { name: "Building 454962355", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9.3 },
  154204820: { name: "Nosker House", electricity: 5732178.145208006, steam: -1, heat: 8031098.473710777, gas: 3754143.5749999997, cooling: 9661910.966352398, totalEnergy: 27179331.16027118, height: 40.3 },
  454962365: { name: "Building 454962365", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 24.8 },
  480313569: { name: "StateHouse Lane", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9.3 },
  480313567: { name: "Building 480313567", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9.3 },
  480313566: { name: "Building 480313566", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.2 },
  616413848: { name: "Building 616413848", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 12.4 },
  480313565: { name: "Building 480313565", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.2 },
  480313564: { name: "Building 480313564", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.2 },
  772761184: { name: "Houston House", electricity: 8762860.081341352, steam: -1, heat: 12178637.59925276, gas: 31164365.98748779, cooling: 3598517.0706918873, totalEnergy: 55704380.738773786, height: 3 },
  480313563: { name: "Building 480313563", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9.3 },
  154204821: { name: "Houck House", electricity: 2890895.3660000023, steam: -1, heat: 6741542.574286151, gas: -1, cooling: -1, totalEnergy: 9632437.940286154, height: 15.5 },
  154204816: { name: "Building 154204816", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 40.3 },
  375835942: { name: "Raney House", electricity: 6562896.094658666, steam: -1, heat: 0, gas: 42659074.45358954, cooling: 4041569.0474636406, totalEnergy: 53263539.59571185, height: 21.7 },
  161310800: { name: "Newman Center", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 7 },
  480313558: { name: "Lane Terrace", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.2 },
  480313559: { name: "Building 480313559", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9.3 },
  480313560: { name: "Building 480313560", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.2 },
  480740251: { name: "Building 480740251", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.2 },
  161311063: { name: "Building 161311063", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.2 },
  480740248: { name: "Building 480740248", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4.7 },
  761775355: { name: "Building 761775355", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 15.5 },
  761775352: { name: "Building 761775352", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.2 },
  480740250: { name: "Building 480740250", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 4.7 },
  480740249: { name: "North Pearl Street", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.2 },
  851136146: { name: "Building 851136146", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9.3 },
  851136156: { name: "Building 851136156", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9.3 },
  851136147: { name: "Building 851136147", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9.3 },
  376256577: { name: "CVS Pharmacy", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.2 },
  376256576: { name: "Buffalo Wild Wings", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6.2 },
  851136155: { name: "Building 851136155", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9.3 },
  376256584: { name: "Buffalo Wild Wings", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.2 },
  851136148: { name: "Building 851136148", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9.3 },
  668943283: { name: "Building 668943283", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 6 },
  851136154: { name: "Building 851136154", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 9.3 },
  376256582: { name: "Building 376256582", electricity: -1, steam: -1, heat: -1, gas: -1, cooling: -1, totalEnergy: -1, height: 5.2 },
};


// ── Color calculation ───────────────────────────────────────────

function getColorForValue(value: number, type: UtilityType): string {
  // Common logic for all utilities: Gray for no data (-1), transparent for zero/negative
  if (value === -1) return "rgb(100, 100, 100)";
  if (value <= 0) return "rgba(0,0,0,0)";
  
  // Log scale parameters for each utility (condensed ranges for better visual variation)
  let minLog: number, maxLog: number, colorBase: [number, number, number];
  
  if (type === "electricity") {
    // Electricity: Condensed log scale, cyan color gradient
    // Range: 1 million to 100 million (3 orders of magnitude)
    minLog = 6;      // log10(1,000,000)
    maxLog = 9;      // log10(1,000,000,000)
    colorBase = [0, 40, 40];  // Very dark cyan base (darker)
  } else if (type === "steam") {
    // Steam: Condensed log scale, purple color gradient  
    // Range: 1 million to 10 billion (4 orders of magnitude)
    minLog = 6;       // log10(1,000,000)
    maxLog = 10;      // log10(10,000,000,000)
    colorBase = [40, 0, 60];  // Very dark purple base (changed from gray)
  } else if (type === "heat") {
    // Heat: Condensed log scale, red color gradient
    // Range: 1 million to 100 million (2 orders of magnitude)
    minLog = 6;      // log10(1,000,000)
    maxLog = 8;      // log10(100,000,000)
    colorBase = [60, 0, 0];  // Very dark red base (darker)
  } else if (type === "gas") {
    // Gas: Condensed log scale, green color gradient  
    // Range: 1 million to 10 billion (4 orders of magnitude)
    minLog = 6;       // log10(1,000,000)
    maxLog = 10;      // log10(10,000,000,000)
    colorBase = [0, 40, 0];  // Very dark green base (darker)
  } else if (type === "cooling") {
    // Cooling: Condensed log scale, blue color gradient
    // Range: 1 million to 100 million (2 orders of magnitude)
    minLog = 6;      // log10(1,000,000)
    maxLog = 8;      // log10(100,000,000)
    colorBase = [0, 0, 60];  // Very dark blue base (darker)
  } else {
    // totalEnergy: REAL energy data with condensed log scale for better visual variation
    
    // Gray for buildings with no data
    if (value === -1) return "rgb(100, 100, 100)";
    
    // Transparent for zero/negative values
    if (value <= 0) return "rgba(0,0,0,0)";
    
    // Condensed log scale normalization
    // Range: 1 million to 10 billion (4 orders of magnitude)
    // Values above max are capped at darkest pink
    const logValue = Math.log10(value);
    const logMin = 6;    // log10(1,000,000)
    const logMax = 10;   // log10(10,000,000,000)
    
    // Calculate normalized position (0 to 1+)
    let t = (logValue - logMin) / (logMax - logMin);
    
    // Cap values above max at 1.0 (darkest pink)
    t = Math.min(t, 1.0);
    
    // Clamp to valid range
    t = Math.max(0, t);
    
    // Pink gradient: very dark pink to very light pink/white
    const r = Math.round(40 + t * 215);   // 40-255 (very dark to white)
    const g = Math.round(0 + t * 255);    // 0-255 (black to white)
    const b = Math.round(20 + t * 235);   // 20-255 (very dark pink to white)
    return `rgb(${r}, ${g}, ${b})`;
  }
  
  // Apply log scale normalization for electricity, steam, heat, gas, cooling
  const logValue = Math.log10(value);
  let t = (logValue - minLog) / (maxLog - minLog);
  
  // Cap outliers at 1.0
  t = Math.min(t, 1.0);
  
  // Clamp to valid range [0, 1]
  t = Math.max(0, t);
  
  // Gradient from dark color to near-white
  const r = Math.round(colorBase[0] + t * (255 - colorBase[0]));
  const g = Math.round(colorBase[1] + t * (255 - colorBase[1]));
  const b = Math.round(colorBase[2] + t * (255 - colorBase[2]));
  return `rgb(${r}, ${g}, ${b})`;
}

// ── Generate color expression ──────────────────────────────────────────

function generateColorExpression(utility: UtilityType): any[] {
  // Build match expression that checks BOTH building_id (for parts) and feature.id (for standalone buildings)
  // ["match", ["coalesce", ["get", "building_id"], ["id"]], id1, color1, id2, color2, ..., "#444"]
  const matchPairs: any[] = [];
  
  Object.entries(BUILDING_DATA).forEach(([buildingId, data]) => {
    const id = parseInt(buildingId);
    let value: number;
    
    switch (utility) {
      case "electricity":
        value = data.electricity;
        break;
      case "steam":
        value = data.steam;
        break;
      case "heat":
        value = data.heat;
        break;
      case "gas":
        value = data.gas;
        break;
      case "cooling":
        value = data.cooling;
        break;
      case "totalEnergy":
        value = data.totalEnergy;
        break;
    }
    
    const color = getColorForValue(value, utility);
    matchPairs.push(id, color);
  });
  
  // Use coalesce to check building_id first (for parts), fallback to feature.id (for standalone)
  return ["match", ["coalesce", ["get", "building_id"], ["id"]], ...matchPairs, "#444"];
}

// ── Component ───────────────────────────────────────────────────

export interface SelectedBuilding {
  name: string;
  electricity: number;
  steam: number;
  heat: number;
  gas: number;
  cooling: number;
  totalEnergy: number;
}

interface CampusMapProps {
  activeUtility: UtilityType;
  onBuildingSelect: (building: SelectedBuilding | null) => void;
}

export default function CampusMap({
  activeUtility,
  onBuildingSelect,
}: CampusMapProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<mapboxgl.Map | null>(null);
  const onBuildingSelectRef = useRef(onBuildingSelect);

  // Keep the callback ref updated
  useEffect(() => {
    onBuildingSelectRef.current = onBuildingSelect;
  }, [onBuildingSelect]);

  // Initialize map ONCE
  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (mapRef.current) return; // Prevent re-initialization
    if (!MAPBOX_TOKEN) {
      console.error("Missing VITE_MAPBOX_TOKEN. Add it to your .env file.");
      return;
    }

    try {
      mapboxgl.accessToken = MAPBOX_TOKEN;

      const map = new mapboxgl.Map({
        container: mapContainerRef.current,
        style: "mapbox://styles/mapbox/dark-v11",
        center: [-83.015, 40.0],
        zoom: 14.5,
        pitch: 60,
        bearing: -15,
        antialias: true,
      });

      mapRef.current = map;

      map.on("error", (e) => {
        console.error("Map error:", e);
      });

      map.on("load", () => {
        // A. STANDARD 3D BUILDINGS (now with property-based coloring)
        const layers = map.getStyle().layers!;
        const labelLayerId = layers.find(
          (l) => l.type === "symbol" && l.layout && "text-field" in l.layout
        )?.id;

        // Generate color match expression from BUILDING_DATA
        const buildingColorExpression = generateColorExpression(activeUtility);

        map.addLayer(
          {
            id: "3d-buildings",
            source: "composite",
            "source-layer": "building",
            filter: ["==", "extrude", "true"],
            type: "fill-extrusion",
            minzoom: 13,
            paint: {
              "fill-extrusion-color": buildingColorExpression as any,
              "fill-extrusion-height": ["get", "height"],
              "fill-extrusion-base": ["get", "min_height"],
              "fill-extrusion-opacity": 0.8,
            },
          },
          labelLayerId
        );

        // C. HOVER INTERACTION
        map.on("mouseenter", "3d-buildings", (e) => {
          const feature = e.features?.[0];
          if (feature) {
            const buildingId = (feature.properties?.building_id || feature.id) as number;
            if (BUILDING_DATA[String(buildingId)]) {
              map.getCanvas().style.cursor = "pointer";
            }
          }
        });

        map.on("mouseleave", "3d-buildings", () => {
          map.getCanvas().style.cursor = "";
        });

        // D. CLICK INTERACTION
        map.on("click", "3d-buildings", (e) => {
          const feature = e.features?.[0];
          if (!feature) return;

          // For building:part features, use properties.building_id, otherwise use feature.id
          const buildingId = (feature.properties?.building_id || feature.id) as number;
          const data = BUILDING_DATA[String(buildingId)];

          if (data) {
            // Known building - show info and fly to it
            console.log("🏢 KNOWN BUILDING:", data.name);
            onBuildingSelectRef.current({
              name: data.name,
              electricity: data.electricity,
              steam: data.steam,
              heat: data.heat,
              gas: data.gas,
              cooling: data.cooling,
              totalEnergy: data.totalEnergy,
            });

            // Cinematic "Swoop" fly-to
            map.flyTo({
              center: e.lngLat,
              zoom: 17,
              pitch: 80,
              bearing: map.getBearing() + 45,
              speed: 0.8,
              curve: 1,
              essential: true,
            });
          } else {
            // Unknown building - log ID for adding to catalog
            console.log("🔍 UNKNOWN BUILDING CLICKED:");
            console.log("   building_id:", buildingId);
            console.log("   properties:", feature.properties);
            console.log("\n📝 Add this to BUILDING_DATA:");
            console.log(`   ${buildingId}: { name: "???", electricity: 100, steam: 50, heat: 75, gas: 80, cooling: 90, totalEnergy: 110, height: 40 },`);
          }
        });
      });
    } catch (error) {
      console.error("Failed to initialize map:", error);
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []); // Empty dependency - only run once

  // Update building colors when utility changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded()) return;

    // Update the color expression based on current utility
    const newColorExpression = generateColorExpression(activeUtility);
    
    if (map.getLayer("3d-buildings")) {
      map.setPaintProperty(
        "3d-buildings",
        "fill-extrusion-color",
        newColorExpression as any
      );
    }
  }, [activeUtility]);

  return <div ref={mapContainerRef} style={{ width: "100%", height: "100%" }} />;
}
