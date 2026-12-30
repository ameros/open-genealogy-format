(() => {
  "use strict";
  const app = window.OGFApp;
  const button = document.getElementById("export-proband-report-pdf-action");
  const t = value => window.OGF_I18N?.translate?.(value) || value;
  const plainId = value => String(value ?? "").trim().replace(/^@|@$/g, "");
  const personAnchor = value => "person-" + encodeURIComponent(plainId(value));
  const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, character => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  })[character]);
  if (!app || !button) return;

  async function embedImages(dataSets) {
    const allRecords = [];
    for (const data of dataSets) {
      const familyConfig = data.meta?.tree?.family || {};
      const familyFields = [
        ...(Array.isArray(familyConfig.partners) ? familyConfig.partners : []),
        ...(Array.isArray(familyConfig.children) ? familyConfig.children : [])
      ];
      const familyPeople = (data.families || []).flatMap(family =>
        familyFields.flatMap(field => {
          const value = family.map?.[field];
          const refs = value === undefined ? [] : [...String(Array.isArray(value) ? value.join(" ") : value).matchAll(/@([^@\s]+)@/g)].map(m => m[1]);
          return refs.map(id => data.byId.get(id)).filter(Boolean);
        }));
      allRecords.push(...[...(data.byId?.values?.() || [])].filter(doc =>
        doc?.type === (data.meta?.tree?.individual_type || "Individual")));
      allRecords.push(...data.generations.flatMap(g => g.people.map(p => p.doc)), ...data.families,
        ...familyPeople, ...(data.relatedSpouses || []), ...(data.submitters || []), ...(data.sources || []));
    }
    const unique = [...new Map(allRecords.filter(Boolean).map(doc => [plainId(doc.id), doc])).values()];
    const imageSources = new Map();
    await Promise.all(unique.map(async doc => {
      let url = null;
      try { url = app.getImageUrl?.(doc) || null; } catch (_) {}
      if (!url) return;
      try {
        let blob = await app.getCachedImageBlob?.(url);
        if (!blob?.size || !blob.type?.startsWith("image/")) {
          const displayUrl = app.getImageDisplayUrl?.(url) || url;
          for (const candidate of [...new Set([url, displayUrl].filter(Boolean))]) {
            try {
              const response = await fetch(candidate, candidate.startsWith("blob:") ? undefined : { credentials:"same-origin" });
              if (response.ok) {
                const candidateBlob = await response.blob();
                if (candidateBlob.size && candidateBlob.type?.startsWith("image/")) { blob = candidateBlob; break; }
              }
            } catch (_) {}
          }
        }
        if (!blob?.size) return;
        const bytes = new Uint8Array(await blob.arrayBuffer());
        const mime = blob.type?.startsWith("image/") ? blob.type
          : bytes[0]===255 && bytes[1]===216 ? "image/jpeg"
          : bytes[0]===137 && bytes[1]===80 && bytes[2]===78 && bytes[3]===71 ? "image/png"
          : bytes[0]===71 && bytes[1]===73 && bytes[2]===70 ? "image/gif"
          : bytes[0]===82 && bytes[1]===73 && bytes[2]===70 && bytes[3]===70 ? "image/webp" : "";
        if (!mime) return;
        let binary = "";
        for (let offset=0; offset<bytes.length; offset+=0x8000) binary += String.fromCharCode(...bytes.subarray(offset,offset+0x8000));
        imageSources.set(plainId(doc.id), "data:"+mime+";base64,"+btoa(binary));
      } catch (error) { console.debug("Could not embed combined report image:", error); }
    }));
    for (const data of dataSets) data.imageSources = imageSources;
  }

  function buildCombinedHtml(proband, ancestry, descendants) {
    const ids = data => new Set([
      ...data.generations.flatMap(g => g.people.map(person => plainId(person.doc.id))),
      ...(data.relatedSpouses || []).map(person => plainId(person.id))
    ]);
    const ancestorPeople = ids(ancestry), descendantPeople = ids(descendants);
    ancestry.additionalReportPersonIds = [...descendantPeople];
    descendants.additionalReportPersonIds = [...ancestorPeople];
    const ancestorFamilies = new Set((ancestry.families || []).map(doc => plainId(doc.id)));
    const descendantFamilies = new Set((descendants.families || []).map(doc => plainId(doc.id)));
    ancestry.additionalFamilyIds = [...descendantFamilies];
    descendants.additionalFamilyIds = [...ancestorFamilies];
    const sharedRecordIds = new Set([
      ...ancestorPeople, ...descendantPeople, ...ancestorFamilies, ...descendantFamilies,
      ...(ancestry.submitters || []).map(doc => plainId(doc.id)),
      ...(ancestry.sources || []).map(doc => plainId(doc.id)),
      ...(descendants.submitters || []).map(doc => plainId(doc.id)),
      ...(descendants.sources || []).map(doc => plainId(doc.id))
    ]);
    ancestry.additionalReportRecordIds = [...sharedRecordIds];
    descendants.additionalReportRecordIds = [...sharedRecordIds];
    const parser = new DOMParser();
    const a = parser.parseFromString(window.OGFAncestryReport.buildReportHtml(proband, ancestry), "text/html");
    const d = parser.parseFromString(window.OGFDescendantsReport.buildReportHtml(proband, descendants), "text/html");
    const main = a.querySelector("main");
    const descMain = d.querySelector("main");
    if (!main || !descMain) throw new Error("Could not compose the combined family report.");

    const title = app.getRecordTitle?.(proband) || proband.map?.name || proband.id;
    const probandId = plainId(proband.id);
    const cardSelector = ".record-card";
    const probandSelector = "#" + CSS.escape(personAnchor(probandId));
    const probandAnchor = main.querySelector(probandSelector) || descMain.querySelector(probandSelector);
    const probandCard = probandAnchor?.closest(".record-card") || null;
    if (!probandCard) throw new Error("The proband card is missing from the generated reports.");

    const probandSection = a.createElement("section");
    probandSection.className = "combined-proband";
    const probandGeneration = probandCard.closest(".generation");
    if (!probandGeneration) throw new Error("The proband generation is missing from the generated ancestry report.");
    const openingGeneration = probandGeneration.cloneNode(true);
    const openingProbandCard = [...openingGeneration.querySelectorAll(cardSelector)].find(card =>
      card.querySelector("#" + CSS.escape(personAnchor(probandId)))
    );
    const openingGenerationHeading = openingProbandCard?.querySelector(".generation-heading");
    if (openingGenerationHeading) {
      openingGenerationHeading.textContent = t("Generation") + " 1";
    }
    probandSection.append(openingGeneration);

    function collectBranch(doc, excludeId, skipGenerationContainingExcluded = false) {
      const wrapper = a.createElement("section");
      wrapper.className = "combined-branch";
      const sections = [...doc.querySelectorAll(".generation")];
      for (const source of sections) {
        if (skipGenerationContainingExcluded && source.querySelector("#" + CSS.escape(personAnchor(excludeId)))) continue;
        const clone = source.cloneNode(true);
        clone.querySelectorAll(cardSelector).forEach(card => {
          const anchor = card.querySelector("#" + CSS.escape(personAnchor(excludeId)));
          if (anchor) card.remove();
        });
        const start = clone.querySelector(".generation-start");
        if (start && !start.querySelector(cardSelector)) {
          const nextCard = clone.querySelector(cardSelector);
          const heading = start.querySelector("h2");
          if (nextCard && heading) {
            const replacementStart = a.createElement("div");
            replacementStart.className = "generation-start";
            replacementStart.append(heading);
            nextCard.before(replacementStart);
            replacementStart.append(nextCard);
          } else if (!nextCard) {
            start.remove();
          }
        }
        if (clone.querySelector(cardSelector)) wrapper.append(clone);
      }
      return wrapper;
    }
    // Generation 1 is the proband together with their siblings. Keep that
    // complete generation in the opening section; only later generations
    // belong to the direct-ancestor branch.
    const ancestorBranch = collectBranch(main, probandId, true);
    const descendantBranch = collectBranch(descMain, probandId, true);
    const countCards = section => section.querySelectorAll(cardSelector).length;
    const branches = [
      { key:"Ancestors", node:ancestorBranch, count:countCards(ancestorBranch) },
      { key:"Descendants", node:descendantBranch, count:countCards(descendantBranch) }
    ].sort((x,y) => x.count-y.count || (x.key==="Ancestors" ? -1 : 1));

    const toc = a.createElement("section");
    toc.className = "report-toc combined-toc";
    const tocTitle = a.createElement("h2"); tocTitle.textContent = t("Contents"); toc.append(tocTitle);
    const tocGenerations = a.createElement("div");
    tocGenerations.className = "toc-generations";
    const personHeadingMap = section => new Map([...section.querySelectorAll('.record-card h3[id^="person-"]')]
      .map(personHeading => [personHeading.id, personHeading]));
    const appendGeneration = (generation, label, section) => {
      const headings = personHeadingMap(section);
      const generationBlock = a.createElement("section");
      generationBlock.className = "toc-generation";
      const heading = a.createElement("h3");
      heading.textContent = t("Generation") + " " + (generation.index + 1) + (label ? " — " + t(label) : "");
      const people = a.createElement("ol");
      const seen = new Set();
      generation.people.forEach(person => {
        const id = personAnchor(person.doc.id);
        const personHeading = headings.get(id);
        if (!personHeading || seen.has(id)) return;
        seen.add(id);
        const item = a.createElement("li");
        const link = a.createElement("a");
        link.href = "#" + id;
        const nameHeading = personHeading.cloneNode(true);
        nameHeading.querySelectorAll(".person-gender").forEach(symbol => symbol.remove());
        link.textContent = nameHeading.textContent.trim();
        item.append(link);
        people.append(item);
      });
      if (people.childElementCount) {
        generationBlock.append(heading, people);
        tocGenerations.append(generationBlock);
      }
    };
    const probandTocGeneration = ancestry.generations.find(generation => generation.index === 0);
    if (probandTocGeneration) {
      appendGeneration({
        ...probandTocGeneration,
        people: probandTocGeneration.people.filter(person => plainId(person.doc.id) === probandId)
      }, "Proband and siblings", probandSection);
    }
    const ordinal = value => value + (value % 100 >= 11 && value % 100 <= 13 ? "th" : ({1:"st",2:"nd",3:"rd"}[value % 10] || "th"));
    const descendantNames = ["Proband", "Children", "Grandchildren", "Great-grandchildren"];
    descendants.generations.filter(generation => generation.index > 0).forEach(generation =>
      appendGeneration(generation, descendantNames[generation.index] || `${ordinal(generation.index - 2)}-great-grandchildren`, descendantBranch)
    );
    const ancestorNames = ["Proband and siblings", "Parents", "Grandparents"];
    ancestry.generations.filter(generation => generation.index > 0).forEach(generation =>
      appendGeneration(generation, ancestorNames[generation.index] || "", ancestorBranch)
    );
    toc.append(tocGenerations);

    branches.forEach((branch,index) => {
      branch.node.id = "combined-branch-"+index;
      const heading = a.createElement("h2");
      heading.className = "generation-heading branch-heading";
      heading.textContent = t(branch.key);
      const firstCard = branch.node.querySelector(".record-card");
      if (firstCard) {
        const generationHeading = firstCard.querySelector(".generation-heading");
        if (generationHeading) {
          generationHeading.textContent = heading.textContent + " — " + generationHeading.textContent;
        } else {
          const layout = firstCard.querySelector(".record-layout");
          firstCard.insertBefore(heading, layout || firstCard.firstChild);
        }
      }
    });

    const relationship = main.querySelector(".relationships");
    const descRelationship = descMain.querySelector(".relationships");
    const mergedRelationships = relationship || a.createElement("section");
    if (!relationship) { mergedRelationships.className="relationships"; mergedRelationships.innerHTML="<h2>"+escapeHtml(t("Relationships — original Family records"))+"</h2>"; }
    // Individual record cards carry their navigation anchor on the heading,
    // not on the article element. Use that anchor as the identity when merging
    // auxiliary sections so spouse cards are not mistaken for anonymous cards.
    const recordCardKey = card => card.id || card.querySelector("h3[id]")?.id || "";
    const seenCards = new Set([...mergedRelationships.querySelectorAll(cardSelector)]
      .map(recordCardKey).filter(Boolean));
    if (descRelationship) {
      descRelationship.querySelectorAll(cardSelector).forEach(card => {
        const cardKey = recordCardKey(card);
        if (cardKey && !seenCards.has(cardKey)) {
          const pair = a.createElement("div"); pair.className="record-pair"; pair.append(card.cloneNode(true)); mergedRelationships.append(pair);
          seenCards.add(cardKey);
        }
      });
    }
    // Merging independently generated reports can change which Family card
    // becomes first. Keep the Family heading attached to that card.
    const firstFamilyCard = mergedRelationships.querySelector(cardSelector);
    if (firstFamilyCard && ![...firstFamilyCard.querySelectorAll(":scope > .generation-heading")]
      .some(heading => heading.textContent.trim() === t("Family relationships"))) {
      const familyHeading = a.createElement("h2");
      familyHeading.className = "generation-heading";
      familyHeading.textContent = t("Family relationships");
      const layout = firstFamilyCard.querySelector(".record-layout");
      firstFamilyCard.insertBefore(familyHeading, layout || firstFamilyCard.firstChild);
    }

    const auxiliary = a.createElement("div");
    auxiliary.className="combined-auxiliary";
    for (const selector of [".related-spouses",".related-submitters",".related-sources"]) {
      for (const source of [main,descMain]) {
        const section=source.querySelector(selector);
        if (!section) continue;
        let target=auxiliary.querySelector(selector);
        if (!target) { target=a.createElement("section"); target.className=selector.slice(1); const h=section.querySelector("h2"); if(h) target.append(h.cloneNode(true)); auxiliary.append(target); }
        section.querySelectorAll(cardSelector).forEach(card => {
          const cardKey = recordCardKey(card);
          if (cardKey && !seenCards.has(cardKey)) {
            const pair=a.createElement("div"); pair.className="record-pair"; pair.append(card.cloneNode(true)); target.append(pair); seenCards.add(cardKey);
          }
        });
      }
    }

    const spouseSection = auxiliary.querySelector(".related-spouses");
    if (spouseSection) spouseSection.remove();

    const intro=main.querySelector(".report-intro");
    const introDescriptions=intro?.querySelectorAll(".intro-description");
    if (introDescriptions?.length) introDescriptions[introDescriptions.length - 1].textContent=t("This book brings together their direct ancestors and descendants.");
    const header=main.querySelector(".report-header");
    const reportNote=header?.querySelector(".report-note");
    if (reportNote) reportNote.textContent=t("Ancestor generations")+": "+ancestry.generations.length+" · "+t("Descendant generations")+": "+descendants.generations.length;
    const footer=main.querySelector("footer");
    main.replaceChildren();
    if (intro) main.append(intro);
    main.append(toc);
    if (header) main.append(header);
    main.append(probandSection);
    if (spouseSection) main.append(spouseSection);
    branches.forEach(branch=>main.append(branch.node));
    if (mergedRelationships.querySelector(cardSelector)) main.append(mergedRelationships);
    if (auxiliary.childElementCount) main.append(auxiliary);
    if (footer) main.append(footer);

    // The ancestry and descendants documents are generated independently, so
    // their diagrams may contain links to people included in the other book
    // but not actually rendered in this combined document. Keep those SVG
    // nodes visible, but make them static unless their anchor exists here.
    main.querySelectorAll('.family-diagram-link-overlay[href^="#"]').forEach(link => {
      let targetId = "";
      try { targetId = decodeURIComponent(link.getAttribute("href").slice(1)); } catch (_) {}
      if (!targetId || !a.getElementById(targetId)) link.remove();
    });
    main.querySelectorAll('svg a[href^="#"]').forEach(link => {
      let targetId = "";
      try { targetId = decodeURIComponent(link.getAttribute("href").slice(1)); } catch (_) {}
      if (targetId && a.getElementById(targetId)) return;
      const node = a.createElementNS("http://www.w3.org/2000/svg", "g");
      for (const attribute of [...link.attributes]) {
        if (attribute.name !== "href" && attribute.name !== "xlink:href") {
          node.setAttribute(attribute.name, attribute.value);
        }
      }
      while (link.firstChild) node.append(link.firstChild);
      link.replaceWith(node);
    });

    const heading= a.querySelector("title");
    if (heading) heading.textContent=t("Family book")+" — "+title;
    a.documentElement.lang=window.OGF_I18N?.language || ancestry.meta?.language || "en";
    return "<!doctype html>\n"+a.documentElement.outerHTML;
  }

  function updateAvailability() {
    const selected=(app.getDocs?.()||[]).find(doc=>plainId(doc.id)===plainId(app.getSelectedId?.()));
    const individualType=app.getMeta?.()?.tree?.individual_type||"Individual";
    button.disabled=!selected||selected.type!==individualType;
  }
  button.addEventListener("click",()=>{
    if (window.OGFAncestryReport?.confirmPdfCompatibility?.() === false) return;
    const selected=(app.getDocs?.()||[]).find(doc=>plainId(doc.id)===plainId(app.getSelectedId?.()));
    const individualType=app.getMeta?.()?.tree?.individual_type||"Individual";
    if(!selected||selected.type!==individualType) return;
    const popup=window.open("about:blank","_blank");
    if(!popup){window.alert(t("Please allow pop-ups to open the family book."));return;}
    popup.document.write("<!doctype html><title>"+escapeHtml(t("Preparing family book…"))+"</title><p>"+escapeHtml(t("Preparing family book…"))+"</p>");
    const ancestry=window.OGFAncestryReport.buildAncestry(selected);
    const descendants=window.OGFDescendantsReport.buildDescendants(selected);
    (async()=>{
      await embedImages([ancestry,descendants]);
      if(popup.closed)return;
      const html=buildCombinedHtml(selected,ancestry,descendants);
      popup.document.open();
      popup.document.write(html);
      popup.document.close();
      popup.focus();
    })().catch(error=>{console.error(error);if(!popup.closed)popup.document.body.textContent=error.message;});
  });
  document.getElementById("export-menu-btn")?.addEventListener("click",updateAvailability);
  window.addEventListener("ogf:data-updated",updateAvailability);
  updateAvailability();
})();
