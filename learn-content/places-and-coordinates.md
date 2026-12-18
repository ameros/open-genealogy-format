---
title: Places and map coordinates
description: Record place names and add coordinates when you need to find an exact location.
slug: places-and-coordinates
---

# Places and map coordinates

A place name tells you where something happened. Coordinates can identify the exact point, which is useful for a grave, church, monument or family home.

## What coordinates mean

Coordinates use two numbers:

- **Latitude** tells you how far north or south a place is.
- **Longitude** tells you how far east or west it is.

For example, `38.879167, -77.072222` is a point at Arlington National Cemetery in Virginia. Latitude comes first, then longitude.

## Find and check a point

In Google Maps, search for the place and zoom in. For a specific grave or monument, select the exact point rather than the general cemetery or town label. Check the pin before saving the coordinates. They identify the point on the map; they do not prove that an event happened there.

Google explains this in [Search by latitude and longitude in Google Maps](https://support.google.com/maps/answer/18539).

## Add coordinates to a record

Keep the place name as well as its coordinates:

```yaml
buri_plac: Arlington National Cemetery
buri_plac_map_lati: 38.879167
buri_plac_map_long: -77.072222
```

The place name is easy to read. The matching latitude and longitude fields identify the map point. Use a matching prefix for each coordinate pair so the Viewer can tell which place they belong to.

The Viewer recognises common latitude and longitude field endings, including GEDCOM-style coordinate fields. It can open the selected location in Google Maps.

## See a real example

The Kennedy family sample includes John F. Kennedy's burial place and its coordinates. Its facts are independently assembled from the National Archives biography; the sample is not copied from the former Presidents dataset. [Open his burial location in the Viewer](../../index.html?sample=en-gedcom&individual=I1604&view=map), or [inspect the sample YAML](../../samples/sample-en-from-gedcom.ogf.yaml).
