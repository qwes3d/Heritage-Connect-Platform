import { parse } from "parse-gedcom";

type GedNode = {
  type: string;
  data?: { formal_name?: string; xref_id?: string };
  value?: string;
  children: GedNode[];
};

export interface GedcomPerson {
  gedcomId: string;
  firstName?: string;
  middleName?: string;
  lastName?: string;
  gender?: string;
  birthDate?: string;
  birthPlace?: string;
  deathDate?: string;
  occupation?: string;
  village?: string;
  state?: string;
  country?: string;
  bio?: string;
}

export interface GedcomFamily {
  gedcomId: string;
  husbandId?: string;
  wifeId?: string;
  childIds: string[];
  marriageDate?: string;
  marriagePlace?: string;
}

export interface GedcomParseResult {
  persons: GedcomPerson[];
  families: GedcomFamily[];
  noteCount: number;
  rawLines: number;
}

function child(node: GedNode, tag: string): GedNode | undefined {
  return node.children.find((n) => n.type === tag);
}

function children(node: GedNode, tag: string): GedNode[] {
  return node.children.filter((n) => n.type === tag);
}

function stripAt(s?: string): string {
  return (s ?? "").replace(/@/g, "").trim();
}

function parseName(raw: string): { firstName?: string; middleName?: string; lastName?: string } {
  const lastName = raw.match(/\/([^/]*)\//)?.at(1)?.trim();
  const given = raw.replace(/\/[^/]*\//g, "").trim();
  const parts = given.split(/\s+/).filter(Boolean);
  return {
    firstName: parts[0],
    middleName: parts.length > 2 ? parts.slice(1).join(" ") : parts[1],
    lastName,
  };
}

function extractPlace(place?: string): { village?: string; state?: string; country?: string } {
  if (!place) return {};
  const parts = place.split(",").map((p) => p.trim()).filter(Boolean);
  return {
    village: parts[0],
    state: parts[2] ?? parts[1],
    country: parts[parts.length - 1],
  };
}

export function parseGedcom(content: string): GedcomParseResult {
  const root = parse(content) as unknown as { children: GedNode[] };
  const records: GedNode[] = root.children ?? (root as unknown as GedNode[]);

  const persons: GedcomPerson[] = [];
  const families: GedcomFamily[] = [];
  let noteCount = 0;

  for (const record of records) {
    if (record.type === "INDI") {
      const gedcomId = stripAt(record.data?.xref_id);
      const nameNode = child(record, "NAME");
      const { firstName, middleName, lastName } = parseName(nameNode?.value ?? "");

      const sexVal = child(record, "SEX")?.value?.trim();
      const gender = sexVal === "M" ? "male" : sexVal === "F" ? "female" : undefined;

      const birt = child(record, "BIRT");
      const birthDate = child(birt ?? record, "DATE")?.value?.trim();
      const birthPlace = birt ? child(birt, "PLAC")?.value?.trim() : undefined;
      const { village, state, country } = extractPlace(birthPlace);

      const deat = child(record, "DEAT");
      const deathDate = deat ? child(deat, "DATE")?.value?.trim() : undefined;

      const occupation = child(record, "OCCU")?.value?.trim();
      const bio = child(record, "NOTE")?.value?.trim();

      persons.push({
        gedcomId,
        firstName: firstName || undefined,
        middleName: middleName || undefined,
        lastName: lastName || undefined,
        gender,
        birthDate: birthDate || undefined,
        birthPlace: birthPlace || undefined,
        deathDate: deathDate || undefined,
        occupation: occupation || undefined,
        village: village || undefined,
        state: state || undefined,
        country: country || undefined,
        bio: bio || undefined,
      });
    } else if (record.type === "FAM") {
      const gedcomId = stripAt(record.data?.xref_id);
      const husbandId = stripAt(child(record, "HUSB")?.value);
      const wifeId = stripAt(child(record, "WIFE")?.value);
      const childNodes = children(record, "CHIL");

      const marr = child(record, "MARR");
      const marriageDate = marr ? child(marr, "DATE")?.value?.trim() : undefined;
      const marriagePlace = marr ? child(marr, "PLAC")?.value?.trim() : undefined;

      families.push({
        gedcomId,
        husbandId: husbandId || undefined,
        wifeId: wifeId || undefined,
        childIds: childNodes.map((c) => stripAt(c.value)),
        marriageDate: marriageDate || undefined,
        marriagePlace: marriagePlace || undefined,
      });
    } else if (record.type === "NOTE") {
      noteCount++;
    }
  }

  return { persons, families, noteCount, rawLines: content.split("\n").length };
}
