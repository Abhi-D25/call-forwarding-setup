import { Carrier, ForwardingType } from "./carriers";
import { normalizePhone } from "./format";

export type BuiltCode = {
  dialString: string;
  telHref: string;
  display: string;
  description: string;
};

export function buildCode(
  carrier: Carrier,
  type: ForwardingType,
  aiNumber: string
): BuiltCode | null {
  const code = carrier.codes?.[type];
  if (!code) return null;

  const digits = normalizePhone(aiNumber);
  const isGsm = carrier.codeStyle === "gsm";

  // GSM codes wrap number and end with #, e.g. **21*9105550123#
  // Star codes just concat, e.g. *729105550123
  const dialString = isGsm
    ? `${code.activate}${digits}#`
    : `${code.activate}${digits}`;

  // tel: links need # encoded as %23 and * stays literal
  const telHref = `tel:${dialString.replace(/#/g, "%23")}`;

  const display = isGsm
    ? `${code.activate}${digits}#`
    : `${code.activate} ${digits}`;

  const descriptionMap: Record<ForwardingType, string> = {
    unconditional: "Activates forwarding for all calls",
    noAnswer: "Activates forwarding when you don't answer",
    busy: "Activates forwarding when you're busy",
    unreachable: "Activates forwarding when your phone is unreachable",
  };

  return {
    dialString,
    telHref,
    display,
    description: descriptionMap[type],
  };
}

export function buildDeactivateCode(
  carrier: Carrier,
  type: ForwardingType
): { dialString: string; telHref: string; display: string } | null {
  const code = carrier.codes?.[type];
  if (!code) return null;
  const dialString = code.deactivate;
  return {
    dialString,
    telHref: `tel:${dialString.replace(/#/g, "%23")}`,
    display: dialString,
  };
}
