---
title: How OGF works
description: A simple introduction to OGF's data-first approach, its WYWIWYG idea and its inspiration from Naked Objects.
slug: how-ogf-works
---

# How OGF works

## A toolbox, not a single genealogy application

OGF is not intended to be one all-in-one genealogy application. It provides an
open format and a set of conventions that form a **toolbox for genealogy
enthusiasts**. The aim is to let you work with your own data using the tools
that suit you — whether that is the OGF Viewer, another application, a script
or an AI assistant.

The Viewer is one practical tool in that toolbox. It helps you inspect, edit
and visualize OGF data, but the data itself remains in your files and can be
used by other tools that understand the format.

## Your information comes first

In OGF, the information you enter is the heart of your project. A person, a family or a source is a record with its own fields and values. The viewer does not keep a separate copy of your family history just for display.

You can work with the same information in different ways. A person can appear on a record card, in a family tree and on a timeline. These are different views of the same data, not separate versions of it.

## What you write is what you get

You may sometimes see the phrase **WYWIWYG** — “What You Write Is What You Get”. It describes a simple idea: the information you write into your OGF project is the information the application works with. You can read and edit the YAML directly, or use the viewer. Either way, you are working with the same records.

This is related to, but different from, **WYSIWYG** (“What You See Is What You Get”), which usually describes an editor where the page looks much like the finished result. OGF is more focused on the information than on designing a page.

## Records, not fixed forms

OGF takes inspiration from an idea called **Naked Objects**: let people work with the actual things their information describes, rather than hiding everything behind fixed forms.

In OGF, those things are records with distinct roles. The main record types used by the Viewer are:

- **Individual** — a person in the family history.
- **Family** — a family or partnership record that connects people through relationships such as partners and children.
- **Source** — a record describing evidence used to support genealogical information.
- **Repository** — an institution or other place that holds a source, such as an archive or library.
- **Submitter** — a contributor/contact record describing someone who supplied or contributed information to the genealogy project. A Submitter is not automatically an Individual; when the same person is also represented by an Individual record, the Submitter can refer to that record.

These record types are not fixed forms. Their fields can vary between projects, and references connect records without merging their separate identities. You can inspect and edit their information, and see how they connect.

This is an inspiration, not a requirement to learn a technical method. The practical point is simple: your records and their information stay at the centre, while the viewer gives you useful ways to work with them.

## One set of information, many views

- **Cards** help you read and edit a record.
- **Family trees** help you explore relationships.
- **Person Timelines** help you follow dated events in a person's life.
- **YAML** lets you inspect, edit and move the information directly.

Changing a record changes the information used by its other views too. You do not need to maintain a separate copy for each view.
