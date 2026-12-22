---
title: People and families
description: Give each person one record and connect relatives through family records.
slug: people-and-families
---

# People and families

Give each person one record. Give that record a unique ID, then use the ID to connect the person to families and other records.

## A record for each person

```yaml
---
id: "@I1@"
type: Individual
name: Alex Smith
birth_date: "25 NOV 1976"
```

The ID identifies the record. It should stay the same even if you later correct the name or learn that the person used another name.

## Connect people in a Family record

A Family record links people by their IDs. The field names below are examples; you can choose names that suit your project.

```yaml
---
id: "@I2@"
type: Individual
name: Jamie Taylor

---
id: "@I3@"
type: Individual
name: Casey Smith

---
id: "@F1@"
type: Family
partners:
  - "@I1@"
  - "@I2@"
children:
  - "@I3@"
```

The values between `@` signs are references to other records. They connect the family to the people without copying their names or details.

A person can belong to more than one Family record, for example after a remarriage. Keep one Individual record for that person and create a separate Family record for each family relationship you need to describe.

## Keep sources separate too

A Source record describes a document, book, register or website. Link to it from the people, families or events it supports. See [Dates and sources](../dates-and-sources/).

## Explore an example

Open the [Polish sample as a Family Tree in the Viewer](../../index.html?sample=pl&family=F1&view=tree), or [inspect the sample YAML](../../samples/sample-pl.ogf.yaml). It uses Polish field names but the same Individual, Family and Source record types.
