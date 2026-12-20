# CitySignal Yerevan

**A community map for reporting accessibility barriers and planning field visits in Yerevan.**

[![Live Demo](https://img.shields.io/badge/Open_Live_Demo-17745D?style=for-the-badge)](https://mhovsepyan001-lang.github.io/CitySignal-ProjectS3/app/)
[![Google Colab](https://img.shields.io/badge/Open_in_Colab-B54B21?style=for-the-badge&logo=googlecolab&logoColor=white)](https://colab.research.google.com/github/mhovsepyan001-lang/CitySignal-ProjectS3/blob/main/notebooks/CitySignal-Final.ipynb)

A resident reports a missing curb ramp. Two others flag a damaged sidewalk and a blocked crossing nearby. Could a municipal team check all three on one visit? CitySignal plots the reports, groups nearby open cases and shows what changes as reviewers resolve them.

[Try the demo](#try-the-demo) · [Explore the analysis](#explore-the-analysis) · [View the notebook](notebooks/CitySignal-Final.ipynb) · [Find the source code](#repository-guide)

![CitySignal citizen view with a searchable Yerevan street map, eight fictional reports and pins colored by status](docs/map.png)

> **Local prototype**  
> The municipality view is a simulation. Reports and photos stay in the current browser unless you export them. CitySignal does not contact city services.

## Try the demo

On GitHub, select **Code → Download ZIP**. Extract the project and open `app/index.html` in Chrome. Keep the files together. The street map works offline, and the web app requires no Python installation.

### See how a group changes

1. Select **Municipality**. If you already have local reports, choose **View examples**. Of the eight fictional cases, six are open.
2. Find the dashed circle around the missing ramp, damaged sidewalk and blocked crossing. Select one of those cases.
3. Choose **Resolved**, enter a review note and save. The circle disappears because only two open reports remain nearby. Both still appear on the map.
4. Switch to **Citizen** and select the updated case to see its history. Reloading resets the fictional examples.

### Report a barrier

Select **Citizen → My reports**. Click the exact location on the map, or pan with the arrow keys and choose **Report a barrier → Use map center**. Check the pin, select a category, describe the problem and optionally add a photo.

**Submitted → Under review → In progress → Resolved**

The reviewer can record a note at each update. Use the category and status filters to narrow the list and map together.

## Explore the analysis

**Where do mapped crossings without audible signals cluster, and how does the choice of distance affect the answer?**

The [Python notebook](notebooks/CitySignal-Final.ipynb) uses two separate datasets. The public map data supports the geographical analysis. The fictional cases demonstrate how the same method works in CitySignal.

| Data source | What we examined | What we found |
| --- | --- | --- |
| OpenStreetMap, Yerevan area | 5,166 accessibility-tagged points, including 749 crossing points | 503 crossing points explicitly marked `traffic_signals:sound=no` |
| CitySignal demo | 8 fictional reports across several barrier types | 6 open cases, including 3 in one group |

We chose **DBSCAN** because we did not know how many groups to expect and wanted isolated observations to remain visible. The notebook uses haversine distance between coordinates. At the app’s default settings, a point needs at least two other points within 250 meters to form the core of a group.

**At 250 meters, DBSCAN grouped 462 of the 503 crossing points into 53 clusters. The other 41 points remained outside clusters.**

![With a minimum of three points, DBSCAN finds 81 clusters at 150 meters, 53 at 250 meters and 28 at 400 meters](docs/radius.png)

A wider radius connects more points and can merge groups across several streets. The 250-meter setting gives us a reference for comparison. Several points may represent one intersection, and map coverage varies by neighborhood. A cluster suggests where to investigate. It cannot establish how many devices are broken or which repairs are most urgent.

### Run the notebook

**Google Colab**

1. Open [Colab](https://colab.research.google.com/) and upload `notebooks/CitySignal-Final.ipynb` from the extracted project.
2. Select **Runtime → Run all**.
3. When prompted, choose [data/CitySignal-data.zip](data/CitySignal-data.zip). Keep this inner ZIP compressed. It contains the CSV, map background and fictional examples.

<details>
<summary><strong>Local Jupyter setup</strong></summary>

From the repository root, run the following commands with Python 3.12. The notebook finds the data ZIP automatically.

```bash
python -m pip install -r requirements.txt jupyterlab
python -m jupyter lab notebooks/CitySignal-Final.ipynb
```

</details>

## Repository guide

| Folder | Start here |
| --- | --- |
| [app/](app/) | [Interface](app/index.html) · [Reporting and DBSCAN](app/app.js) · [Offline map renderer](app/render.js) |
| [data/](data/) | [Notebook inputs](data/CitySignal-data.zip) · [Extraction script](data/extract_nodes.py) · [Source details](data/SOURCE.txt) |
| [docs/](docs/) | [App screenshot](docs/map.png) · [Radius comparison](docs/radius.png) |
| [notebooks/](notebooks/) | [Data exploration, clustering and interpretation](notebooks/CitySignal-Final.ipynb) |

The app uses HTML, CSS, JavaScript, Leaflet and IndexedDB. The notebook uses pandas, NumPy, Matplotlib, Seaborn, Folium and scikit-learn.

## Privacy and next steps

The folder button exports local reports to JSON. Imports add new report IDs and skip existing ones. Updates do not sync between devices. Exported files can include photos, notes and precise coordinates. Keep them out of GitHub and share them only with permission.

The next step is to check a sample of grouped and isolated crossings in person. A citizen pilot would also need accessibility testing with users, a shared database, reviewer permissions and a process for confirming duplicate or outdated reports.

## Project and credits

**French University in Armenia (UFAR) · Project S3 · 2026–2027**  
Topic 13 — Accessible Crowdsourced Accessibility Infrastructure Map  
Students — Meri Hovsepyan and Astghik Karapetyan

Academic mentor — Varazdat Avetisyan

Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), distributed by [Geofabrik](https://download.geofabrik.de/asia/armenia.html). The snapshot covers the Yerevan area on 18 December 2026. Derived geographic data are available under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/).

