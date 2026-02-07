📋 Master Prompt for GitHub Copilot: The OSU "Digital Twin" Dashboard
Role: You are a Senior Frontend Engineer specializing in Data Visualization, React, TypeScript, and Mapbox GL JS.

I have a working prototype of a 3D "Digital Twin" for the Ohio State University campus, currently written as a single index.html file using vanilla JavaScript and Mapbox GL JS.

The Goal: I need to refactor this prototype into a modern React + TypeScript application using Vite.

We are building a 3D "Digital Twin" of the Ohio State University campus to visualize energy inefficiency. The core concept is "The Fog of Waste"—instead of charts, we show inefficiency as a colored fog filling the 3D volume of buildings.

The Tech Stack:

Framework: React + TypeScript (scaffolded with Vite).

Map Engine: react-map-gl (Mapbox GL JS wrapper).

Styling: Tailwind CSS (for the HUD/Overlay).

Data: GeoJSON (generated from CSVs).

🌟 The User Experience (Your Implementation Guide)
1. The "Gray City" (Default View)

Visual: The map initializes on OSU ([-83.015, 40.000]). The base layer is the standard Mapbox 3D Buildings (OpenStreetMap data), rendered in a dark, semi-transparent "Glass" style (opacity: 0.6).

Context: This provides the physical shell of the campus.

2. The "Fog" Visualization (The Core Metric)

Visual: Inside each "Glass" building, we render a colored, translucent 3D extrusion (the "Fog").

Data Driven: The density (opacity) and color of the fog represent Energy Use Intensity (EUI).

Electricity: Faint Yellow Fog. (Darker yellow = Higher Usage).

Heat: Faint Red Fog. (Darker red = Higher Usage).

Steam: Faint Orange/White Fog.

Global View: When zooming out, users see "Hotspots" of dark yellow/red fog across the campus, instantly identifying inefficient zones.

3. The Cinematic "Swoop" (Interaction)

Action: User clicks a specific building.

Camera: The camera does not just zoom in. It swoops (using flyTo) to a low-angle Side View (pitch: 80, bearing: +45).

Effect: This creates a "Hero" shot, looking up at the glowing building.

UI: A details card appears showing the building's name and specific stats.

4. The "Retrofit" Simulation (The Insight)

Interaction: A toggle switch in the UI: "Current Mode" vs. "Future Mode".

Effect:

Current Mode: Shows real-time inefficiency (e.g., Building X is filled with thick, dark red fog).

Future Mode: Instantly updates the fog layer to reflect our predictive model's recommendations. The thick red fog dissolves into a clean, faint pink mist.

Value: This visually proves the impact of our proposed solution.

🛠️ Step-by-Step Coding Plan
Phase 1: Project Setup

Initialize a Vite + React + TS project within this DataIO folder and call it "Animation".

Install react-map-gl, mapbox-gl, and tailwindcss.

Set up the API Key environment variable.

Phase 2: The Map Component (Map.tsx)

Initialize the map with dark-v11 style.

Add the Standard 3D Buildings Layer (Gray/Glass).

Create a Source for our custom data (buildings.geojson).

Create the Fill-Extrusion Layer for the "Fog," binding its fill-extrusion-color and fill-extrusion-opacity to the data properties.

Phase 3: The Interaction Logic

Create state variables: activeUtility (string) and isRetrofitMode (boolean).

Dynamic Styling: Write a function that updates the Mapbox paint properties when these states change.

Example: If activeUtility === 'HEAT', change fog color to Red. If isRetrofitMode is true, use the future_heat data field instead of current_heat.

Phase 4: The Cinematic Camera

Implement the onClick handler.

Use the mapRef.current.flyTo() method with the specific pitch: 80 and bearing offsets to achieve the "Swoop" effect.

Phase 5: The UI Overlay (Overlay.tsx)

Build a sleek "Command Center" HUD using Tailwind.

Include:

Utility Tabs: (Electricity, Heat, Steam, Gas, Cooling).

Retrofit Toggle: A toggle switch.

Info Card: Displays building stats when selected.