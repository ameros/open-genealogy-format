#!/usr/bin/env node
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const read = p => fs.readFileSync(path.join(root, p), "utf8");
const errors = [];
const agents = read("AGENTS.md");
const required = [
  "$feature-change",
  "$regression-tests",
  "$docs-spec-update",
  "$version-and-release",
  "$final-review",
  "scripts/test-all.sh",
  "samples/",
  "defaults/meta.yaml",
  "defaults/dictionary.yaml",
  "VERSIONING.md"
];
for (const item of required) {
  if (!agents.includes(item)) errors.push(`AGENTS.md is missing required routing/context: ${item}`);
}
const skills = [
  "feature-change",
  "regression-tests",
  "docs-spec-update",
  "version-and-release",
  "final-review"
];
for (const name of skills) {
  const file = `.agents/skills/${name}/SKILL.md`;
  if (!fs.existsSync(path.join(root, file))) {
    errors.push(`Missing Agent Skill: ${file}`);
    continue;
  }
  const content = read(file);
  if (!content.startsWith("---\n")) errors.push(`${file} is missing YAML front matter`);
  if (!new RegExp(`^name: ${name}$`, "m").test(content)) errors.push(`${file} has an incorrect skill name`);
  if (!/^description:\s+\S/m.test(content)) errors.push(`${file} is missing a skill description`);
  if (/CLAUDE\.md|\.claude\//.test(content)) errors.push(`${file} still contains Claude-specific references`);
}
if (fs.existsSync(path.join(root, "CLAUDE.md")) || fs.existsSync(path.join(root, ".claude"))) {
  errors.push("Claude-specific instructions remain; AGENTS.md and .agents/skills are canonical");
}
for (const file of ["README.md", "DEVELOPMENT.md"]) {
  if (/CLAUDE\.md|\.claude\//.test(read(file))) errors.push(`${file} still points to Claude-specific instructions`);
}
if (errors.length) {
  console.error("Agent workflow checks failed:\n- " + errors.join("\n- "));
  process.exit(1);
}
console.log(`Agent workflow checks passed (${skills.length} skills and required routing).`);
