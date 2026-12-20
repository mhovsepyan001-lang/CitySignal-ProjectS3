# CitySignal Yerevan

**UFAR · Project S3 · Topic 13 · Accessible Crowdsourced Accessibility Infrastructure Map**

CitySignal helps residents document accessibility barriers and lets a reviewer see which reports might be checked on the same visit. A companion notebook explores where pedestrian crossings are mapped without audible signals in the Yerevan area.

![CitySignal showing fictional accessibility reports and colored pins on the Yerevan map](docs/map.png)

## Try the prototype

Download the repository as a ZIP, extract it and open [app/index.html](app/index.html) in Chrome. The map and reports run locally. The repository file viewer shows source code.

1. Select **Municipality** to see the eight fictional reports. Six are open. Three fall in one group.
2. Select a case inside the dashed circle. Choose **Resolved**, add a note and save. With only two nearby open reports left, the circle disappears.
3. Select **Citizen** and **My reports**. Click a street or choose **Report a barrier** and **Use map center**. Check the location, describe the issue and optionally attach a photo.
4. Open the saved case in **Municipality**, change its status and return to **Citizen** to check its history.

The municipality is simulated. Nothing is sent to city services. Reports stay in the current browser’s IndexedDB. Use the folder icon to export a backup before moving the app. Import adds new IDs and skips existing ones. There is no live synchronization. Exported files can contain photos, notes and precise coordinates. Keep them private.

## Explore the analysis

[Open the notebook](notebooks/CitySignal-Final.ipynb) · [Download the input ZIP](data/CitySignal-data.zip) · [Data attribution](data/SOURCE.txt)

**Google Colab** — Upload the notebook to [Colab](https://colab.research.google.com/), select **Runtime → Run all** and choose the unopened input ZIP when prompted. It contains the public CSV, the map background and the eight fictional cases.

**Local Jupyter** — From the repository root run these commands with Python 3.12. The notebook detects the local data ZIP automatically.

```bash
python -m pip install -r requirements.txt jupyterlab
python -m jupyter lab notebooks/CitySignal-Final.ipynb
```

### What does a cluster mean?

The notebook starts with 5,166 OpenStreetMap nodes with accessibility tags. Of 749 selected crossing points, 503 explicitly carry the tag `traffic_signals:sound=no`. Missing answers stay unknown. The analysis uses these 503 points separately from the fictional app reports.

DBSCAN uses a 250 m neighborhood and a minimum of three points, including the point itself. It grouped **462 points into 53 clusters** and left **41 points outside clusters**. At 150 m the same data yielded 81 clusters. At 400 m it yielded 28.

![DBSCAN cluster and noise counts at six neighborhood radii](docs/radius.png)

A group suggests a location for field checks. Several mapped points may describe one junction, and mapping coverage varies by area. The “no” tag records the absence of an audible signal. It does not establish equipment failure. These counts cannot establish citywide prevalence or repair priority.

## Key files

| File | Purpose |
| --- | --- |
| [app/app.js](app/app.js) | Report storage, DBSCAN, status updates and JSON exchange |
| [app/render.js](app/render.js) | Draws streets from the local map extract |
| [app/style.css](app/style.css) | Responsive map and reporting interface |
| [data/extract_nodes.py](data/extract_nodes.py) | Selects accessibility-tagged nodes from the Armenia extract |
| [app/extract.py](app/extract.py) | Rebuilds street geometry from the regional extract |
| [app/build.py](app/build.py) | Optional single-file build. Run from the app folder |

The two extraction scripts require the optional Python package `osmium` and a local Armenia PBF file as their first argument. The original snapshot is documented in [data/SOURCE.txt](data/SOURCE.txt). Extraction is unnecessary for the demo.

## Credits and scope

- Meri Hovsepyan · UFAR, 2026–2027
- Academic mentor · Varazdat Avetisyan
- ChatGPT and Codex assisted with prototype development, notebook preparation, testing and documentation.
- Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), via [Geofabrik](https://download.geofabrik.de/asia/armenia.html). Derived geographic data are available under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).
- [Leaflet license](app/Leaflet-LICENSE) · [Lucide license](app/Lucide-LICENSE)

Future work includes a shared database, independent field checks, accessible interface testing and coordination with municipal staff.
