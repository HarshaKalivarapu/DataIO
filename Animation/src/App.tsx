import { useState } from "react";
import CampusMap from "./components/Map";
import type { SelectedBuilding } from "./components/Map";

type UtilityType = "electricity" | "steam" | "heat" | "gas" | "cooling" | "totalEnergy";

function formatEnergyValue(value: number): string {
  if (value === -1) return "No Data";
  if (value === 0) return "0";
  
  // For very large numbers, use exponential notation
  if (value >= 1e9) {
    return value.toExponential(2);
  }
  
  // For smaller numbers, use regular formatting with commas
  return value.toLocaleString('en-US', { maximumFractionDigits: 0 });
}

function App() {
  const [activeUtility, setActiveUtility] = useState<UtilityType>("electricity");
  const [selected, setSelected] = useState<SelectedBuilding | null>(null);

  return (
    <div className="relative w-screen h-screen overflow-hidden">
      {/* Map fills the viewport */}
      <div className="absolute inset-0">
        <CampusMap
          activeUtility={activeUtility}
          onBuildingSelect={setSelected}
        />
      </div>

      {/* HUD Overlay */}
      <div className="absolute top-5 left-5 z-10 w-64 rounded-xl border border-gray-700 bg-black/90 p-5 font-sans text-white">
        <h2 className="mt-0 text-lg font-bold">OSU Energy Consumption Map</h2>
        <p className="text-sm text-gray-400">3D Visualization</p>

        <button
          onClick={() => setActiveUtility("electricity")}
          className={`mb-2 w-full rounded-md border px-4 py-2 text-sm font-semibold transition ${
            activeUtility === "electricity"
              ? "border-transparent bg-cyan-400 text-black"
              : "border-gray-600 bg-gray-800 text-white hover:bg-gray-700"
          }`}
        >
          ELECTRICITY
        </button>

        <button
          onClick={() => setActiveUtility("steam")}
          className={`mb-2 w-full rounded-md border px-4 py-2 text-sm font-semibold transition ${
            activeUtility === "steam"
              ? "border-transparent bg-gray-300 text-black"
              : "border-gray-600 bg-gray-800 text-white hover:bg-gray-700"
          }`}
        >
          STEAM
        </button>

        <button
          onClick={() => setActiveUtility("heat")}
          className={`mb-2 w-full rounded-md border px-4 py-2 text-sm font-semibold transition ${
            activeUtility === "heat"
              ? "border-transparent bg-red-400 text-black"
              : "border-gray-600 bg-gray-800 text-white hover:bg-gray-700"
          }`}
        >
          HEAT
        </button>

        <button
          onClick={() => setActiveUtility("gas")}
          className={`mb-2 w-full rounded-md border px-4 py-2 text-sm font-semibold transition ${
            activeUtility === "gas"
              ? "border-transparent bg-green-400 text-black"
              : "border-gray-600 bg-gray-800 text-white hover:bg-gray-700"
          }`}
        >
          GAS
        </button>

        <button
          onClick={() => setActiveUtility("cooling")}
          className={`mb-2 w-full rounded-md border px-4 py-2 text-sm font-semibold transition ${
            activeUtility === "cooling"
              ? "border-transparent bg-blue-400 text-black"
              : "border-gray-600 bg-gray-800 text-white hover:bg-gray-700"
          }`}
        >
          COOLING
        </button>

        <button
          onClick={() => setActiveUtility("totalEnergy")}
          className={`w-full rounded-md border px-4 py-2 text-sm font-semibold transition ${
            activeUtility === "totalEnergy"
              ? "border-transparent bg-pink-400 text-black"
              : "border-gray-600 bg-gray-800 text-white hover:bg-gray-700"
          }`}
        >
          TOTAL ENERGY
        </button>

        {selected && (
          <div className="mt-4 text-cyan-400">
            Selected: <b>{selected.name}</b>
            <p className="text-xs text-gray-400 mt-1">
              Electricity: {selected.electricity}<br/>
              Steam: {selected.steam}<br/>
              Heat: {selected.heat}<br/>
              Gas: {selected.gas}<br/>
              Cooling: {selected.cooling}<br/>
              Total Energy: {formatEnergyValue(selected.totalEnergy)}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
