import os
import math
import random
import requests
from fastapi import FastAPI, Query
from fastapi.responses import JSONResponse
from dotenv import load_dotenv

load_dotenv()
app = FastAPI(title="Urban Python Service")

OWM_KEY = os.getenv("OPENWEATHER_API_KEY")


def feature_collection(features):
    return {"type": "FeatureCollection", "features": features}


@app.get("/air")
def air(city: str = Query("Bucharest")):
    """Return latest air quality points (PM2.5, NO2) as GeoJSON using OpenAQ v2.
    Fallback: small mocked sample if network fails.
    """
    url = "https://api.openaq.org/v2/latest"
    params = {"city": city, "limit": 100}
    try:
        r = requests.get(url, params=params, timeout=15)
        r.raise_for_status()
        data = r.json()
        feats = []
        for item in data.get("results", []):
            coords = item.get("coordinates") or {}
            lon, lat = coords.get("longitude"), coords.get("latitude")
            if lon is None or lat is None:
                continue
            props = {m["parameter"]: m["value"] for m in item.get("measurements", [])}
            feats.append({
                "type": "Feature",
                "geometry": {"type": "Point", "coordinates": [lon, lat]},
                "properties": props,
            })
        return JSONResponse(feature_collection(feats))
    except Exception as e:
        # Fallback mock
        feats = []
        for i in range(10):
            lat = 44.43 + random.uniform(-0.05, 0.05)
            lon = 26.10 + random.uniform(-0.07, 0.07)
            feats.append({
                "type": "Feature",
                "geometry": {"type": "Point", "coordinates": [lon, lat]},
                "properties": {"pm25": random.randint(5, 80), "no2": random.randint(5, 60)},
            })
        return JSONResponse(feature_collection(feats))


@app.get("/temp")
def temp(
    bbox: str | None = Query(None, description="minLon,minLat,maxLon,maxLat"),
    grid: int = Query(20, ge=5, le=60, description="number of points per side"),
):
    """Return a grid of temperature points as GeoJSON.
    If OPENWEATHER_API_KEY present and grid small, sample real temps; else synthesize.
    """
    # Default bbox around Bucharest
    if not bbox:
        # (minLon,minLat,maxLon,maxLat)
        bbox_vals = [26.00, 44.36, 26.25, 44.52]
    else:
        parts = [float(x) for x in bbox.split(',')]
        if len(parts) != 4:
            return JSONResponse({"error": "Invalid bbox"}, status_code=400)
        bbox_vals = parts

    min_lon, min_lat, max_lon, max_lat = bbox_vals
    lon_step = (max_lon - min_lon) / (grid - 1)
    lat_step = (max_lat - min_lat) / (grid - 1)

    feats = []

    def synth_temp(lat, lon):
        # Simple synthetic field with urban heat island bump near city center
        cx, cy = 26.1063, 44.4397  # approx University Square
        r = math.hypot((lon - cx) * 90, (lat - cy) * 111)  # rough km
        base = 24.0  # baseline °C
        uhi = 4.0 * math.exp(- (r ** 2) / (2 * (3.0 ** 2)))  # peak +4C in center
        noise = random.uniform(-0.6, 0.6)
        return round(base + uhi + noise, 1)

    use_real = bool(OWM_KEY) and grid <= 25

    for i in range(grid):
        for j in range(grid):
            lon = min_lon + lon_step * j
            lat = min_lat + lat_step * i
            if use_real:
                try:
                    r = requests.get(
                        "https://api.openweathermap.org/data/2.5/weather",
                        params={"lat": lat, "lon": lon, "appid": OWM_KEY, "units": "metric"},
                        timeout=8,
                    )
                    r.raise_for_status()
                    temp_c = r.json().get("main", {}).get("temp")
                except Exception:
                    temp_c = synth_temp(lat, lon)
            else:
                temp_c = synth_temp(lat, lon)

            feats.append({
                "type": "Feature",
                "geometry": {"type": "Point", "coordinates": [lon, lat]},
                "properties": {"temp": temp_c},
            })

    return JSONResponse(feature_collection(feats))


@app.get("/vegetation")
def vegetation(city: str = Query("Bucharest")):
    """Return green areas (parks/forests) GeoJSON via Overpass API."""
    query = f"""
    [out:json][timeout:25];
    area["name"="{city}"]->.searchArea;
    (
      way["leisure"="park"](area.searchArea);
      relation["leisure"="park"](area.searchArea);
      way["landuse"="forest"](area.searchArea);
      relation["landuse"="forest"](area.searchArea);
      way["natural"="wood"](area.searchArea);
      relation["natural"="wood"](area.searchArea);
    );
    out body; >; out skel qt;
    """
    try:
        r = requests.post("https://overpass-api.de/api/interpreter", data={"data": query}, timeout=30)
        r.raise_for_status()
        data = r.json()
        # Build node dictionary
        nodes = {el["id"]: el for el in data.get("elements", []) if el.get("type") == "node"}
        features = []
        for el in data.get("elements", []):
            if el.get("type") == "way":
                coords = []
                for nid in el.get("nodes", []):
                    n = nodes.get(nid)
                    if n:
                        coords.append([n["lon"], n["lat"]])
                if len(coords) >= 3:
                    if coords[0] != coords[-1]:
                        coords.append(coords[0])
                    features.append({
                        "type": "Feature",
                        "geometry": {"type": "Polygon", "coordinates": [coords]},
                        "properties": {"tags": el.get("tags", {})},
                    })
        return JSONResponse(feature_collection(features))
    except Exception:
        # Minimal fallback rectangle
        return JSONResponse(feature_collection([
            {
                "type": "Feature",
                "geometry": {
                    "type": "Polygon",
                    "coordinates": [[[26.09,44.44],[26.12,44.44],[26.12,44.46],[26.09,44.46],[26.09,44.44]]]
                },
                "properties": {"name": "Mock Park"}
            }
        ]))


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=5000)
