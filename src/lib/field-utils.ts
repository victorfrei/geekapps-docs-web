import type { Field, FieldType, ParamEntry } from "./mock-data";

let counter = 0;

export function createFieldId(): string {
  return `field-${Date.now()}-${++counter}`;
}

export function createParamId(): string {
  return `param-${Date.now()}-${++counter}`;
}

export function createHeaderId(): string {
  return `header-${Date.now()}-${++counter}`;
}

export function createResponseId(): string {
  return `res-${Date.now()}-${++counter}`;
}

export function createVersionId(): string {
  return `ver-${Date.now()}-${++counter}`;
}

export function createSectionId(): string {
  return `sec-${Date.now()}-${++counter}`;
}

export function createPageId(): string {
  return `page-${Date.now()}-${++counter}`;
}

export function inferType(value: unknown): FieldType {
  if (value === null) return "null";
  if (Array.isArray(value)) return "array";
  const t = typeof value;
  if (t === "string") return "string";
  if (t === "number") return "number";
  if (t === "boolean") return "boolean";
  if (t === "object") return "object";
  return "string";
}

export function createEmptyField(): Field {
  return {
    id: createFieldId(),
    key: "",
    type: "string",
    value: "",
    description: "",
    required: false,
  };
}

export function jsonToFields(json: string): Field[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    return [];
  }

  if (parsed === null || typeof parsed !== "object") return [];

  function walk(obj: Record<string, unknown>): Field[] {
    return Object.entries(obj).map(([key, val]) => {
      const type = inferType(val);
      const field: Field = {
        id: createFieldId(),
        key,
        type,
        value: "",
        description: "",
        required: false,
      };

      if (type === "object" && val !== null) {
        field.children = walk(val as Record<string, unknown>);
      } else if (type === "array" && Array.isArray(val)) {
        field.children = val.map((item, i) => {
          const itemType = inferType(item);
          const child: Field = {
            id: createFieldId(),
            key: String(i),
            type: itemType,
            value: "",
            description: "",
            required: false,
          };
          if (itemType === "object" && item !== null) {
            child.children = walk(item as Record<string, unknown>);
          } else if (itemType === "array" && Array.isArray(item)) {
            child.children = [];
          } else {
            child.value = String(item);
          }
          return child;
        });
      } else {
        field.value = String(val);
      }

      return field;
    });
  }

  if (Array.isArray(parsed)) {
    return parsed.map((item, i) => {
      const type = inferType(item);
      const field: Field = {
        id: createFieldId(),
        key: String(i),
        type,
        value: "",
        description: "",
        required: false,
      };
      if (type === "object" && item !== null) {
        field.children = walk(item as Record<string, unknown>);
      } else {
        field.value = String(item);
      }
      return field;
    });
  }

  return walk(parsed as Record<string, unknown>);
}

function fieldValueToJs(field: Field): unknown {
  switch (field.type) {
    case "object": {
      const obj: Record<string, unknown> = {};
      for (const child of field.children ?? []) {
        obj[child.key] = fieldValueToJs(child);
      }
      return obj;
    }
    case "array":
      return (field.children ?? []).map((child) => fieldValueToJs(child));
    case "number":
      return Number(field.value) || 0;
    case "boolean":
      return field.value === "true";
    case "null":
      return null;
    default:
      return field.value;
  }
}

export function fieldsToJson(fields: Field[]): string {
  const isArrayRoot =
    fields.length > 0 && fields.every((f) => /^\d+$/.test(f.key));
  if (isArrayRoot) {
    return JSON.stringify(
      fields.map((f) => fieldValueToJs(f)),
      null,
      2,
    );
  }

  const obj: Record<string, unknown> = {};
  for (const field of fields) {
    obj[field.key] = fieldValueToJs(field);
  }
  return JSON.stringify(obj, null, 2);
}

export function mergeFieldsMeta(
  newFields: Field[],
  oldFields: Field[],
): Field[] {
  return newFields.map((nf) => {
    const match = oldFields.find((of) => of.key === nf.key);
    if (!match) return nf;

    const merged: Field = {
      ...nf,
      description: match.description || nf.description,
      required: match.required,
    };

    if (nf.children && match.children) {
      merged.children = mergeFieldsMeta(nf.children, match.children);
    }

    return merged;
  });
}

export function extractPathParams(path: string): string[] {
  const matches = path.matchAll(/\{(\w+)\}/g);
  return [...matches].map((m) => m[1]);
}

export function syncPathParams(
  path: string,
  existing: ParamEntry[],
): ParamEntry[] {
  const detected = extractPathParams(path);
  const result: ParamEntry[] = [];

  for (const name of detected) {
    const found = existing.find((p) => p.key === name);
    if (found) {
      result.push(found);
    } else {
      result.push({
        id: createParamId(),
        key: name,
        value: "",
        description: "",
        required: true,
      });
    }
  }

  return result;
}
