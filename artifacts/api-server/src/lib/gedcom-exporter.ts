import type { Person, Family, Relationship } from "@workspace/db";

function gedDate(dateStr?: string | null): string {
  if (!dateStr) return "";
  // Try to parse as YYYY-MM-DD or YYYY
  const parts = dateStr.trim().split("-");
  if (parts.length === 3) {
    const months = ["JAN","FEB","MAR","APR","MAY","JUN","JUL","AUG","SEP","OCT","NOV","DEC"];
    const m = parseInt(parts[1]) - 1;
    return `${parts[2]} ${months[m] ?? "JAN"} ${parts[0]}`;
  }
  return dateStr.trim();
}

function pad(id: number): string {
  return `@I${id}@`;
}

function famPad(id: number): string {
  return `@F${id}@`;
}

export function exportGedcom(
  persons: Person[],
  families: Family[],
  relationships: Relationship[],
  familyName: string,
): string {
  const lines: string[] = [];

  // Header
  lines.push("0 HEAD");
  lines.push("1 SOUR HeritageConnect");
  lines.push("2 VERS 1.0");
  lines.push("2 NAME HeritageConnect");
  lines.push("1 GEDC");
  lines.push("2 VERS 5.5.1");
  lines.push("2 FORM LINEAGE-LINKED");
  lines.push("1 CHAR UTF-8");
  lines.push(`1 FILE ${familyName.replace(/\s+/g, "_")}.ged`);

  // Individual records
  for (const p of persons) {
    lines.push(`0 ${pad(p.id)} INDI`);
    const surname = p.lastName || "";
    const given = [p.firstName, p.middleName].filter(Boolean).join(" ");
    lines.push(`1 NAME ${given} /${surname}/`);
    if (p.gender) {
      lines.push(`1 SEX ${p.gender === "male" ? "M" : p.gender === "female" ? "F" : "U"}`);
    }
    if (p.birthDate || p.birthPlace) {
      lines.push("1 BIRT");
      if (p.birthDate) lines.push(`2 DATE ${gedDate(p.birthDate)}`);
      if (p.birthPlace) lines.push(`2 PLAC ${p.birthPlace}`);
    }
    if (!p.isAlive || p.deathDate) {
      lines.push("1 DEAT");
      if (p.deathDate) lines.push(`2 DATE ${gedDate(p.deathDate)}`);
    }
    if (p.occupation) lines.push(`1 OCCU ${p.occupation}`);
    if (p.bio) lines.push(`1 NOTE ${p.bio.replace(/\n/g, " ")}`);
  }

  // Build family units from spouse relationships
  const spouseRels = relationships.filter((r) =>
    r.relationshipType === "spouse"
  );
  const parentRels = relationships.filter((r) =>
    r.relationshipType === "parent" || r.relationshipType === "child"
  );

  let famCounter = 1;
  const usedSpousePairs = new Set<string>();

  for (const rel of spouseRels) {
    const key = [rel.personId, rel.relatedPersonId].sort().join("-");
    if (usedSpousePairs.has(key)) continue;
    usedSpousePairs.add(key);

    const husband = persons.find((p) => p.id === rel.personId && p.gender === "male")
      || persons.find((p) => p.id === rel.personId);
    const wife = persons.find((p) => p.id === rel.relatedPersonId && p.gender === "female")
      || persons.find((p) => p.id === rel.relatedPersonId);

    const famId = famCounter++;
    lines.push(`0 ${famPad(famId)} FAM`);
    if (husband) lines.push(`1 HUSB ${pad(husband.id)}`);
    if (wife) lines.push(`1 WIFE ${pad(wife.id)}`);

    // Find their children
    const husbId = husband?.id;
    const wifeId = wife?.id;
    if (husbId || wifeId) {
      const children = parentRels
        .filter(
          (r) =>
            r.relationshipType === "parent" &&
            (r.personId === husbId || r.personId === wifeId)
        )
        .map((r) => r.relatedPersonId);
      for (const childId of [...new Set(children)]) {
        lines.push(`1 CHIL ${pad(childId)}`);
      }
    }

    if (rel.marriageDate) {
      lines.push("1 MARR");
      lines.push(`2 DATE ${gedDate(rel.marriageDate)}`);
    }
  }

  // Trailer
  lines.push("0 TRLR");

  return lines.join("\n");
}
