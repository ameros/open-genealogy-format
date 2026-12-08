---
title: Places and map coordinates
description: Record geographic locations in your genealogy project, find coordinates with Google Maps, and explore them in the OGF Viewer.
slug: places-and-coordinates
---

# Places and map coordinates

A place name tells you where something happened. Geographic coordinates can tell you exactly which point on the map you mean.

This can be particularly useful in genealogy. Historical place names may have changed, villages may have merged into larger towns, and a document may refer to a church, cemetery, farm, house or other specific location rather than simply a town.

Coordinates give you another way to describe a location. They can help you return to it later, compare locations, and explore where the events in your family history took place.

## What are map coordinates?

Most map applications use two numbers to identify a point on the Earth's surface:

- **Latitude** tells you how far north or south the point is.
- **Longitude** tells you how far east or west the point is.

Together, they identify a geographic position.

A common way to write coordinates is decimal degrees:

```text
50.06143, 19.93658
```

The first number is latitude and the second is longitude.

Positive latitude means north of the Equator; negative latitude means south. Positive longitude means east of the Greenwich meridian; negative longitude means west.

For most genealogy projects, decimal degrees are the simplest format to use. They are easy to copy from a map and easy to store in a YAML file.

## How to get coordinates from Google Maps

You can find coordinates for a named place or for a specific point that does not have an address.

### On a computer

1. Open [Google Maps](https://maps.google.com/).
2. Search for the place you want to locate.
3. Zoom in until you can identify the exact point.
4. Right-click that point on the map.
5. The coordinates appear at the top of the menu. Click them to copy.

If you need the location of a particular building, entrance, grave or church rather than the general place marker, select that exact point on the map.

### On a phone or tablet

1. Open the Google Maps app.
2. Find the area you want to locate.
3. Touch and hold an unlabelled point on the map until a pin appears.
4. Open the location details and look for the coordinate pair. Its position can vary with the device and app version.

A tap on a named business or landmark may open its existing place information instead. To select a precise point, try pressing an unlabelled area nearby.

Google's official instructions also explain how to enter coordinates into Maps and use different coordinate formats: [Search by latitude and longitude in Google Maps](https://support.google.com/maps/answer/18539).

## Check the coordinates before saving them

A coordinate pair is only useful if the two numbers are in the right order and refer to the intended point.

Keep these simple rules in mind:

- Put latitude first and longitude second when using a combined coordinate pair.
- Use a decimal point, not a decimal comma, in decimal-degree values.
- Latitude must be between -90 and 90.
- Longitude must be between -180 and 180.
- Keep the minus sign if a coordinate is west or south.

For example:

```text
50.06143
19.93658
```

These are two separate values: latitude and longitude.

Also remember that a coordinate copied from Google Maps identifies the point selected on Google's map. It does not prove that a historical event happened at that exact point.

## Add coordinates to an OGF record

In OGF, coordinates can be stored as ordinary fields in the record describing the person, family, source or other relevant subject.

For example, you can add coordinates to a person's birth location:

```yaml
---
id: individual-1
type: Individual
name: Alex Smith
birth_place: Kraków, Poland
birth_latitude: 50.06143
birth_longitude: 19.93658
```

The place name remains useful for reading and searching. The two coordinate fields provide a map position.

You can also use separate coordinate pairs for different places in the same record:

```yaml
birth_place: Kraków, Poland
birth_latitude: 50.06143
birth_longitude: 19.93658

death_place: London, United Kingdom
death_latitude: 51.50722
death_longitude: -0.12759
```

The important part is that each latitude field has a corresponding longitude field with the same prefix. For example, `birth_latitude` belongs with `birth_longitude`, while `death_latitude` belongs with `death_longitude`.

The OGF Viewer recognises coordinate field names ending in `latitude` or `lati`, and matching longitude fields ending in `longitude`, `longi` or `long`. The shared part of the field names identifies the pair.

You can add these fields to your project's dictionary and give them labels and descriptions that make sense for your project.

## Open a location in the OGF Viewer

When the [OGF Viewer](../../index.html) finds a valid latitude and longitude pair in a record, it creates a Google Maps link for that location.

The link appears alongside the coordinate information. Select it to open the corresponding point in Google Maps.

This means you can keep your research information in your OGF files and still jump directly to the map whenever you want to inspect a location.

The Viewer accepts decimal-degree coordinates as well as common degrees/minutes/seconds forms, including GEDCOM-style coordinate values. The original values remain stored in your record; the Viewer interprets them to create the map link.
