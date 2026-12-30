#!/usr/bin/env python3
"""Validate link annotations in Chromium-generated OGF report PDFs."""
from pathlib import Path
import ipaddress
import sys
from urllib.parse import urlsplit, parse_qsl, unquote

from pypdf import PdfReader


def validate_external_uri(uri: str, pdf_name: str, page_number: int) -> None:
    """Reject local development URLs and non-web URI schemes in exported PDFs."""
    try:
        parsed = urlsplit(str(uri))
        host = (parsed.hostname or "").rstrip(".").lower()
        _ = parsed.port
    except ValueError as error:
        raise AssertionError(
            f"{pdf_name}: malformed external URI {uri!r} on page {page_number}: {error}"
        ) from error

    if parsed.scheme.lower() not in ("http", "https") or not host:
        raise AssertionError(
            f"{pdf_name}: non-web or hostless URI {uri!r} on page {page_number}"
        )

    local_names = ("localhost", "local", "internal", "test", "invalid")
    if host == "localhost" or any(host.endswith("." + suffix) for suffix in local_names):
        raise AssertionError(
            f"{pdf_name}: local development host {host!r} in URI {uri!r} on page {page_number}"
        )

    try:
        address = ipaddress.ip_address(host)
    except ValueError:
        address = None
    if address is not None and (
        address.is_private or address.is_loopback or address.is_link_local or
        address.is_unspecified or address.is_reserved
    ):
        raise AssertionError(
            f"{pdf_name}: non-public IP address {host!r} in URI {uri!r} on page {page_number}"
        )

    dev_query_keys = {key.lower() for key, _ in parse_qsl(parsed.query, keep_blank_values=True)}
    if dev_query_keys.intersection({"_ijt", "_ij_reload"}) or "reload_on_save" in parsed.query.lower():
        raise AssertionError(
            f"{pdf_name}: IDE/live-reload URL found in PDF on page {page_number}: {uri!r}"
        )

    # The deployed OGF Viewer is an application origin, not a valid destination
    # for report-internal person/family links. The project homepage remains valid.
    is_ogf_viewer = (
        host == "ameros.github.io" and
        parsed.path.startswith("/open-genealogy-format/") and
        (
            parsed.path.rstrip("/").endswith("/index.html") or
            bool(parsed.query) or bool(parsed.fragment)
        )
    )
    if is_ogf_viewer:
        raise AssertionError(
            f"{pdf_name}: OGF Viewer deep link found in PDF on page {page_number}: {uri!r}"
        )


def validate_pdf(path: Path) -> tuple[int, int]:
    reader = PdfReader(str(path), strict=False)
    if not reader.pages:
        raise AssertionError(f"{path.name}: PDF has no pages")

    internal = 0
    external = 0
    # Chromium writes named destinations with a leading slash (for example,
    # /person-I1604), while link annotations may expose the same name without
    # it. Normalize both sides before resolving instead of treating valid PDF
    # destinations as missing.
    named = {
        str(name).lstrip("/"): target
        for name, target in reader.named_destinations.items()
    }

    for page_number, page in enumerate(reader.pages, start=1):
        for annotation_ref in page.get("/Annots", []):
            annotation = annotation_ref.get_object()
            if annotation.get("/Subtype") != "/Link":
                continue

            destination = annotation.get("/Dest")
            action = annotation.get("/A")
            if destination is None and action:
                action = action.get_object()
                action_type = action.get("/S")
                if action_type == "/URI":
                    uri = action.get("/URI")
                    if not uri:
                        raise AssertionError(
                            f"{path.name}: empty URI link on page {page_number}"
                        )
                    # Chromium emits a URI annotation and a named PDF destination
                    # over the same rectangle for fragment links. With the report's
                    # about:blank base, accept that URI only when the matching local
                    # destination annotation is present on the same clickable area.
                    if str(uri).startswith("about:blank#"):
                        fragment = unquote(str(uri).split("#", 1)[1]).lstrip("/")
                        rect = annotation.get("/Rect")
                        paired = any(
                            other_ref.get_object().get("/Subtype") == "/Link" and
                            other_ref.get_object().get("/Rect") == rect and
                            str(other_ref.get_object().get("/Dest", "")).lstrip("/") == fragment
                            for other_ref in page.get("/Annots", [])
                        )
                        if paired:
                            continue
                    validate_external_uri(str(uri), path.name, page_number)
                    external += 1
                    continue
                if action_type == "/GoTo":
                    destination = action.get("/D")
                elif action_type in ("/GoToR", "/Launch"):
                    # Remote-document links are not generated by these reports;
                    # treat them as external actions, not local page destinations.
                    external += 1
                    continue
                else:
                    raise AssertionError(
                        f"{path.name}: unsupported link action {action_type!r} "
                        f"on page {page_number}"
                    )

            if destination is None:
                raise AssertionError(
                    f"{path.name}: link annotation has no destination on page {page_number}"
                )

            if isinstance(destination, (str, bytes)):
                key = destination.decode() if isinstance(destination, bytes) else destination
                key = key.lstrip("/")
                target = named.get(key)
                if target is None:
                    raise AssertionError(
                        f"{path.name}: unresolved named destination {key!r} "
                        f"on page {page_number}"
                    )
                try:
                    reader.get_destination_page_number(target)
                except Exception as error:
                    raise AssertionError(
                        f"{path.name}: named destination {key!r} does not resolve "
                        f"to a page: {error}"
                    ) from error
            else:
                try:
                    target_page = reader.get_page_number(destination[0])
                except Exception as error:
                    raise AssertionError(
                        f"{path.name}: internal link on page {page_number} "
                        f"points to a missing page: {error}"
                    ) from error
                if target_page < 0 or target_page >= len(reader.pages):
                    raise AssertionError(
                        f"{path.name}: internal link on page {page_number} "
                        f"points outside the document"
                    )
            internal += 1

    if internal == 0:
        raise AssertionError(f"{path.name}: no internal PDF links were found")
    return internal, external


def main() -> int:
    if len(sys.argv) < 2:
        print("Usage: test-pdf-links.py REPORT.pdf [REPORT.pdf ...]", file=sys.stderr)
        return 2

    for argument in sys.argv[1:]:
        path = Path(argument)
        if not path.is_file():
            raise AssertionError(f"PDF not found: {path}")
        internal, external = validate_pdf(path)
        print(
            f"PDF link check passed: {path.name} "
            f"({internal} internal destinations, {external} external links)"
        )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
