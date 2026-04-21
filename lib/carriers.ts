export type ForwardingType = "unconditional" | "noAnswer" | "busy" | "unreachable";

export type CodeStyle = "star" | "gsm";

export type CodePair = {
  activate: string;
  deactivate: string;
};

export type CarrierCodes = Partial<Record<ForwardingType, CodePair>>;

export type Carrier = {
  id: string;
  name: string;
  category: "mobile" | "landline" | "voip";
  network?: "att" | "verizon" | "tmobile";
  blurb: string;
  codeStyle?: CodeStyle;
  codes?: CarrierCodes;
  settingsSteps?: string[];
  portal?: {
    url: string;
    label: string;
    steps: string[];
  };
  supportPhone?: string;
  notes?: string[];
  requiresNetworkSelection?: boolean;
};

export const FORWARDING_TYPE_LABELS: Record<ForwardingType, string> = {
  unconditional: "AI answers every call",
  noAnswer: "AI answers calls you don't pick up",
  busy: "AI answers when you're already on a call",
  unreachable: "AI answers when your phone is off or out of service",
};

export const FORWARDING_TYPE_SHORT: Record<ForwardingType, string> = {
  unconditional: "All calls",
  noAnswer: "No answer",
  busy: "Busy",
  unreachable: "Unreachable",
};

export const CARRIERS: Carrier[] = [
  // ============ MOBILE ============
  {
    id: "att",
    name: "AT&T",
    category: "mobile",
    network: "att",
    codeStyle: "star",
    blurb: "AT&T consumer and business wireless, plus AT&T home/office phone service.",
    codes: {
      unconditional: { activate: "*72", deactivate: "*73" },
      busy: { activate: "*71", deactivate: "*71*" },
      noAnswer: { activate: "*61", deactivate: "*61*" },
    },
    settingsSteps: [
      "Open the Phone or Dialer app.",
      "Go to Settings → Calls → Call Forwarding.",
      "Select Always Forward, When Busy, When Unanswered, or When Unreachable.",
      "Enter the AI receptionist number and tap Enable or Save.",
      "Confirm — you'll hear a tone or see a status icon.",
    ],
    portal: {
      url: "https://www.att.com/myatt/",
      label: "att.com/myatt",
      steps: [
        "Log in at att.com/myatt or open the myAT&T app.",
        "Select your line → Manage → Call Settings.",
        "Select Call Forwarding and choose your type.",
        "Enter the AI receptionist number and save.",
      ],
    },
    notes: [
      "AT&T landline customers may need to contact AT&T Business support to enable forwarding on certain plans.",
      "Conditional forwarding (busy / no-answer) may need to be activated from the handset settings rather than the portal on some devices.",
    ],
  },
  {
    id: "verizon",
    name: "Verizon",
    category: "mobile",
    network: "verizon",
    codeStyle: "star",
    blurb: "Verizon Wireless consumer and business lines, and Verizon Fios voice.",
    codes: {
      unconditional: { activate: "*72", deactivate: "*73" },
      busy: { activate: "*71", deactivate: "*71*" },
      noAnswer: { activate: "*61", deactivate: "*61*" },
    },
    settingsSteps: [
      "Open Settings on your phone.",
      "Phone → Call Forwarding (iPhone) or Phone app → Settings → Call Forwarding (Android).",
      "Toggle on the forwarding type you want.",
      "Enter the AI receptionist number and confirm.",
    ],
    portal: {
      url: "https://www.verizon.com/my-verizon",
      label: "verizon.com/myverizon",
      steps: [
        "Log in at verizon.com/myverizon or open the My Verizon app.",
        "Select your line from the account overview.",
        "Go to Manage → Device Settings → Call Forwarding.",
        "Choose forwarding type, enter the AI receptionist number, and save.",
      ],
    },
    notes: [
      "Verizon Fios (home phone) customers: log in at verizon.com and navigate to My Services → Voice Features → Call Forwarding.",
      "Some Verizon business plans route call forwarding through the Business Digital Voice portal — contact your account rep if standard settings are not visible.",
    ],
  },
  {
    id: "tmobile",
    name: "T-Mobile",
    category: "mobile",
    network: "tmobile",
    codeStyle: "gsm",
    blurb: "T-Mobile and Metro by T-Mobile consumer and business lines.",
    codes: {
      unconditional: { activate: "**21*", deactivate: "##21#" },
      busy: { activate: "**67*", deactivate: "##67#" },
      noAnswer: { activate: "**61*", deactivate: "##61#" },
      unreachable: { activate: "**62*", deactivate: "##62#" },
    },
    settingsSteps: [
      "Open the Phone app and go to Settings.",
      "Tap Call Forwarding or Supplementary Services.",
      "Select the type: Always Forward, Forward When Busy, Forward When Unanswered, or Forward When Unreachable.",
      "Enter the AI receptionist number and enable.",
    ],
    portal: {
      url: "https://www.t-mobile.com/",
      label: "t-mobile.com",
      steps: [
        "Log in at t-mobile.com or open the T-Mobile app.",
        "Go to Account → Lines → select your line.",
        "Choose Line Settings → Call Forwarding.",
        "Enter the AI receptionist number and save.",
      ],
    },
    notes: [
      "T-Mobile uses GSM-style forwarding codes with the **XX*[number]# format — different from AT&T and Verizon. Follow the exact format shown.",
      "Metro by T-Mobile customers follow the same dial codes. Portal access is at account.metropcs.com.",
    ],
  },
  {
    id: "sprint",
    name: "Sprint",
    category: "mobile",
    network: "tmobile",
    codeStyle: "gsm",
    blurb: "Sprint is now part of T-Mobile. Use T-Mobile instructions.",
    codes: {
      unconditional: { activate: "**21*", deactivate: "##21#" },
      busy: { activate: "**67*", deactivate: "##67#" },
      noAnswer: { activate: "**61*", deactivate: "##61#" },
      unreachable: { activate: "**62*", deactivate: "##62#" },
    },
    supportPhone: "1-800-877-7746",
    notes: [
      "Sprint has been fully merged into T-Mobile. Your dial codes and settings portal are now T-Mobile's.",
      "If you are on a legacy Sprint business plan that has not yet migrated, contact T-Mobile Business support at 1-800-877-7746 for assisted setup.",
      "Legacy Sprint dial code: *72 + [AI number] (unconditional), *720 to cancel.",
    ],
  },
  {
    id: "uscellular",
    name: "US Cellular",
    category: "mobile",
    codeStyle: "star",
    blurb: "UScellular (formerly U.S. Cellular) consumer and business lines.",
    codes: {
      unconditional: { activate: "*72", deactivate: "*73" },
      busy: { activate: "*68", deactivate: "*80" },
      noAnswer: { activate: "*61", deactivate: "*61*" },
    },
    settingsSteps: [
      "Open the Phone app on your device.",
      "Go to Settings → Call Settings → Call Forwarding.",
      "Select forwarding type and enter the AI receptionist number.",
      "Tap Enable and confirm.",
    ],
    portal: {
      url: "https://www.uscellular.com/",
      label: "uscellular.com",
      steps: [
        "Log in at uscellular.com and navigate to My Account.",
        "Select Manage Lines → Call Settings.",
        "Choose Call Forwarding, enter the AI receptionist number, and save.",
      ],
    },
  },
  {
    id: "cricket",
    name: "Cricket Wireless",
    category: "mobile",
    network: "att",
    codeStyle: "star",
    blurb: "Cricket runs on the AT&T network. Uses AT&T dial codes.",
    codes: {
      unconditional: { activate: "*72", deactivate: "*73" },
      noAnswer: { activate: "*61", deactivate: "*61*" },
    },
    settingsSteps: [
      "Open Phone Settings → Calls → Call Forwarding on your device.",
      "Choose the forwarding type.",
      "Enter the AI receptionist number and save.",
    ],
    portal: {
      url: "https://www.cricketwireless.com/",
      label: "cricketwireless.com",
      steps: [
        "Log in at cricketwireless.com or use the My Cricket app.",
        "Go to My Account → Manage → Call Settings.",
        "Enter forwarding number and save.",
      ],
    },
    supportPhone: "1-800-CRICKET",
    notes: [
      "Cricket does not support all conditional forwarding types on all plans. If a code does not work, contact Cricket support at 1-800-CRICKET.",
    ],
  },
  {
    id: "boost",
    name: "Boost Mobile",
    category: "mobile",
    network: "tmobile",
    codeStyle: "gsm",
    blurb: "Boost Mobile runs on the T-Mobile network. Uses T-Mobile-style GSM dial codes.",
    codes: {
      unconditional: { activate: "**21*", deactivate: "##21#" },
      busy: { activate: "**67*", deactivate: "##67#" },
      noAnswer: { activate: "**61*", deactivate: "##61#" },
    },
    settingsSteps: [
      "Open the Phone app and go to Settings → Supplementary Services or Call Settings.",
      "Select Call Forwarding.",
      "Choose type and enter the AI receptionist number.",
    ],
    notes: [
      "The Boost account portal at boostmobile.com may not expose call forwarding settings directly — dial codes are the most reliable method.",
    ],
  },
  {
    id: "straighttalk",
    name: "Straight Talk",
    category: "mobile",
    requiresNetworkSelection: true,
    blurb: "Straight Talk operates across multiple networks (AT&T, T-Mobile, Verizon). Dial codes depend on which network your SIM is on.",
    supportPhone: "1-877-430-2355",
    notes: [
      "To find your underlying network: check your SIM card packaging, or dial *#*#4636#*#* on Android and look at 'Phone information' → Network type.",
      "If on AT&T network: use AT&T dial codes (*72, *73, *61).",
      "If on T-Mobile network: use T-Mobile GSM codes (**21*[number]#, ##21#).",
      "If on Verizon network: use Verizon dial codes (*72, *73, *61).",
      "Straight Talk customer support: 1-877-430-2355.",
    ],
  },

  // ============ LANDLINE ============
  {
    id: "landline",
    name: "Traditional Landline",
    category: "landline",
    codeStyle: "star",
    blurb: "Business phones provided by a local telephone company (not a wireless carrier).",
    codes: {
      unconditional: { activate: "*72", deactivate: "*73" },
      busy: { activate: "*68", deactivate: "*68*" },
      noAnswer: { activate: "*61", deactivate: "*61*" },
    },
    notes: [
      "If the codes above do not work, contact your local phone company directly and ask to enable 'Call Forwarding' as an add-on feature.",
      "Some providers charge a small monthly fee for this service.",
      "Busy and no-answer forwarding are supported by some providers only.",
    ],
  },

  // ============ VOIP ============
  {
    id: "ringcentral",
    name: "RingCentral",
    category: "voip",
    blurb: "RingCentral business phone system.",
    portal: {
      url: "https://service.ringcentral.com/",
      label: "Admin Portal",
      steps: [
        "Log in to the RingCentral Admin Portal.",
        "Go to Phone System → Call Handling & Forwarding.",
        "Add the AI receptionist number as a forwarding destination.",
        "Choose when to forward (always / no answer / busy) and save.",
      ],
    },
    supportPhone: "support.ringcentral.com",
  },
  {
    id: "vonage",
    name: "Vonage Business",
    category: "voip",
    blurb: "Vonage Business Communications.",
    portal: {
      url: "https://businesssupport.vonage.com/",
      label: "Admin Dashboard",
      steps: [
        "Log in to the Vonage Admin Dashboard.",
        "Go to Features → Call Forwarding.",
        "Enable forwarding and enter the AI receptionist number.",
        "Save your changes.",
      ],
    },
    supportPhone: "businesssupport.vonage.com",
  },
  {
    id: "googlevoice",
    name: "Google Voice",
    category: "voip",
    blurb: "Google Voice for Business or personal.",
    portal: {
      url: "https://voice.google.com/",
      label: "voice.google.com",
      steps: [
        "Go to voice.google.com and sign in.",
        "Open Settings → Calls → Call Forwarding.",
        "Add the AI receptionist number as a forwarding number.",
        "Enable forwarding and save.",
      ],
    },
    supportPhone: "support.google.com/voice",
  },
  {
    id: "grasshopper",
    name: "Grasshopper",
    category: "voip",
    blurb: "Grasshopper virtual phone system.",
    portal: {
      url: "https://grasshopper.com/",
      label: "Dashboard",
      steps: [
        "Log in to your Grasshopper Dashboard.",
        "Go to Settings → Extensions → Forwarding.",
        "Enter the AI receptionist number as the forwarding destination.",
        "Save your changes.",
      ],
    },
    supportPhone: "support.grasshopper.com",
  },
  {
    id: "openphone",
    name: "OpenPhone",
    category: "voip",
    blurb: "OpenPhone business phone app.",
    portal: {
      url: "https://my.openphone.com/",
      label: "App or web portal",
      steps: [
        "Open the OpenPhone app or web portal.",
        "Go to Settings → Call Routing.",
        "Add a forwarding rule pointing to the AI receptionist number.",
        "Save.",
      ],
    },
    supportPhone: "support.openphone.com",
  },
  {
    id: "nextiva",
    name: "Nextiva",
    category: "voip",
    blurb: "Nextiva unified communications.",
    portal: {
      url: "https://www.nextiva.com/",
      label: "NextOS Portal",
      steps: [
        "Log in to the NextOS Portal.",
        "Go to Call Flow → Forwarding Rules.",
        "Create a rule that forwards to the AI receptionist number.",
        "Save and activate.",
      ],
    },
    supportPhone: "support.nextiva.com",
  },
  {
    id: "dialpad",
    name: "Dialpad",
    category: "voip",
    blurb: "Dialpad business phone system.",
    portal: {
      url: "https://dialpad.com/",
      label: "Admin Settings",
      steps: [
        "Log in to Dialpad and open Admin Settings.",
        "Go to Call Routing → Forward Calls.",
        "Enter the AI receptionist number.",
        "Save your changes.",
      ],
    },
    supportPhone: "help.dialpad.com",
  },
  {
    id: "8x8",
    name: "8x8",
    category: "voip",
    blurb: "8x8 cloud communications.",
    portal: {
      url: "https://www.8x8.com/",
      label: "8x8 Admin Console",
      steps: [
        "Log in to the 8x8 Admin Console.",
        "Go to Users → select the user → Call Forwarding.",
        "Enter the AI receptionist number.",
        "Save.",
      ],
    },
    supportPhone: "support.8x8.com",
  },
];

export function getCarrier(id: string): Carrier | undefined {
  return CARRIERS.find((c) => c.id === id);
}

export function carriersByCategory(category: Carrier["category"]): Carrier[] {
  return CARRIERS.filter((c) => c.category === category);
}
