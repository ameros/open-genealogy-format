---
title: Places and map coordinates
description: Use precise coordinates to record graves, monuments and other places you may want to find again or visit.
slug: places-and-coordinates
---

# Places and map coordinates

A place name tells you where something happened. Coordinates can take you to the exact point you mean.

For genealogy, this is especially useful when the location is somewhere you may want to find again or visit. A town or city can cover a large area. A particular grave, cemetery plot, monument, church entrance or family home is much more specific. Coordinates can help you identify that precise place rather than just the town around it.

They are also useful when a historical place name has changed, or when a location is not clearly labelled on a modern map.

## What are map coordinates?

Most map applications use two numbers to identify a point on the Earth's surface:

- **Latitude** tells you how far north or south the point is.
- **Longitude** tells you how far east or west the point is.

Together, they identify a geographic position. A common format is decimal degrees, with latitude first and longitude second:

```text
38.879167, -77.072222
```

Positive latitude means north of the Equator; negative latitude means south. Positive longitude means east of the Greenwich meridian; negative longitude means west.

## How to get coordinates from Google Maps

You can find coordinates for a named place or select a precise point yourself. The second approach is often more useful for a grave or monument: zoom in until you can identify the exact location, then select that point rather than relying on a broad cemetery or town label.

### On a computer

1. Open [Google Maps](https://maps.google.com/).
2. Search for the cemetery, monument or other place to visit.
3. Zoom in until you can identify the exact point.
4. Right-click that point on the map.
5. The coordinates appear at the top of the menu. Click them to copy.

### On a phone or tablet

1. Open the Google Maps app.
2. Find the area you want to locate.
3. Touch and hold an unlabelled point on the map until a pin appears.
4. Open the location details and look for the coordinate pair. Its position can vary with the device and app version.

A tap on a named landmark may open its general place information. To mark a particular grave or monument, zoom in and press the point you actually want to reach.

Google's official instructions explain how to enter coordinates into Maps and use different coordinate formats: [Search by latitude and longitude in Google Maps](https://support.google.com/maps/answer/18539).

## Check the coordinates before saving them

A coordinate pair is only useful if the two numbers are in the right order and refer to the intended point.

- Put latitude first and longitude second when using a combined coordinate pair.
- Use a decimal point, not a decimal comma, in decimal-degree values.
- Latitude must be between -90 and 90.
- Longitude must be between -180 and 180.
- Keep the minus sign if a coordinate is west or south.

For example, the pair below identifies a point in Arlington, Virginia, rather than the centre of Washington, D.C.:

```text
38.879167
-77.072222
```

Always check the pin on the map. A coordinate copied from Google Maps identifies the point selected on Google's map; it does not prove that a historical event happened there.

## Add coordinates to an OGF record

Coordinates can be stored as ordinary fields in the record they describe. For example, a person's burial place can have its own latitude and longitude:

```yaml
buri_plac: Arlington National Cemetery
buri_plac_map_lati: 38.879167
buri_plac_map_long: -77.072222
```

The place name remains useful when reading the record. The coordinate fields identify the map point. The shared `buri_plac_map_` part pairs the latitude with its corresponding longitude.

You can use the same pattern for other locations, such as a birth place, residence, church or monument. Give each pair a matching prefix so that the Viewer can recognise which latitude and longitude belong together.

The OGF Viewer recognises coordinate field names ending in `latitude` or `lati`, and matching longitude fields ending in `longitude`, `longi` or `long`. It accepts decimal-degree coordinates as well as common degrees/minutes/seconds forms, including GEDCOM-style coordinate values. The original values remain stored in your record.

## Try it: John F. Kennedy's burial place

The GEDCOM-derived sample includes John F. Kennedy's record and coordinates for his burial place at Arlington National Cemetery. Open the sample directly in the Viewer to select Kennedy's record and open the marked location in Google Maps.

[Open John F. Kennedy's burial place in the OGF Viewer](../../index.html?sample=en-gedcom&individual=I1604&view=map), or [inspect the GEDCOM-derived sample YAML](../../samples/sample-en-from-gedcom.ogf.yaml).

This is the kind of location where precise coordinates are useful: not simply finding the city, but finding the particular place you may want to visit.
