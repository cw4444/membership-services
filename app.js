const events = [
  {
    event: "Nonprofit Finance Workshop",
    group: "Helping Hands Org",
    task: "Payment failed, invoice needs resending",
    contact: "Priya Patel",
    status: "Needs reply",
    risk: "High",
    due: "Today",
    owner: "AB",
    type: "Inbox triage",
    confidence: 92,
    message:
      "Hi team, we’re excited to attend the Nonprofit Finance Workshop. Our payment didn’t go through. Can you resend the invoice or share another payment option?",
    reply:
      "Hi Priya,\n\nThanks for letting us know. I’ve re-sent the invoice for Helping Hands Org and added ACH and cheque payment options in case those are easier for your team.\n\nI’ll keep the booking reserved while you complete payment. Please reply here if you need the invoice addressed to a different finance contact.\n\nBest,\nAvery"
  },
  {
    event: "Regional Volunteer Summit",
    group: "Northshire Network",
    task: "CRM contact count differs from booking form",
    contact: "Sam Reed",
    status: "Check CRM",
    risk: "Medium",
    due: "Tomorrow",
    owner: "LM",
    type: "CRM query",
    confidence: 84,
    message:
      "Our group submitted 42 delegate names, but the confirmation email only lists 38. Could someone check whether the last upload worked?",
    reply:
      "Hi Sam,\n\nI’m checking the CRM import against your booking form now. I can see 38 delegates confirmed and 4 records paused because required dietary fields were missing.\n\nI’ll update those records and send a corrected confirmation once the CRM sync completes.\n\nBest,\nAvery"
  },
  {
    event: "Governance Masterclass",
    group: "Bright Futures Trust",
    task: "Website booking page missing accessibility note",
    contact: "Mina Okafor",
    status: "Website update",
    risk: "Low",
    due: "May 1",
    owner: "JT",
    type: "Website content",
    confidence: 88,
    message:
      "Can you add the accessibility and parking information to the event booking page before we share it with our trustees?",
    reply:
      "Hi Mina,\n\nYes, I can add the accessibility and parking details to the booking page today. I’ll also check the confirmation email so delegates receive the same information after booking.\n\nBest,\nAvery"
  },
  {
    event: "Member Roundtable",
    group: "Community Action Forum",
    task: "Newsletter segment ready for review",
    contact: "Luis Martín",
    status: "Draft ready",
    risk: "Low",
    due: "May 2",
    owner: "SP",
    type: "Newsletter",
    confidence: 95,
    message:
      "Please include our May roundtable in the next group newsletter if there is still space.",
    reply:
      "Hi Luis,\n\nI’ve added the May roundtable to the group newsletter draft and placed it in the events section. I’ll send you a preview link before the campaign is scheduled.\n\nBest,\nAvery"
  },
  {
    event: "Trustee Induction Day",
    group: "South Coast Alliance",
    task: "Volunteer support rota has two conflicts",
    contact: "Nadia Blake",
    status: "Resolve rota",
    risk: "High",
    due: "Today",
    owner: "AB",
    type: "Volunteer inbox",
    confidence: 89,
    message:
      "Two of our volunteers can’t make the induction day anymore. Can you help us find cover and update the rota?",
    reply:
      "Hi Nadia,\n\nThanks for the update. I’ve flagged the two rota gaps and drafted a cover request to the volunteer pool. I’ll update the event rota once replacements confirm.\n\nBest,\nAvery"
  }
];

const campaigns = {
  "April Newsletter": {
    recipients: "5,842",
    openRate: "42.3%",
    clickRate: "8.7%",
    unsubscribed: "29",
    links: [
      ["Funding clinic registration", "312 clicks"],
      ["Volunteer toolkit", "226 clicks"],
      ["Regional roundtables", "184 clicks"]
    ]
  },
  "Volunteer Digest": {
    recipients: "1,928",
    openRate: "51.8%",
    clickRate: "11.2%",
    unsubscribed: "7",
    links: [
      ["Rota guidance", "146 clicks"],
      ["Training dates", "119 clicks"],
      ["Safeguarding update", "87 clicks"]
    ]
  },
  "Event Roundup": {
    recipients: "4,406",
    openRate: "39.4%",
    clickRate: "7.9%",
    unsubscribed: "18",
    links: [
      ["Finance workshop", "201 clicks"],
      ["Governance masterclass", "172 clicks"],
      ["Member roundtable", "139 clicks"]
    ]
  }
};

const automations = [
  ["Booking form to CRM sync", "Last run 8 minutes ago · 182 records processed", "ok"],
  ["Payment failure watcher", "2 cases detected · suggested replies drafted", "warn"],
  ["Mailchimp audience segment", "Ready for April Newsletter", "ok"],
  ["Volunteer inbox classifier", "1 message needs human review", "warn"],
  ["Website event page checker", "All active booking links reachable", "ok"]
];

let selectedIndex = 0;
let riskOnly = false;

const eventRows = document.querySelector("#eventRows");
const caseTitle = document.querySelector("#caseTitle");
const caseMeta = document.querySelector("#caseMeta");
const caseMessage = document.querySelector("#caseMessage");
const replyText = document.querySelector("#replyText");
const confidenceValue = document.querySelector("#confidenceValue");
const confidenceBar = document.querySelector("#confidenceBar");
const statusNote = document.querySelector("#copilotStatus");

function pillClass(value) {
  if (value === "High") return "coral";
  if (value === "Medium") return "amber";
  if (value === "Low") return "green";
  if (value.includes("reply") || value.includes("CRM")) return "teal";
  return "amber";
}

function renderRows() {
  const rows = riskOnly ? events.filter((item) => item.risk === "High") : events;
  eventRows.innerHTML = rows
    .map((item, visibleIndex) => {
      const sourceIndex = events.indexOf(item);
      return `
        <tr class="${sourceIndex === selectedIndex ? "active-row" : ""}" data-index="${sourceIndex}" tabindex="0">
          <td><strong>${item.event}</strong><small>${item.group}</small></td>
          <td>${item.task}</td>
          <td>${item.contact}</td>
          <td><span class="pill ${pillClass(item.status)}">${item.status}</span></td>
          <td><span class="pill ${pillClass(item.risk)}">${item.risk}</span></td>
          <td>${item.due}</td>
          <td>${item.owner}</td>
        </tr>
      `;
    })
    .join("");

  eventRows.querySelectorAll("tr").forEach((row) => {
    row.addEventListener("click", () => selectCase(Number(row.dataset.index)));
    row.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        selectCase(Number(row.dataset.index));
      }
    });
  });
}

function selectCase(index) {
  selectedIndex = index;
  const item = events[index];
  caseTitle.textContent = `Query from ${item.contact}`;
  caseMeta.textContent = `${item.group} · ${item.event}`;
  caseMessage.textContent = item.message;
  replyText.value = item.reply;
  confidenceValue.textContent = `${item.confidence}%`;
  confidenceBar.style.width = `${item.confidence}%`;
  statusNote.textContent = `Drafted from ${item.type.toLowerCase()} context. Review before sending.`;
  renderRows();
}

function renderCampaign(name) {
  const campaign = campaigns[name];
  document.querySelector("#recipients").textContent = campaign.recipients;
  document.querySelector("#openRate").textContent = campaign.openRate;
  document.querySelector("#clickRate").textContent = campaign.clickRate;
  document.querySelector("#unsubscribed").textContent = campaign.unsubscribed;
  document.querySelector("#topLinks").innerHTML = campaign.links
    .map(([label, clicks]) => `<li><span>${label}</span><strong>${clicks}</strong></li>`)
    .join("");
}

function renderAutomations(auditing = false) {
  document.querySelector("#automationRows").innerHTML = automations
    .map(([name, detail, state]) => {
      const suffix = auditing && state !== "ok" ? " · action plan generated" : "";
      return `
        <article class="automation-row">
          <span class="dot ${state === "warn" ? "warn" : state === "fail" ? "fail" : ""}"></span>
          <div><strong>${name}</strong><small>${detail}${suffix}</small></div>
          <span class="pill ${state === "ok" ? "green" : "amber"}">${state === "ok" ? "Healthy" : "Watch"}</span>
        </article>
      `;
    })
    .join("");
}

document.querySelector("#filterHigh").addEventListener("click", () => {
  riskOnly = true;
  renderRows();
});

document.querySelector("#clearFilters").addEventListener("click", () => {
  riskOnly = false;
  renderRows();
});

document.querySelector("#generateActions").addEventListener("click", () => {
  const item = events[selectedIndex];
  statusNote.textContent = `Generated CRM note, reply draft, and follow-up task for ${item.group}.`;
  replyText.value = `${item.reply}\n\nInternal note: ${item.task}. Owner ${item.owner}; due ${item.due}.`;
});

document.querySelector("#campaignSelect").addEventListener("change", (event) => {
  renderCampaign(event.target.value);
});

document.querySelector("#runAudit").addEventListener("click", () => {
  renderAutomations(true);
});

document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((item) => item.classList.remove("active"));
    tab.classList.add("active");
    document.querySelector(`#${tab.dataset.view === "queue" ? "queue-title" : tab.dataset.view === "inbox" ? "copilot-title" : tab.dataset.view === "newsletter" ? "newsletter-title" : "automation-title"}`).scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  });
});

document.querySelector("#commandInput").addEventListener("keydown", (event) => {
  if (event.key !== "Enter") return;
  const query = event.currentTarget.value.toLowerCase();
  if (query.includes("payment")) selectCase(0);
  if (query.includes("rota") || query.includes("volunteer")) selectCase(4);
  if (query.includes("newsletter")) document.querySelector("[data-view='newsletter']").click();
  event.currentTarget.value = "";
});

renderRows();
selectCase(0);
renderCampaign("April Newsletter");
renderAutomations();
