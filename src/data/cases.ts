import type { CaseData } from "./types";

export const cases: CaseData[] = [
  {
    id: "the-blue-hour",
    title: "The Blue Hour",
    category: "THEFT · NORTHWICK MUSEUM",
    setting: "Northwick Museum, after hours",
    difficulty: "FIELD FILE 01",
    premise:
      "A one-of-a-kind sapphire compass vanished during the museum's winter benefit. The gallery was locked, the guest list was short, and someone knew exactly when the lights would go out.",
    sceneDescription:
      "The east gallery is quiet again. Rain ticks against the tall windows, a velvet display case stands open, and the museum's evening staff are waiting in the lobby.",
    incident: "Sapphire compass missing",
    evidence: [
      {
        id: "case-fiber",
        title: "Blue wool fiber",
        type: "Trace evidence",
        location: "Display case",
        description:
          "A short blue wool fiber is caught beneath the display-case latch. It looks freshly snagged.",
        icon: "✳",
        point: "case",
      },
      {
        id: "light-timer",
        title: "Lighting timer",
        type: "Security record",
        location: "Gallery control panel",
        description:
          "The gallery lights were switched off for exactly ninety seconds. The timer was set manually, not triggered by a fault.",
        icon: "◷",
        point: "panel",
      },
      {
        id: "service-key",
        title: "Key checkout slip",
        type: "Document",
        location: "Security desk",
        description:
          "A service key was checked out at 8:10 p.m. under a maintenance code, then returned without a signature.",
        icon: "⌑",
        point: "desk",
      },
      {
        id: "rain-trail",
        title: "Rainwater trail",
        type: "Scene observation",
        location: "Service corridor",
        description:
          "A narrow trail of rainwater leads from the service entrance to the gallery, but stops before the main floor.",
        icon: "⌁",
        point: "corridor",
      },
      {
        id: "tailor-invoice",
        title: "Tailor's invoice",
        type: "Document",
        location: "Staff coat room",
        description:
          "An invoice for a custom blue wool coat was left in a coat pocket. The alterations were paid for in cash two days ago.",
        icon: "▤",
        point: "coatroom",
      },
      {
        id: "maintenance-note",
        title: "Maintenance note",
        type: "Witness statement",
        location: "Interview: Elias Ward",
        description:
          "Elias says the lighting timer was serviced that afternoon and the service key should have stayed in the security desk drawer.",
        icon: "✎",
        point: null,
        revealedByChoice: "ask-about-timer",
      },
    ],
    scenePoints: [
      { id: "case", label: "Open display case", detail: "Inspect the velvet-lined case", x: 50, y: 51 },
      { id: "panel", label: "Lighting control panel", detail: "Check the gallery timer", x: 77, y: 31 },
      { id: "desk", label: "Security desk", detail: "Review the key log", x: 20, y: 69 },
      { id: "corridor", label: "Service corridor", detail: "Follow the rainwater trail", x: 78, y: 72 },
      { id: "coatroom", label: "Staff coat room", detail: "Look through the coat hooks", x: 24, y: 31 },
    ],
    suspects: [
      {
        id: "mara",
        name: "Mara Vale",
        role: "Collections conservator",
        interviewAttire: "A charcoal wool blazer over an ivory blouse, with a narrow blue scarf tucked neatly at the collar.",
        initials: "MV",
        color: "coral",
        motive: "Her restoration grant was recently cut, leaving her workshop in serious debt.",
        alibi: "Says she was in the archive preparing tomorrow's exhibit labels.",
        relationship: "Worked closely with the compass; supervised Elias's recent maintenance work.",
        possibleCharges: [
          { name: "Theft of cultural property", basis: "If evidence establishes that she removed the compass." },
          { name: "Unauthorized entry", basis: "If she entered the gallery using the service key without permission." },
          { name: "Interference with security equipment", basis: "If the manual blackout is tied to her actions." },
        ],
        interview: {
          opening:
            "Mara keeps her hands folded on the table. “I was nowhere near the east gallery after the benefit began.”",
          evidenceBranches: [
            {
              evidenceId: "case-fiber",
              text: "She glances at the fiber. “That shade is close to my coat, but half the museum wears blue in winter.”",
            },
            {
              evidenceId: "light-timer",
              text: "“The timer is temperamental,” she says quickly. “Elias had to open the panel this afternoon.”",
            },
            {
              evidenceId: "tailor-invoice",
              text: "Mara recognizes the invoice. “I had a coat altered. It was being repaired during the benefit.”",
            },
          ],
          choices: [
            {
              id: "ask-about-access",
              prompt: "Ask who knew the compass case best.",
              reply:
                "“I did,” she admits. “The latch sticks if you lift it from the left. I showed the board that during last month's tour.”",
              note: "Mara knew the display latch's weak point.",
            },
            {
              id: "ask-about-timer",
              prompt: "Ask about the lighting timer.",
              reply:
                "“Elias serviced it. He said the manual setting was safer during events.” She pauses. “You should ask him about the key.”",
              note: "Mara says Elias serviced the timer; her account can be checked against his statement.",
              revealsEvidence: "maintenance-note",
            },
          ],
        },
      },
      {
        id: "elias",
        name: "Elias Ward",
        role: "Night security supervisor",
        interviewAttire: "A dark green uniform jacket with a silver name badge, pressed trousers, and a clipped radio at his belt.",
        initials: "EW",
        color: "sage",
        motive: "He was passed over for a permanent operations role after years of temporary contracts.",
        alibi: "Claims he was monitoring the west entrance camera during the blackout.",
        relationship: "Issued service keys and maintained the gallery lighting controls.",
        possibleCharges: [
          { name: "Misuse of staff access", basis: "If he knowingly enabled unauthorized access to the gallery." },
          { name: "Falsifying a security record", basis: "If an investigation establishes that his key or camera account was knowingly false." },
        ],
        interview: {
          opening:
            "Elias sits squarely in his chair. “The system did what it was supposed to. I stayed at my station.”",
          evidenceBranches: [
            {
              evidenceId: "light-timer",
              text: "“I tested that panel at four,” he says. “Nobody else should have changed its settings.”",
            },
            {
              evidenceId: "service-key",
              text: "He frowns at the slip. “That code belongs to maintenance. I didn't check out a key tonight.”",
            },
            {
              evidenceId: "rain-trail",
              text: "“The service entrance was locked from the inside,” he says. “Only staff keys open it.”",
            },
          ],
          choices: [
            {
              id: "ask-about-log",
              prompt: "Ask why the key slip has no signature.",
              reply:
                "“I was helping a donor when that key went out.” Elias looks down. “Mara said she'd return it for me.”",
              note: "Elias places Mara near the security desk when the service key was checked out.",
            },
            {
              id: "ask-about-camera",
              prompt: "Ask him to describe the west-camera feed.",
              reply:
                "“The west entrance stayed empty. The camera clock was two minutes slow, though, so the timestamp isn't perfect.”",
              note: "Elias's camera alibi cannot independently verify the exact blackout window.",
            },
            {
              id: "ask-about-return",
              prompt: "Follow up: when did Mara return the key?",
              requiresChoice: "ask-about-log",
              reply:
                "“After eight, I think. I didn't record the handoff because I was still helping the donor.” Elias's account puts Mara at the desk but leaves the return time uncertain.",
              note: "Elias places Mara at the security desk after eight, but cannot verify when the key was returned.",
            },
          ],
        },
      },
      {
        id: "iris",
        name: "Iris Bell",
        role: "Museum board treasurer",
        interviewAttire: "A midnight-blue dress jacket over a soft gray blouse, with small pearl earrings and reading glasses.",
        initials: "IB",
        color: "blue",
        motive: "She had recently asked the board to sell the compass to cover a budget shortfall.",
        alibi: "Was giving a short speech in the main hall during the blackout.",
        relationship: "Approved the benefit budget and has no staff access credentials.",
        possibleCharges: [
          { name: "Aiding a theft", basis: "Only if evidence later links her to helping someone remove the compass." },
          { name: "Knowingly providing false information", basis: "Only if her account is shown to be intentionally false." },
        ],
        interview: {
          opening:
            "Iris adjusts her glasses. “I argued to insure the compass, not steal it. Those are very different things.”",
          evidenceBranches: [
            {
              evidenceId: "light-timer",
              text: "“The speech ended before the gallery went dark,” she says. “I can find three guests who remember it.”",
            },
            {
              evidenceId: "service-key",
              text: "“I have never signed out a service key,” Iris replies. “The desk is staff-only.”",
            },
            {
              evidenceId: "rain-trail",
              text: "“I wore open shoes all evening,” she says. “A wet corridor would have ruined them.”",
            },
          ],
          choices: [
            {
              id: "ask-about-sale",
              prompt: "Ask about her proposal to sell the compass.",
              reply:
                "“I wanted a public vote and an appraisal. If it disappeared, the museum would lose far more than money.”",
              note: "Iris's proposed sale was documented, but she lacked access to the staff corridor.",
            },
            {
              id: "ask-about-guests",
              prompt: "Ask who can confirm her speech.",
              reply:
                "“The catering lead and the two scholarship students were beside the stage. They stayed for the whole toast.”",
              note: "Two guests and the catering lead can corroborate Iris's main-hall alibi.",
            },
          ],
        },
      },
    ],
    connections: [
      {
        a: "case-fiber",
        b: "tailor-invoice",
        conclusion: "The fiber's color and wool match the custom coat linked to Mara.",
      },
      {
        a: "light-timer",
        b: "service-key",
        conclusion: "The blackout required manual access to the panel, and the unsigned key slip places Mara at the desk.",
      },
      {
        a: "rain-trail",
        b: "service-key",
        conclusion: "The route was staff-only, and the checked-out key explains how someone entered unseen.",
      },
    ],
    evidenceAnalysis: {
      "case-fiber": "A fabric specialist confirms the fiber's weave and indigo dye are consistent with the custom coat from the staff room. It is a useful match, but not unique on its own.",
      "light-timer": "The event log confirms the ninety-second blackout was scheduled manually from the control panel, ruling out an automatic power fault.",
      "service-key": "The key register has no matching maintenance work order. The checkout code was used without the usual supervisor countersignature.",
      "tailor-invoice": "The tailor confirms the invoice was paid in cash and the coat was collected the afternoon before the benefit.",
    },
    messages: [
      {
        id: "blue-hour-partner",
        sender: "Detective Lian Park",
        relationship: "Your case partner",
        text: "Checking in from the bureau. How is the museum investigation going? Let me know when you have a clear timeline for the blackout.",
      },
      {
        id: "blue-hour-registrar",
        sender: "Elena Ruiz",
        relationship: "Northwick Museum registrar",
        text: "I checked the maintenance calendar. No one was assigned to take a service key that evening. Have you found who signed it out?",
        requiresEvidence: "service-key",
      },
      {
        id: "blue-hour-treasurer",
        sender: "Iris Bell",
        relationship: "Museum board treasurer",
        text: "I know I had a reason to want the compass sold, but I want it returned safely. Have the trace findings narrowed down who was near the case?",
        requiresEvidence: "case-fiber",
      },
    ],
    solutionEvidence: ["case-fiber", "service-key", "tailor-invoice"],
    hints: [
      "Start with evidence that links a person to the display case, not just a person with a motive.",
      "The blackout and the unsigned key slip are stronger together than either clue alone.",
      "Compare what Mara and Elias say about the service key with the physical evidence.",
    ],
    solution: "mara",
    solutionSummary:
      "Mara used the service key to reach the gallery during the blackout. The blue fiber matches her custom coat, and she knew the display latch's weakness. Elias's account places her at the desk; Iris's alibi is independently corroborated.",
    scoring: { evidenceWeight: 50, accusationWeight: 30, connectionWeight: 10, maxConnections: 2, hintPenalty: 8, wrongAttemptPenalty: 5, analysisWeight: 3, maxAnalysis: 3, supportWeight: 10 },
  },
  {
    id: "the-glasshouse-ledger",
    title: "The Glasshouse Ledger",
    category: "FRAUD · WILLOWMERE CONSERVATORY",
    setting: "Willowmere Conservatory, before dawn",
    difficulty: "FIELD FILE 02",
    premise:
      "A ledger containing the conservatory's grant records disappeared on the eve of an audit. No door was forced, but one entry in the visitor book has been carefully altered.",
    sceneDescription:
      "The tropical house smells of damp earth and citrus. A desk drawer is open beside the empty ledger stand, and the night staff have gathered under the glass roof.",
    incident: "Grant ledger missing",
    sceneAreas: [
      { id: "glasshouse", name: "Tropical glasshouse", description: "The empty ledger stand and public reception desk." },
      { id: "records", name: "Records wing", description: "Restricted offices where key requests and audit copies are kept." },
    ],
    evidence: [
      {
        id: "wax-seal",
        title: "Green sealing wax",
        type: "Trace evidence",
        location: "Ledger stand",
        description:
          "A fleck of green sealing wax is pressed into the brass hinge. The conservatory uses this wax for its official correspondence.",
        icon: "✳",
        point: "ledger",
      },
      {
        id: "visitor-book",
        title: "Altered visitor entry",
        type: "Document",
        location: "Reception desk",
        description:
          "A visitor's initials were rewritten over an earlier entry. The original marks are still visible under angled light.",
        icon: "▤",
        point: "reception",
      },
      {
        id: "soil-print",
        title: "Clay soil print",
        type: "Scene observation",
        location: "Potting-room threshold",
        description:
          "A clean-edged clay print leads toward the records office. The potting beds use a pale clay mix not found in the public paths.",
        icon: "⌁",
        point: "potting",
      },
      {
        id: "duplicate-key",
        title: "Duplicate key request",
        type: "Document",
        location: "Director's office",
        description:
          "A request for a spare records-room key was approved last week. The authorization is signed with the director's initials.",
        icon: "⌑",
        point: "office",
      },
      {
        id: "pressed-petal",
        title: "Pressed camellia petal",
        type: "Trace evidence",
        location: "Records-room shelf",
        description:
          "A camellia petal is trapped under the ledger stand. It is still faintly scented with the hand lotion used by the volunteer desk.",
        icon: "❋",
        point: "shelf",
      },
      {
        id: "audit-copy",
        title: "Audit copy",
        type: "Witness statement",
        location: "Interview: Nia Sol",
        description:
          "Nia remembers making a photocopy of the disputed grant page before the original ledger went missing.",
        icon: "✎",
        point: null,
        revealedByChoice: "ask-about-audit",
      },
      {
        id: "key-register-copy",
        title: "Duplicate-key register",
        type: "Document",
        location: "Records-wing key cabinet",
        description:
          "A carbon copy shows the spare records-room key was collected by Rowan, despite the request naming the registrar.",
        icon: "▤",
        point: "key-cabinet",
        areaId: "records",
      },
      {
        id: "office-door-log",
        title: "Office access log",
        type: "Security record",
        location: "Records-wing terminal",
        description:
          "The director's office badge opened the records-room door shortly after the visitor-book entry was altered.",
        icon: "◷",
        point: "access-terminal",
        areaId: "records",
      },
    ],
    scenePoints: [
      { id: "ledger", label: "Empty ledger stand", detail: "Inspect the brass hinge", x: 50, y: 52 },
      { id: "reception", label: "Reception desk", detail: "Check the visitor book", x: 22, y: 70 },
      { id: "potting", label: "Potting-room threshold", detail: "Examine the soil print", x: 79, y: 69 },
      { id: "office", label: "Director's office", detail: "Review the key request", x: 78, y: 32 },
      { id: "shelf", label: "Records-room shelf", detail: "Look beneath the shelf", x: 25, y: 32 },
      { id: "key-cabinet", label: "Key cabinet", detail: "Check the duplicate-key register", x: 26, y: 65, areaId: "records" },
      { id: "access-terminal", label: "Access terminal", detail: "Review the records-room entry log", x: 72, y: 38, areaId: "records" },
    ],
    suspects: [
      {
        id: "rowan",
        name: "Rowan Pike",
        role: "Conservatory director",
        interviewAttire: "A deep burgundy cardigan over a cream shirt, dark slacks, and a conservatory lapel pin.",
        initials: "RP",
        color: "coral",
        motive: "The audit could expose that Rowan reassigned part of a grant without board approval.",
        alibi: "Says they were in the office drafting the auditor's welcome packet.",
        relationship: "Approved access to the records room and signed the duplicate-key request.",
        possibleCharges: [
          { name: "Theft of institutional records", basis: "If evidence establishes that Rowan removed the grant ledger." },
          { name: "Falsifying an official visitor record", basis: "If the altered entry is shown to have been changed on Rowan's instructions." },
          { name: "Misuse of office authorization", basis: "If the duplicate key request was used for an unauthorized purpose." },
        ],
        interview: {
          opening:
            "Rowan folds their hands. “The ledger is important, but the accounts are all in the audit system as well.”",
          evidenceBranches: [
            {
              evidenceId: "duplicate-key",
              text: "“I approved a spare for the registrar,” Rowan says. “That is routine before an audit.”",
            },
            {
              evidenceId: "visitor-book",
              text: "“I wasn't at reception,” Rowan says. “The visitor book is handled by the volunteer desk.”",
            },
            {
              evidenceId: "wax-seal",
              text: "Rowan recognizes the wax. “It comes from my office stationery cupboard.”",
            },
            {
              evidenceId: "key-register-copy",
              text: "Rowan looks at the carbon copy. “I picked it up for Nia. The registrar was away from the office.”",
            },
            {
              evidenceId: "office-door-log",
              text: "“I went in to leave the welcome packet,” Rowan says. “The ledger room is right beside the office.”",
            },
          ],
          choices: [
            {
              id: "ask-about-key",
              prompt: "Ask who received the duplicate key.",
              reply:
                "“The registrar, Nia. She uses the records room every week.” Rowan looks toward the glasshouse doors. “I never asked for a copy myself.”",
              note: "Rowan says Nia received the duplicate, but the request itself bears Rowan's authorization.",
            },
            {
              id: "ask-about-audit",
              prompt: "Ask what the missing ledger would reveal.",
              reply:
                "“The auditor will see the digital entries regardless,” Rowan says. “If you're worried about one page, Nia keeps copies.”",
              note: "Rowan acknowledges the ledger contains the grant details under audit.",
              revealsEvidence: null,
            },
          ],
        },
      },
      {
        id: "nia",
        name: "Nia Sol",
        role: "Records registrar",
        interviewAttire: "A moss-green knit sweater over a white collared shirt, with sleeves carefully buttoned at the wrist.",
        initials: "NS",
        color: "sage",
        motive: "She disputed the director's reallocation of a youth-garden grant.",
        alibi: "Says she was checking the greenhouse humidity log in the north wing.",
        relationship: "Maintains the ledger and has routine records-room access.",
        possibleCharges: [
          { name: "Unauthorized removal of official records", basis: "If evidence establishes that she took the ledger outside her authorized duties." },
          { name: "Knowingly providing false information", basis: "Only if her account is shown to be intentionally false." },
        ],
        interview: {
          opening:
            "Nia keeps glancing at the empty ledger stand. “I told the board that grant entry didn't look right.”",
          evidenceBranches: [
            {
              evidenceId: "visitor-book",
              text: "“Those are my initials,” Nia says. “But I wrote them at 7:10, not 9:10. Someone changed the time.”",
            },
            {
              evidenceId: "soil-print",
              text: "“That clay only comes from the potting room,” she says. “I haven't worked in there this month.”",
            },
            {
              evidenceId: "pressed-petal",
              text: "Nia identifies the petal. “The volunteer desk keeps camellias in a bowl. It's a scent I recognize.”",
            },
          ],
          choices: [
            {
              id: "ask-about-audit",
              prompt: "Ask whether she copied the disputed grant page.",
              reply:
                "“I did. The audit copy is in my locked drawer, not the records room.” Nia slides a photocopy across the table.",
              note: "Nia retained a copy of the grant page, so taking the ledger would not erase the record.",
              revealsEvidence: "audit-copy",
            },
            {
              id: "ask-about-alibi",
              prompt: "Ask who can confirm her north-wing check.",
              reply:
                "“The irrigation system logs every manual check. I made one at 9:05, and the night gardener saw me leave.”",
              note: "Nia's humidity-log entry supports her account of being in the north wing.",
            },
          ],
        },
      },
      {
        id: "felix",
        name: "Felix Hart",
        role: "Volunteer coordinator",
        interviewAttire: "A warm brown waistcoat over a pale shirt, with a patterned volunteer badge and a neatly folded pocket square.",
        initials: "FH",
        color: "blue",
        motive: "His volunteer program was at risk of losing its funding after the audit.",
        alibi: "Was serving tea in the public foyer during the last visitor check.",
        relationship: "Maintains the reception desk and uses scented hand lotion supplied to volunteers.",
        possibleCharges: [
          { name: "Tampering with an official visitor record", basis: "If evidence connects him to changing the visitor-book entry." },
          { name: "Obstruction of an inquiry", basis: "Only if evidence shows he knowingly concealed relevant information." },
        ],
        interview: {
          opening:
            "Felix gives a tired smile. “I care about the gardens. I wouldn't risk them over one ledger.”",
          evidenceBranches: [
            {
              evidenceId: "pressed-petal",
              text: "Felix glances at the petal. “The camellias are from the welcome desk. I move them every morning.”",
            },
            {
              evidenceId: "visitor-book",
              text: "“I filled in the late visitor count,” he says. “The initials were already there when I signed the page.”",
            },
            {
              evidenceId: "soil-print",
              text: "“I've never worked in the potting room,” Felix says. “I avoid the clay beds before events.”",
            },
          ],
          choices: [
            {
              id: "ask-about-lotion",
              prompt: "Ask about the scent on the petal.",
              reply:
                "“The volunteer desk has that lotion in the supply cupboard. We all use it, but I was in the foyer all evening.”",
              note: "Several volunteers had access to the lotion; scent alone does not identify a person.",
            },
            {
              id: "ask-about-visitors",
              prompt: "Ask who else handled the visitor book.",
              reply:
                "“Rowan brought it to reception just before closing. They said the auditor had asked for a clean copy.”",
              note: "Felix saw Rowan bring the visitor book to reception near closing time.",
            },
            {
              id: "ask-about-clean-copy",
              prompt: "Follow up: who asked Rowan for a clean copy?",
              requiresChoice: "ask-about-visitors",
              reply:
                "“No one at the volunteer desk asked for one. Rowan said the auditor wanted it, but the auditor had already left for the evening.”",
              note: "Felix's follow-up contradicts Rowan's explanation for bringing the visitor book to reception.",
            },
          ],
        },
      },
    ],
    connections: [
      {
        a: "visitor-book",
        b: "duplicate-key",
        conclusion: "The altered entry obscures a visit, while the duplicate-key request gives access to the ledger room.",
      },
      {
        a: "soil-print",
        b: "pressed-petal",
        conclusion: "The trail connects the potting room to the records shelf; the petal points back toward the volunteer desk.",
      },
      {
        a: "wax-seal",
        b: "duplicate-key",
        conclusion: "The official wax and the authorized key request both originate from Rowan's office.",
      },
      {
        a: "key-register-copy",
        b: "office-door-log",
        conclusion: "The register and access log place the duplicate key and the late records-room visit with Rowan.",
      },
    ],
    evidenceAnalysis: {
      "wax-seal": "The conservatory stationery log traces this exact green wax batch to the director's office, not the public reception desk.",
      "visitor-book": "A registrar confirms the overwritten time was changed after the original entry dried. The correction was made in a different ink.",
      "duplicate-key": "The locksmith's receipt shows a single spare key was cut under the director's authorization and collected before the audit week.",
      "soil-print": "The pale clay is used only in the staff potting room. The print points toward the records office, not the public path.",
    },
    messages: [
      {
        id: "glasshouse-partner",
        sender: "Detective Ana Velez",
        relationship: "Your case partner",
        text: "How is the conservatory case progressing? The auditor is waiting for our first timeline update. Send me anything that confirms who had records-room access.",
      },
      {
        id: "glasshouse-gardener",
        sender: "Tomas Reed",
        relationship: "Night gardener",
        text: "I saw the pale clay by the records wing. That mix only comes from the staff potting beds, not the public paths. Have you matched it to anyone's route?",
        requiresEvidence: "soil-print",
      },
      {
        id: "glasshouse-registrar",
        sender: "Nia Sol",
        relationship: "Records registrar",
        text: "I kept a copy of the disputed page because the figures did not look right. Please make sure the audit team knows the ledger is not the only record.",
        requiresEvidence: "audit-copy",
      },
    ],
    hints: [
      "Ask who had authority to change both the visitor record and the key access.",
      "The altered time matters more than the initials written beside it.",
      "Compare the duplicate-key authorization with the evidence that traces back to the director's office.",
    ],
    solution: "rowan",
    solutionEvidence: ["duplicate-key", "key-register-copy", "office-door-log"],
    solutionSummary:
      "Rowan used their authorization to obtain a duplicate key and altered the visitor entry to conceal a late trip to the records room. The wax and key request connect the ledger stand to the director's office; Nia's audit copy means the discrepancy could not be quietly erased.",
    scoring: { evidenceWeight: 50, accusationWeight: 30, connectionWeight: 10, maxConnections: 2, hintPenalty: 8, wrongAttemptPenalty: 5, analysisWeight: 3, maxAnalysis: 3, supportWeight: 10 },
  },
  {
    id: "the-quiet-beacon",
    title: "The Quiet Beacon",
    category: "MISSING PERSON · BRACKEN HEAD COAST",
    setting: "Bracken Head Light Station, the morning after the last check-in",
    difficulty: "FIELD FILE 03",
    premise:
      "Field cartographer Mara Quinn missed her scheduled check-in after leaving the light station at dusk. Her radio went quiet, but there was no distress call, forced entry, or sign of a struggle. Find out whether she is in danger, where she went, and who can help account for her route.",
    sceneDescription:
      "The beacon station is orderly, not ransacked. A radio log ends mid-shift, the west gate is unlatched, and a storm has washed most tracks from the cliff path. Search teams are checking the station and nearby harbor records.",
    sceneLabel: "Last known location",
    incident: "Field cartographer Mara Quinn has not checked in",
    sceneAreas: [
      { id: "station", name: "Light station", description: "Mara's last scheduled call, the transmitter room, and the west-gate trail." },
      { id: "harbor", name: "Harbor archive", description: "The key register, tide charts, and launch records for the night she went missing." },
    ],
    evidence: [
      {
        id: "last-call-log",
        title: "Final radio check-in",
        type: "Communications record",
        location: "Station radio desk",
        description:
          "Mara's last call was calm and routine: “West path is clear. I'll be back before first light.” No request for help followed.",
        icon: "◷",
        point: "radio-console",
      },
      {
        id: "manual-silence",
        title: "Manual transmitter shutdown",
        type: "Security record",
        location: "Transmitter room",
        description:
          "The radio was switched off using the staff sequence at 8:16 p.m. The station's automated fault monitor recorded no power or weather failure.",
        icon: "⌑",
        point: "transmitter",
      },
      {
        id: "west-path-tracks",
        title: "Two sets of west-path tracks",
        type: "Scene observation",
        location: "West gate trail",
        description:
          "Two different boot patterns leave the station together and turn inland before the exposed cliff walk. The prints are weather-softened but show no sign of a chase.",
        icon: "⌁",
        point: "west-path",
      },
      {
        id: "packed-weather-kit",
        title: "Short-trip weather kit",
        type: "Personal effects",
        location: "Station gear bench",
        description:
          "Mara's compact rain shell, water flask, and field compass are gone. Her emergency beacon and larger overnight pack remain at the station.",
        icon: "✧",
        point: "gear-bench",
      },
      {
        id: "west-gate-key",
        title: "West-gate key register",
        type: "Document",
        location: "Harbor key cabinet",
        description:
          "A spare trail key was checked out at 6:05 p.m. under S. Marr's staff code. The return box was empty at the start of the search.",
        icon: "▤",
        point: "key-cabinet",
        areaId: "harbor",
      },
      {
        id: "pine-sound-chart",
        title: "Marked tide chart",
        type: "Document",
        location: "Harbor chart table",
        description:
          "A folded chart has a pencil route from the west gate to the old watch cottage at Pine Sound. Two small boot marks are drawn beside the route's sheltered crossing.",
        icon: "✎",
        point: "chart-table",
        areaId: "harbor",
      },
      {
        id: "launch-register",
        title: "Harbor launch register",
        type: "Witness statement",
        location: "Harbor office",
        description:
          "The night launch remained tied up and no private boat was signed out. The marked inland route, rather than an unlogged crossing, is the likely lead.",
        icon: "▤",
        point: "launch-board",
        areaId: "harbor",
      },
      {
        id: "mara-postcard",
        title: "Postcard from Pine Sound",
        type: "Personal message",
        location: "Interview: Sella Marr",
        description:
          "A message in Mara's handwriting reads: “I'm at the old watch cottage. I left by choice and I'm safe. Please give me until Monday before you pass this on.”",
        icon: "✉",
        point: null,
        revealedByChoice: "ask-about-chart",
      },
    ],
    scenePoints: [
      { id: "radio-console", label: "Radio desk", detail: "Review Mara's last check-in", x: 25, y: 33 },
      { id: "transmitter", label: "Transmitter controls", detail: "Check why the station went quiet", x: 76, y: 32 },
      { id: "west-path", label: "West gate trail", detail: "Follow the tracks inland", x: 24, y: 69 },
      { id: "gear-bench", label: "Gear bench", detail: "Check which supplies Mara took", x: 76, y: 69 },
      { id: "key-cabinet", label: "Key cabinet", detail: "Review the spare trail key", x: 23, y: 67, areaId: "harbor" },
      { id: "chart-table", label: "Chart table", detail: "Trace the marked route", x: 52, y: 35, areaId: "harbor" },
      { id: "launch-board", label: "Launch board", detail: "Check whether a boat left", x: 78, y: 68, areaId: "harbor" },
    ],
    suspects: [
      {
        id: "talia-wren",
        name: "Talia Wren",
        role: "Light-station coordinator",
        interviewAttire: "A navy field jacket over a pale shirt, with the station's brass radio badge clipped at the collar.",
        initials: "TW",
        color: "coral",
        motive: "The station's grant review is near, and a missed safety check could put her team's funding at risk.",
        alibi: "Says she was recording the scheduled dawn weather bulletin in the main office.",
        relationship: "Supervised Mara's field work and approved the station's radio schedule.",
        interview: {
          opening:
            "Talia turns the empty check-in sheet toward you. “Mara knows the coast better than anyone. I want to find her, not guess at what happened.”",
          evidenceBranches: [
            {
              evidenceId: "last-call-log",
              text: "“That sounds like Mara,” Talia says. “She used that phrase for the inland loop, not the cliff edge.”",
            },
            {
              evidenceId: "manual-silence",
              text: "“I didn't shut it down,” she says. “The schedule only silences the public channel, not the staff monitor.”",
            },
            {
              evidenceId: "packed-weather-kit",
              text: "“That is her short field kit. She takes it for a mapping walk, never for a storm evacuation.”",
            },
          ],
          choices: [
            {
              id: "ask-about-review",
              prompt: "Ask whether Mara was worried about the grant review.",
              reply:
                "“She was frustrated with the paperwork, not frightened. She asked for a few days away from the radio last week.”",
              note: "Talia confirms Mara had talked about taking time away, but does not know where she went.",
            },
            {
              id: "ask-about-bulletin",
              prompt: "Ask who can confirm her dawn bulletin.",
              reply:
                "“The harbor office recorded the relay. The time stamp is public, and it matches the scheduled broadcast.”",
              note: "Talia's alibi can be checked against the harbor relay record.",
            },
          ],
        },
      },
      {
        id: "ivo-brand",
        name: "Ivo Brand",
        role: "Radio technician",
        interviewAttire: "A weatherproof green work shirt with rolled sleeves, a canvas tool belt, and a silver station key ring.",
        initials: "IB",
        color: "sage",
        motive: "He and Mara disagreed about replacing the old transmitter; the project would have ended his maintenance contract.",
        alibi: "Says he was calibrating the harbor's tide gauge until after eight.",
        relationship: "Maintained the radio controls and had technical access to the transmitter room.",
        interview: {
          opening:
            "Ivo rests his hands beside a coil of cable. “That transmitter doesn't fail quietly. If it was off, someone used the staff sequence.”",
          evidenceBranches: [
            {
              evidenceId: "manual-silence",
              text: "“That is a deliberate shutdown,” he says. “The log keeps the badge code, even when the channel is silent.”",
            },
            {
              evidenceId: "west-gate-key",
              text: "“I don't sign out trail keys. The harbor clerk keeps that register.”",
            },
            {
              evidenceId: "launch-register",
              text: "“No boat went out,” he says. “Pine Sound is reachable on foot at low tide.”",
            },
          ],
          choices: [
            {
              id: "ask-about-sequence",
              prompt: "Ask whose badge can silence the staff monitor.",
              reply:
                "“Only coordinator and field-staff badges can start that sequence. The event log should identify the badge used.”",
              note: "The shutdown was within authorized staff access, not an equipment failure.",
            },
            {
              id: "ask-about-calibration",
              prompt: "Ask who saw him at the tide gauge.",
              reply:
                "“The harbor clerk initialed the calibration card. The gauge sends its readings automatically.”",
              note: "Ivo's harbor work has a contemporaneous record, but does not account for who used the west-gate key.",
            },
          ],
        },
      },
      {
        id: "sella-marr",
        name: "Sella Marr",
        role: "Coastal mapmaker",
        interviewAttire: "A rust-colored knit cap, a slate raincoat with map pencils in the pocket, and boots dusted with pale shoreline sand.",
        initials: "SM",
        color: "blue",
        motive: "Mara planned to step away from their shared mapping contract, leaving Sella to finish the coastal survey alone.",
        alibi: "Says she left the station before the last check-in and walked back toward the harbor alone.",
        relationship: "Mara's closest field colleague; knows the west paths and maintains the tide charts.",
        interview: {
          opening:
            "Sella looks at the harbor map rather than the empty chair. “Mara knows when to stop. If she's out there, she has a reason.”",
          evidenceBranches: [
            {
              evidenceId: "west-path-tracks",
              text: "“Those are our boot patterns,” she says, then corrects herself. “Mara and I use the same local repair shop.”",
            },
            {
              evidenceId: "west-gate-key",
              text: "“I took the spare for chart work,” Sella says. “I didn't think the return box would matter before morning.”",
            },
            {
              evidenceId: "pine-sound-chart",
              text: "Sella recognizes the pencil marks. “The old watch cottage is dry and has a working stove.”",
            },
            {
              evidenceId: "manual-silence",
              text: "“I asked Ivo how to mute the public channel last month,” she says. “Mara wanted one stretch of coast without radio calls.”",
            },
          ],
          choices: [
            {
              id: "ask-about-chart",
              prompt: "Ask why the chart points to the old watch cottage.",
              requiresEvidence: "pine-sound-chart",
              reply:
                "“Mara asked me to help her get there quietly. She left by choice, and I promised not to give out her location before she checked in.” Sella hands you a postcard Mara left for the search team.",
              note: "Sella admits she helped Mara reach Pine Sound; Mara's own message confirms she is safe and chose to leave.",
              revealsEvidence: "mara-postcard",
            },
            {
              id: "ask-about-key",
              prompt: "Ask what time she returned the west-gate key.",
              requiresEvidence: "west-gate-key",
              reply:
                "“I didn't put it back. Mara asked me to keep the route open until she reached the cottage.”",
              note: "Sella's account explains why the key was still missing after the search began.",
            },
            {
              id: "ask-about-contract",
              prompt: "Ask whether Mara intended to abandon their mapping contract.",
              reply:
                "“She wanted a pause, not an argument. I thought if I helped her get one quiet night, she'd decide what she wanted without the whole station calling.”",
              note: "Sella's motive was personal loyalty and concern, not coercion; Mara's message confirms the departure was voluntary.",
            },
          ],
        },
      },
    ],
    connections: [
      {
        a: "west-path-tracks",
        b: "pine-sound-chart",
        conclusion: "The two sets of tracks and the marked tide route point inland toward the sheltered watch cottage.",
      },
      {
        a: "manual-silence",
        b: "west-gate-key",
        conclusion: "The radio was deliberately silenced while Sella held the only checked-out west-gate key.",
      },
      {
        a: "pine-sound-chart",
        b: "mara-postcard",
        conclusion: "The chart identifies the destination, and Mara's own message confirms she reached it safely by choice.",
      },
      {
        a: "packed-weather-kit",
        b: "launch-register",
        conclusion: "Mara took a short-trip kit and no boat left the harbor, supporting the inland foot route.",
      },
    ],
    evidenceAnalysis: {
      "last-call-log": "The background channel is clear and Mara's breathing is steady. The call ended normally rather than being cut off during an emergency.",
      "manual-silence": "The access log ties the 8:16 shutdown to Sella's field-staff badge. The transmitter itself passed its automatic diagnostics.",
      "west-path-tracks": "The tread widths differ, and both patterns turn toward the sheltered inland route. There is no overlapping stride or drag mark.",
      "west-gate-key": "The key log confirms Sella used her own staff code. The missing key is the same one that opens the inland trail gate.",
      "pine-sound-chart": "The pencil route follows a maintained footpath that reaches the old watch cottage without crossing the exposed cliffs.",
      "launch-register": "The launch tally and fuel seal agree: no harbor vessel left during the search window.",
      "packed-weather-kit": "Mara took enough equipment for a short walk but left the emergency beacon and overnight pack behind.",
    },
    messages: [
      {
        id: "quiet-beacon-partner",
        sender: "Detective Priya Shah",
        relationship: "Your search partner",
        text: "Checking in. Have you established whether Mara's last radio silence was a failure or a choice? Let me know as soon as the evidence points to a safe next step.",
      },
      {
        id: "quiet-beacon-harbor-clerk",
        sender: "Noel Avery",
        relationship: "Harbor night clerk",
        text: "The old watch cottage still has its stove and emergency blankets. If the chart points there, the search team can check it without sending a boat into the channel.",
        requiresEvidence: "pine-sound-chart",
      },
      {
        id: "quiet-beacon-sister",
        sender: "Ruth Quinn",
        relationship: "Mara's sister",
        text: "Thank you for confirming Mara is safe. She asked for a little quiet, so please update the search lead privately and give her time to contact us herself.",
        requiresEvidence: "mara-postcard",
      },
    ],
    hints: [
      "Separate evidence of danger from evidence that someone planned a quiet departure.",
      "No boat left the harbor. Compare the west-gate tracks with the route marked on the tide chart.",
      "Check who held the trail key and whose badge silenced the transmitter; then look for Mara's own account.",
    ],
    solution: "sella-marr",
    solutionEvidence: ["west-gate-key", "pine-sound-chart", "mara-postcard"],
    solutionSummary:
      "Sella helped Mara use the west gate and reach the old watch cottage at Pine Sound. The key register and tide chart connect Sella to the route, while Mara's postcard confirms she is safe and left voluntarily. This is not evidence that Sella harmed or abducted her: the search should be updated and Mara's request for privacy respected while a welfare check is coordinated.",
    scoring: { evidenceWeight: 50, accusationWeight: 30, connectionWeight: 10, maxConnections: 2, hintPenalty: 8, wrongAttemptPenalty: 5, analysisWeight: 3, maxAnalysis: 3, supportWeight: 10 },
  },
];
