#!/usr/bin/env python3
"""Validate OGF sample YAML files as reusable regression fixtures.

Requires PyYAML: python3 -m pip install pyyaml
"""
from pathlib import Path

try:
    import yaml
except ModuleNotFoundError as exc:
    if exc.name == "yaml":
        raise SystemExit(
            "OGF fixture tests need PyYAML. Install the test dependency with:\n"
            "  python3 -m pip install -r requirements-test.txt\n"
            "Then rerun: scripts/test-all.sh"
        ) from None
    raise

ROOT = Path(__file__).resolve().parents[1]
SAMPLES = ROOT / "samples"


def load_stream(path):
    with path.open(encoding="utf-8") as stream:
        docs = list(yaml.safe_load_all(stream))
    assert docs and all(isinstance(doc, dict) for doc in docs), f"{path.name}: empty or non-record YAML document"
    for index, doc in enumerate(docs, 1):
        assert doc.get("id") and doc.get("type"), f"{path.name}: document {index} needs id and type"
    ids = [doc["id"] for doc in docs]
    assert len(ids) == len(set(ids)), f"{path.name}: duplicate document IDs"
    return docs


fixture_docs = {}
for sample_path in sorted(SAMPLES.glob("*.ogf.yaml")):
    docs = load_stream(sample_path)
    fixture_docs[sample_path.name] = docs
    assert docs[0]["id"] == "@meta@" and docs[0]["type"] == "Meta", f"{sample_path.name}: first document must be @meta@"
    if len(docs) > 1:
        assert any(doc.get("id") == "@dictionary@" and doc.get("type") == "Dictionary" for doc in docs), f"{sample_path.name}: multi-document sample needs @dictionary@"


# The explanatory comment blocks are part of the human-facing sample contract.
for yaml_path in [*sorted(SAMPLES.glob("*.ogf.yaml")), *sorted((ROOT / "defaults").glob("*.yaml"))]:
    raw = yaml_path.read_text(encoding="utf-8")
    docs = list(yaml.safe_load_all(raw))
    for doc in docs:
        if doc.get("id") == "@meta@":
            assert "# OGF FILE METADATA (not family-history data)" in raw, f"{yaml_path.name}: missing @meta@ explanatory comment block"
        if doc.get("id") == "@dictionary@":
            assert "# FIELD DICTIONARY (not family-history data)" in raw, f"{yaml_path.name}: missing @dictionary@ explanatory comment block"

# Default dictionaries classify the smaller non-Individual record types.
# Unmarked fields retain the built-in Individual default; shared media fields
# are explicitly available to Individual, Family and Source records.
for dictionary_path in sorted((ROOT / "defaults").glob("dictionary*.yaml")):
    with dictionary_path.open(encoding="utf-8") as stream:
        dictionary = list(yaml.safe_load_all(stream))[0]
    assert dictionary.get("id") == "@dictionary@", f"{dictionary_path.name}: expected @dictionary@"
    for field in ("husband", "wife", "children", "marriage_date", "marriage_place", "divorce", "divorce_date"):
        definition = dictionary[field]
        assert isinstance(definition, dict) and definition.get("record_types") == ["Family"], f"{dictionary_path.name}: {field} must be Family-only"
    for field in ("source_title", "source_text"):
        definition = dictionary[field]
        assert isinstance(definition, dict) and definition.get("record_types") == ["Source"], f"{dictionary_path.name}: {field} must be Source-only"
    for field in ("repository_name", "repository_website"):
        definition = dictionary[field]
        assert isinstance(definition, dict) and definition.get("record_types") == ["Repository"], f"{dictionary_path.name}: {field} must be Repository-only"
    assert dictionary["individual"].get("record_types") == ["Submitter"], f"{dictionary_path.name}: Submitter link field must be Submitter-only"
    for field in ("image_file", "image_title"):
        assert dictionary[field].get("record_types") == ["Individual", "Family", "Source"], f"{dictionary_path.name}: {field} must retain shared media availability"
    assert dictionary["name"].get("record_types") == ["Individual", "Submitter"], f"{dictionary_path.name}: name remains available to both Individual and Submitter records"

# Load each sample independently. Samples are separate examples and do not
# need matching record IDs or identical content.
gedcom_docs = fixture_docs["sample-en-from-gedcom.ogf.yaml"]
english_docs = fixture_docs["sample-en.ogf.yaml"]

people = {doc["id"]: doc for doc in gedcom_docs if doc.get("type") == "Individual"}
families = [doc for doc in gedcom_docs if doc.get("type") == "Family"]
sources = [doc for doc in gedcom_docs if doc.get("type") == "Source"]
native_people = {doc["id"]: doc for doc in english_docs if doc.get("type") == "Individual"}
native_families = [doc for doc in english_docs if doc.get("type") == "Family"]
native_sources = [doc for doc in english_docs if doc.get("type") == "Source"]
assert len(people) == 17, "Kennedy family sample must contain 17 independently curated Individual records"
assert len(families) == 6, "Kennedy family sample must contain six Family records"
assert len(sources) == 7, "Kennedy family sample must contain seven source records"
assert len(native_people) == 17, "OGF-native Kennedy sample must contain the same 17 Individual records"
assert len(native_families) == 6, "OGF-native Kennedy sample must contain the same six Family records"
assert len(native_sources) == 7, "OGF-native Kennedy sample must contain the same seven Source records"
assert {doc["id"] for doc in native_people.values()} == set(people), "OGF-native and GEDCOM-style samples must contain the same Individual IDs"
assert {doc["id"] for doc in native_families} == {doc["id"] for doc in families}, "OGF-native and GEDCOM-style samples must contain the same Family IDs"
assert {doc["id"] for doc in native_sources} == {doc["id"] for doc in sources}, "OGF-native and GEDCOM-style samples must contain the same Source IDs"
assert people["@I1604@"]["name"] == "John F. Kennedy"
assert people["@I1604@"]["birt_date"] == "29 MAY 1917"
assert people["@I1604@"]["deat_date"] == "22 NOV 1963"
assert people["@I1604@"]["buri_plac"] == "Arlington National Cemetery, Arlington, Virginia, USA"
assert people["@I1604@"]["buri_plac_map_lati"] == 38.879167
assert people["@I1604@"]["buri_plac_map_long"] == -77.072222
assert people["@I1605@"]["birth_name"] == "Jacqueline Lee Bouvier"
assert len(people["@I1605@"]["even"]) == 3, "Jacqueline's three documented name-history entries must remain ordered"
assert people["@I1605@"]["even"][1]["date"] == "12 SEP 1953"
assert people["@I1605@"]["even"][2]["date"] == "20 OCT 1968"
assert families[0]["id"] == "@F799@"
assert people["@I1604@"]["obje_file"] == "https://upload.wikimedia.org/wikipedia/commons/3/39/John_F._Kennedy%2C_White_House_color_photo_portrait_%28cropped_3x4%29_A.jpg"
assert people["@I1604@"]["image_source"] == "@S7@"
assert families[0]["obje_file"] == "images/kennedy-family-hyannis-port-1962.jpg" and families[0].get("obje_titl"), "GEDCOM-style Family record must retain its family photograph"
assert gedcom_docs[0]["tree"]["family"]["show_image"] is False, "GEDCOM-style Family photo remains on its data card but is hidden on the tree node"
assert any(doc.get("name") == "Patrick Joseph Kennedy" for doc in people.values())
assert any(doc.get("name") == "John Francis Fitzgerald" for doc in people.values())


# Polish-language sample: localized dictionary labels and representative records
# must remain present (the file is not merely a metadata template).
polish_docs = fixture_docs["sample-pl.ogf.yaml"]
polish_by_id = {doc["id"]: doc for doc in polish_docs}
assert len(polish_docs) == 7, "Polish sample must contain metadata, dictionary, 3 individuals, 1 family and 1 source"
assert polish_by_id["@meta@"].get("language") == "pl"
polish_dictionary = polish_by_id["@dictionary@"]
assert polish_dictionary.get("imie") == "Imię"
assert polish_dictionary.get("urodzenie_data") == "Data urodzenia"
assert polish_dictionary.get("zrodlo_id") == "Źródło"
assert polish_by_id["@I1@"].get("imie") == "Jan"
assert polish_by_id["@I1@"].get("zrodlo_id") == "@S1@"
assert polish_by_id["@F1@"].get("dziecko_id") == "@I1@"
assert polish_by_id["@S1@"].get("tytul") == "Przykładowy akt urodzenia"

# Custom-key fixture: restore and protect the separate Morgan family example.
custom_docs = fixture_docs["sample-en-custom-keys.ogf.yaml"]
custom_by_id = {doc["id"]: doc for doc in custom_docs}
assert len(custom_docs) == 7, "Custom-key sample must contain metadata, dictionary, 3 individuals, 1 family and 1 source"
assert custom_by_id["@meta@"].get("version") == 3
assert custom_by_id["@meta@"].get("individual_display_field") == "full_name"
assert custom_by_id["@meta@"].get("family_display_field") == "{$wife_id.full_name} & {$husband_id.full_name}"
custom_tree = custom_by_id["@meta@"].get("tree", {})
assert custom_tree.get("family", {}).get("partners") == ["husband_id", "wife_id"]
assert custom_tree.get("family", {}).get("children") == ["child_id"]
custom_dictionary = custom_by_id["@dictionary@"]
for key in ("full_name", "given_name", "birth_date", "husband_id", "wife_id", "child_id", "source_id"):
    assert key in custom_dictionary, f"Custom-key sample dictionary must define {key}"
custom_people = {doc["id"]: doc for doc in custom_docs if doc.get("type") == "Individual"}
assert len(custom_people) == 3
assert custom_people["@I1@"].get("full_name") == "Alex Morgan"
assert custom_people["@I1@"].get("gender") == "nonbinary"
assert custom_people["@I1@"].get("source_id") == "@S1@"
assert custom_people["@I2@"].get("full_name") == "Jamie Morgan"
assert custom_people["@I3@"].get("full_name") == "Robin Morgan"
custom_family = custom_by_id["@F1@"]
assert custom_family.get("husband_id") == "@I3@" and custom_family.get("wife_id") == "@I2@"
assert custom_family.get("child_id") == "@I1@"
assert str(custom_family.get("marriage_date")) == "1978-06-24"
assert custom_by_id["@S1@"].get("title") == "Example birth registration"
assert custom_by_id["@S1@"].get("website") == "https://example.org/birth-registration"
assert custom_people["@I1@"].get("full_name") != people["@I1604@"].get("name"), "Custom-key sample must remain distinct from the Kennedy family dataset"

# Image captions are configured as a field name and read from ordinary record data.
english_meta = next(doc for doc in english_docs if doc.get("id") == "@meta@")
gedcom_meta = next(doc for doc in gedcom_docs if doc.get("id") == "@meta@")
assert english_meta.get("image_field") == "image_file"
assert english_meta.get("image_caption") == "image_title"
assert gedcom_meta.get("image_caption") == "obje_titl"
assert gedcom_meta.get("tree", {}).get("individual", {}).get("birth", {}).get("event_label") == "Birth"
assert gedcom_meta.get("tree", {}).get("family", {}).get("marriage", {}).get("event_label") == "Marriage"
english_dictionary = next(doc for doc in english_docs if doc.get("id") == "@dictionary@")
gedcom_dictionary = next(doc for doc in gedcom_docs if doc.get("id") == "@dictionary@")
for dictionary, image_field, caption_field, source_field, marriage_source_field in [
    (english_dictionary, "image_file", "image_title", "source", "marriage_source"),
    (gedcom_dictionary, "obje_file", "obje_titl", "sour", "marr_sour"),
]:
    assert dictionary[image_field].get("record_types") == ["Individual", "Family", "Source"]
    assert dictionary[caption_field].get("record_types") == ["Individual", "Family", "Source"]
    assert dictionary[source_field].get("record_types") == ["Individual", "Family"]
    assert dictionary[marriage_source_field].get("record_types") == ["Family"]
english_people = native_people
assert english_people["@I1604@"]["name"] == "John F. Kennedy"
assert english_people["@I1604@"]["birth_date"] == "29 MAY 1917"
assert english_people["@I1604@"]["death_date"] == "22 NOV 1963"
assert english_people["@I1604@"]["image_file"] == "https://upload.wikimedia.org/wikipedia/commons/3/39/John_F._Kennedy%2C_White_House_color_photo_portrait_%28cropped_3x4%29_A.jpg"
assert english_people["@I1604@"]["image_source"] == "@S7@"
assert native_families[0]["image_file"] == "images/kennedy-family-hyannis-port-1962.jpg" and native_families[0].get("image_title"), "OGF-native Family record must retain its family photograph"
assert english_docs[0]["tree"]["family"]["show_image"] is False, "OGF-native Family photo remains on its data card but is hidden on the tree node"
assert english_dictionary["image_source"].get("record_types") == ["Individual"]

# Repeated structured events fixture: occurrences must remain separate and ordered.
event_docs = fixture_docs["sample-en-repeated-events.ogf.yaml"]
example = next(doc for doc in event_docs if doc.get("id") == "@I-1@")
assert isinstance(example.get("even"), list) and len(example["even"]) == 2
assert example["even"][0]["type"] == "Name Change"
assert example["even"][1]["type"] == "Occupation Change"

# Source Network fixture: one source is cited by a family and two individuals;
# a second source is cited by a separate event within that same family.
source_network_docs = fixture_docs["sample-en-source-network.ogf.yaml"]
source_network_by_id = {doc["id"]: doc for doc in source_network_docs}
assert len(source_network_docs) == 9, "Source Network sample must contain metadata, dictionary, 3 individuals, 1 family, 2 sources and 1 Submitter"
assert source_network_by_id["@I1@"].get("birt_sour") == "@S1@"
assert source_network_by_id["@I2@"].get("birt_sour") == "@S1@"
source_network_family = source_network_by_id["@F1@"]
assert source_network_family.get("marr_sour") == "@S1@"
assert source_network_family.get("even", [])[0].get("sour") == "@S2@"
assert source_network_by_id["@S1@"].get("type") == "Source"
assert source_network_by_id["@S2@"].get("type") == "Source"
assert source_network_by_id["@U1@"].get("type") == "Submitter"
assert source_network_by_id["@U1@"].get("individual") == "@I2@"

# Marriage name-history fixture: one wife Individual is referenced by two families;
# the first has a contextual-name override and the second exercises fallback.
marriage_name_docs = fixture_docs["sample-en-marriage-name-history.ogf.yaml"]
marriage_name_by_id = {doc["id"]: doc for doc in marriage_name_docs}
marriage_meta = marriage_name_by_id["@meta@"]
assert marriage_meta.get("family_display_field") == "{wife_name || $wife.name} & {husb_name || $husb.name}"
assert marriage_meta.get("reference_display") == [{"field": "wife", "display": "{wife_name || $wife.name}"}, {"field": "husb", "display": "{husb_name || $husb.name}"}]
assert marriage_meta.get("tree", {}).get("family", {}).get("partners") == ["husb", "wife"]
assert marriage_name_by_id["@F1@"].get("wife") == marriage_name_by_id["@F2@"].get("wife") == "@I1@"
assert marriage_name_by_id["@F1@"].get("wife_name") == "Jacqueline Kennedy"
assert "wife_name" not in marriage_name_by_id["@F2@"], "Second marriage must fall back to the linked Individual name"
assert marriage_name_by_id["@I1@"].get("name") == "Jacqueline Kennedy Onassis"
# Complementary surname-adoption example: Jack White's Individual keeps his
# known name and birth name; the Family points to that same Individual.
assert marriage_name_by_id["@F3@"].get("husb") == "@I4@"
assert marriage_name_by_id["@F3@"].get("husb_name") == "Jack White"
assert marriage_name_by_id["@I4@"].get("name") == "Jack White"
assert marriage_name_by_id["@I4@"].get("birth_name") == "John Anthony Gillis"

print(f"OGF fixture checks passed ({len(fixture_docs)} sample files; {sum(map(len, fixture_docs.values()))} YAML documents).")

# Starter metadata exposes editable object-shaped additional date configuration.
default_meta_docs = list(yaml.safe_load_all((ROOT / "defaults/meta.yaml").read_text(encoding="utf-8")))
default_meta = next(doc for doc in default_meta_docs if doc.get("id") == "@meta@")
default_individual_tree = default_meta.get("tree", {}).get("individual", {})
assert default_individual_tree.get("additional_dates") == []
assert default_individual_tree.get("birth", {}).get("event_label") == "Birth"
assert default_individual_tree.get("parents_death_event_label") == "Death of parent"
assert default_meta.get("tree", {}).get("family", {}).get("marriage", {}).get("event_label") == "Marriage"

# Person Timeline fixture: configuration and related records remain ordinary OGF data.
timeline_docs = fixture_docs["sample-en-person-timeline.ogf.yaml"]
timeline_by_id = {doc["id"]: doc for doc in timeline_docs}
timeline_meta = timeline_by_id["@meta@"]
timeline_tree = timeline_meta.get("tree", {})
timeline_individual = timeline_tree.get("individual", {})
timeline_family = timeline_tree.get("family", {})
assert timeline_meta.get("version") == 3, "Person Timeline uses optional presentation metadata without changing the metadata contract"
assert timeline_individual.get("birth", {}).get("event_label") == "Birth"
assert timeline_individual.get("additional_dates") == [
    {"date": "bapt.date", "event_label": "Baptism"},
    {"date": "resi.date", "event_label": "Residence"},
    {"date": "even.date", "event_field": "even.type"},
]
assert timeline_family.get("partners") == ["husb", "wife"]
assert timeline_family.get("children") == ["chil"]
assert timeline_family.get("marriage", {}).get("event_label") == "Marriage"
assert timeline_by_id["@I-T1@"].get("resi")[0]["addr"] == "12 High Street"
assert len(timeline_by_id["@I-T1@"].get("resi")) == 2, "timeline fixture keeps repeated residence occurrences distinct"
assert timeline_by_id["@F-T1@"].get("chil") == ["@I-T3@"]
assert timeline_by_id["@F-T2@"].get("chil") == ["@I-T4@"]
