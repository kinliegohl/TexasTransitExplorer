
/* TEXAS TRANSIT ACCESSIBILITY EXPLORER */

const mapElement = document.querySelector("#transitMap");
const statusMessage = document.querySelector("#map-status");
const WEB_MAP_ID = "f4724cc8dd69419f9d7b94d7b88bba27";

async function initializeMap() {
    try {
        statusMessage.textContent = "Loading your Transportation map...";

        // IMPORT MODULES
        const WebMap = await $arcgis.import("@arcgis/core/WebMap.js");
        const BasemapGallery = await $arcgis.import("@arcgis/core/widgets/BasemapGallery.js");
        const Bookmarks = await $arcgis.import("@arcgis/core/widgets/Bookmarks.js");
        const Bookmark = await $arcgis.import("@arcgis/core/webmap/Bookmark.js");

        const histogramFunction = await $arcgis.import(
            "@arcgis/core/smartMapping/statistics/histogram.js"
        );

        // LOAD WEB MAP
        const transportationMap = new WebMap({
            portalItem: { id: WEB_MAP_ID }
        });

        await transportationMap.load();

        mapElement.map = transportationMap;
        await mapElement.viewOnReady();

        const view = mapElement.view;

        await view.goTo({
            center: [-97.05, 32.90],
            zoom: 10.5
        });

        // LAYER VISIBILITY
        const layerExpand = document.createElement("arcgis-expand");

        layerExpand.slot = "top-right";
        layerExpand.label = "Layer Visibility";
        layerExpand.visualScale = "m";

        const layerList = document.createElement("arcgis-layer-list");

        layerExpand.appendChild(layerList);
        mapElement.appendChild(layerExpand);

        await layerExpand.componentOnReady();
        await layerList.componentOnReady();

        // PRINT
        const printExpand = document.createElement("arcgis-expand");

        printExpand.slot = "top-right";
        printExpand.label = "Print Map";
        printExpand.visualScale = "m";

        const printComponent = document.createElement("arcgis-print");

        printComponent.view = view;
        printComponent.label = "Print Map";

        printExpand.appendChild(printComponent);
        mapElement.appendChild(printExpand);

        await printExpand.componentOnReady();
        await printComponent.componentOnReady();

        // HISTOGRAM PANEL
        const histogramExpand = document.createElement("arcgis-expand");

        histogramExpand.slot = "top-right";
        histogramExpand.label = "Households Without Vehicles";
        histogramExpand.visualScale = "m";

        const histogramPanel = document.createElement("div");

        histogramPanel.style.width = "360px";
        histogramPanel.style.maxWidth = "80vw";
        histogramPanel.style.padding = "12px";
        histogramPanel.style.backgroundColor = "white";

        const histogramHeading = document.createElement("h3");

        histogramHeading.textContent =
            "Households Without Vehicles";

        histogramHeading.style.margin = "0 0 8px 0";
        histogramHeading.style.fontSize = "16px";

        const histogramDescription = document.createElement("p");

        histogramDescription.textContent =
            "Distribution of households without vehicles per census tract in Dallas, Denton, and Tarrant counties, Texas. Each bar represents the number of census tracts within a household-count range.";

        histogramDescription.style.fontSize = "12px";
        histogramDescription.style.lineHeight = "1.5";

        const histogramElement = document.createElement(
            "arcgis-histogram"
        );

        histogramElement.layout = "horizontal";
        histogramElement.style.display = "block";
        histogramElement.style.width = "100%";
        histogramElement.style.height = "220px";

        histogramElement.style.setProperty(
            "--arcgis-histogram-bar-color",
            "#8064A2"
        );

        const histogramStatus = document.createElement("p");

        histogramStatus.textContent = "Preparing census data...";
        histogramStatus.style.fontSize = "12px";

        histogramPanel.appendChild(histogramHeading);
        histogramPanel.appendChild(histogramDescription);
        histogramPanel.appendChild(histogramElement);
        histogramPanel.appendChild(histogramStatus);

        histogramExpand.appendChild(histogramPanel);
        mapElement.appendChild(histogramExpand);

        await histogramExpand.componentOnReady();

        // BASEMAP GALLERY
        const galleryContainer = document.createElement("div");

        galleryContainer.style.maxHeight = "250px";
        galleryContainer.style.overflowY = "auto";
        galleryContainer.style.width = "220px";

        const basemapGallery = new BasemapGallery({
            view: view,
            container: galleryContainer
        });

        view.ui.add(basemapGallery, {
            position: "bottom-right"
        });

        // BOOKMARKS
        const dallasBookmark = new Bookmark({
            name: "Dallas",
            viewpoint: {
                targetGeometry: {
                    type: "point",
                    longitude: -96.8,
                    latitude: 32.78
                },
                scale: 50000
            }
        });

        const fortWorthBookmark = new Bookmark({
            name: "Fort Worth",
            viewpoint: {
                targetGeometry: {
                    type: "point",
                    longitude: -97.33,
                    latitude: 32.75
                },
                scale: 50000
            }
        });

        const dentonBookmark = new Bookmark({
            name: "Denton",
            viewpoint: {
                targetGeometry: {
                    type: "point",
                    longitude: -97.13,
                    latitude: 33.21
                },
                scale: 50000
            }
        });

        const dfwBookmark = new Bookmark({
            name: "DFW Overview",
            viewpoint: {
                targetGeometry: {
                    type: "point",
                    longitude: -97.05,
                    latitude: 33.00
                },
                scale: 250000
            }
        });

        const bookmarks = new Bookmarks({
            view: view,
            bookmarks: [
                dallasBookmark,
                fortWorthBookmark,
                dentonBookmark,
                dfwBookmark
            ],
            visibleElements: {
                addBookmarkButton: false,
                editBookmarkButton: false
            }
        });

        view.ui.add(bookmarks, {
            position: "bottom-left"
        });

        // DISTANCE MEASUREMENT
        const measurementExpand = document.createElement("arcgis-expand");

        measurementExpand.slot = "top-left";
        measurementExpand.label = "Measure Distance";
        measurementExpand.visualScale = "m";

        const distanceMeasurement = document.createElement(
            "arcgis-distance-measurement-2d"
        );

        distanceMeasurement.unit = "miles";
        distanceMeasurement.label = "Measure Distance";

        measurementExpand.appendChild(distanceMeasurement);
        mapElement.appendChild(measurementExpand);

        await measurementExpand.componentOnReady();
        await distanceMeasurement.componentOnReady();

        // LOAD ALL MAP LAYERS
        await transportationMap.loadAll();

        // FIND NESTED CENSUS TRACT LAYER
        const censusGroup = transportationMap.layers.find(
            layer => layer.title === "ACS Vehicle Availability (Latest)"
        );

        if (!censusGroup) {
            throw new Error("ACS Vehicle Availability group was not found.");
        }

        const tractLayer = censusGroup.layers.find(
            layer => layer.title === "Tract"
        );

        if (!tractLayer) {
            throw new Error("The Tract sublayer was not found.");
        }

        await tractLayer.load();

        // CONFIRMED CENSUS FIELDS
        const vehicleField = "B08201_002E";
        const countyField = "County";
        const stateField = "State";

        if (
            !tractLayer.fields.some(field => field.name === vehicleField) ||
            !tractLayer.fields.some(field => field.name === countyField) ||
            !tractLayer.fields.some(field => field.name === stateField)
        ) {
            throw new Error("One or more required census fields were not found.");
        }

        // FILTER TO DALLAS, DENTON, AND TARRANT COUNTIES
        const dfwFilter =
            "State = 'Texas' AND County IN (" +
            "'Dallas County', " +
            "'Denton County', " +
            "'Tarrant County')";

        histogramStatus.textContent =
            "Calculating distribution for 1,287 DFW census tracts...";

        // VERIFY NUMBER OF CENSUS TRACTS
        const countQuery = tractLayer.createQuery();

        countQuery.where = dfwFilter;

        const tractCount = await tractLayer.queryFeatureCount(countQuery);

        console.log("DFW CENSUS TRACT COUNT:", tractCount);

        // CALCULATE HISTOGRAM
        const histogramResult = await histogramFunction({
            layer: tractLayer,
            field: vehicleField,
            sqlWhere: dfwFilter,
            numBins: 10
        });

        if (!histogramResult.bins || histogramResult.bins.length === 0) {
            throw new Error("The histogram returned no data.");
        }

        // DISPLAY HISTOGRAM
        histogramElement.min = histogramResult.minValue;
        histogramElement.max = histogramResult.maxValue;
        histogramElement.bins = histogramResult.bins;

        histogramStatus.textContent =
            "Data: " + tractCount.toLocaleString() +
            " census tracts across Dallas, Denton, and Tarrant counties.";

        console.log("Census group:", censusGroup.title);
        console.log("Census tract layer:", tractLayer.title);
        console.log("Histogram field:", vehicleField);
        console.log("DFW filter:", dfwFilter);
        console.log("Histogram results:", histogramResult);

        // FINISH LOADING
        statusMessage.textContent =
            "Transportation map loaded successfully! " +
            transportationMap.layers.length +
            " map layers are available.";

        console.log("Transportation web map loaded.");
        console.log("Layer Visibility loaded.");
        console.log("Print loaded.");
        console.log("Histogram loaded.");
        console.log("Basemap Gallery loaded.");
        console.log("Bookmarks loaded.");
        console.log("Distance Measurement loaded.");
        console.log("Texas Transit Explorer is ready.");

    } catch (error) {
        statusMessage.textContent =
            "The Transportation map could not load. Check the browser console.";

        console.error("ArcGIS loading error:", error);
    }
}

initializeMap();
