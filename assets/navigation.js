/* Shared Onyx UI controls are loaded for all content pages. */
(() => {
 if(document.querySelector("script[data-onyx-ui]")||window.OnyxUI)return;
 const s=document.createElement("script");s.src=new URL("ui.js?v=2",document.currentScript.src).href;s.dataset.onyxUi="";s.defer=true;document.head.append(s);
})();
/* Shared settings are loaded on every page, once. */
(() => {
 if(document.querySelector("script[data-onyx-settings]")||window.OnyxSettings)return;
 const s=document.createElement("script");s.src=new URL("settings.js?v=1",document.currentScript.src).href;s.dataset.onyxSettings="";s.async=false;document.head.append(s);
})();
/* Register top-level pages and authored campaign relationships here. The
   shared navigation engine discovers each page’s nested headings automatically. */
(() => {
  const scriptURL = document.currentScript.src;
  const siteRoot = new URL("../", scriptURL);
  const sidebar = document.getElementById("side");
  // Shared header branding: one accessible, clickable logo on all pages.
  const brand = document.querySelector("header .brand");
  if (brand) {
    const home = document.createElement("a");
    home.href = new URL("index.html",siteRoot).href;
    home.setAttribute("aria-label","Deep Reserve: The Age of Onyx — Game overview");
    const logo = document.createElement("img");
    logo.src = new URL("media/deep-reserve-logo.webp",siteRoot).href;
    logo.alt = "Deep Reserve: The Age of Onyx";
    logo.width = 1200;
    logo.height = 229;
    home.appendChild(logo);
    const caption = document.createElement("small");
    caption.textContent = "Game overview · Onyx campaign";
    brand.replaceChildren(home,caption);
  }


  // This catalogue is the single source of truth for site-level navigation.
  // Existing documents and in-page URLs are deliberately preserved.
  const catalogue = [
  {
    "title": "Game design",
    "items": [
      {
        "title": "Overview & player roles",
        "items": [
          {
            "path": "index.html",
            "title": "Game overview",
            "aliases": ""
          },
          {
            "path": "pages/overview-executive.html",
            "title": "Game at a glance",
            "aliases": ""
          },
          {
            "path": "pages/overview-game-identity.html",
            "title": "Design philosophy",
            "aliases": ""
          },
          {
            "path": "pages/overview-game-roles.html",
            "title": "Four playable roles",
            "aliases": "administrator research development security chief engineer engineering operations civilian services"
          },
          {
            "path": "pages/overview-game-setting.html",
            "title": "Setting & frontier",
            "aliases": ""
          }
        ]
      },
      {
        "title": "Game systems",
        "items": [
          {
            "path": "pages/overview-game-scales.html",
            "title": "Regional & local maps",
            "aliases": ""
          },
          {
            "path": "pages/overview-game-loop.html",
            "title": "Core gameplay loop",
            "aliases": ""
          },
          {
            "path": "pages/overview-game-environment.html",
            "title": "Environmental simulation",
            "aliases": "weather temperature wind pollution"
          },
          {
            "path": "pages/overview-game-economy.html",
            "title": "Economy, mining & logistics",
            "aliases": "harvester refinery resources chief engineer mining construction maintenance staffing"
          },
          {
            "path": "pages/overview-game-science.html",
            "title": "Research & discovery",
            "aliases": ""
          },
          {
            "path": "pages/overview-game-citizens.html",
            "title": "People & settlements",
            "aliases": "population civilians families children employees workforce hiring recruitment staffing shifts accommodation family reunification terraforming"
          },
          {
            "title": "Combat mechanics",
            "items": [
              {
                "path": "pages/overview-game-combat.html",
                "title": "Combat & security",
                "aliases": "tactics tactical control strategy skirmish"
              },
              {
                "path": "pages/overview-combat-movement-cover.html",
                "title": "Movement recovery, posture & cover",
                "aliases": "accuracy aiming stability movement recovery hunker down defensive posture directional cover line of sight stutter stepping kiting manual automation"
              },
              {
                "path": "pages/overview-combat-doctrines.html",
                "title": "Mobile HQ & Citadel combat doctrines",
                "aliases": "fleet warfare expeditionary modular attachments configuration conversion variants carrier bastion arsenal tender disruption orbital strike ion cannon force field forcefield shield Vantage polyhedral translucent dock docking undocked construction repair medical power drones pillboxes compatibility permanent reversible salvage balance revisit provisional accepted"
              }
            ]
          },
          {
            "path": "pages/overview-game-stakeholders.html",
            "title": "Stakeholders, rights & consequences",
            "aliases": ""
          },
          {
            "path": "pages/overview-game-modes.html",
            "title": "Game modes & multiplayer",
            "aliases": ""
          }
        ]
      }
    ]
  },
  {
    "title": "Onyx · planet & life",
    "items": [
      {
        "title": "Planet & atmosphere",
        "items": [
          {
            "path": "pages/onyx.html",
            "title": "Planet overview",
            "aliases": ""
          },
          {
            "path": "pages/onyx-executive.html",
            "title": "Planet at a glance",
            "aliases": ""
          },
          {
            "path": "pages/onyx-origin.html",
            "title": "Planetary origin",
            "aliases": ""
          },
          {
            "path": "pages/onyx-layers.html",
            "title": "Atmospheric atlas & vertical layers",
            "aliases": "pressure temperature lightning gravity altitude clouds"
          },
          {
            "path": "pages/onyx-chemistry.html",
            "title": "Atmospheric chemistry & sky colors",
            "aliases": "molecular models aurora"
          }
        ]
      },
      {
        "title": "Geography & resources",
        "items": [
          {
            "path": "pages/geography.html",
            "title": "Geography overview",
            "aliases": ""
          },
          {
            "path": "pages/onyx-aeroliths.html",
            "title": "Floating islands & aeroliths",
            "aliases": "lattice buoyancy"
          },
          {
            "path": "pages/geography-brine-pools.html",
            "title": "Brine pools",
            "aliases": ""
          },
          {
            "path": "pages/onyx-resources.html",
            "title": "Mineral deposits & resources",
            "aliases": ""
          }
        ]
      },
      {
        "title": "Ecology & fauna",
        "items": [
          {
            "path": "pages/fauna.html",
            "title": "Fauna overview",
            "aliases": ""
          },
          {
            "path": "pages/fauna-veil-drifters.html",
            "title": "Veil Drifters",
            "aliases": ""
          },
          {
            "path": "pages/fauna-brine-leech.html",
            "title": "Brine Leech",
            "aliases": ""
          },
          {
            "path": "pages/fauna-whorl-grazer.html",
            "title": "Whorl Grazer",
            "aliases": ""
          },
          {
            "path": "pages/onyx-luminescence.html",
            "title": "Bioluminescence & native life",
            "aliases": "luminous biosphere lumenveil"
          }
        ]
      },
      {
        "title": "Terraforming & science",
        "items": [
          {
            "path": "pages/onyx-mechanics.html",
            "title": "Operations & terraforming",
            "aliases": ""
          },
          {
            "path": "pages/world-onyx.html",
            "title": "Deep conduits & terraforming",
            "aliases": ""
          },
          {
            "path": "pages/onyx-sources.html",
            "title": "Planetary science references",
            "aliases": ""
          }
        ]
      }
    ]
  },
  {
    "title": "Technology & equipment",
    "items": [
      {
        "path": "pages/technology.html",
        "title": "Technology overview",
        "aliases": ""
      },
      {
        "title": "Suits & personal equipment",
        "items": [
          {
            "path": "pages/technology-suits.html",
            "title": "Environmental protection suits (EPS)",
            "aliases": "space suits armor science suit outrider security vanguard"
          },
          {
            "path": "pages/technology-suits.html#science-suit",
            "title": "Science field suit",
            "aliases": "research civilian"
          },
          {
            "path": "pages/technology-suits.html#outrider-suit",
            "title": "Outrider suit",
            "aliases": "vanguard security armor rescue tactical environmental suit OTES"
          },
          {
            "path": "pages/onyx-equipment.html",
            "title": "Personnel & field equipment",
            "aliases": "industrial EPS aerostat deep vehicle"
          }
        ]
      },
      {
        "title": "Buildings, vehicles & infrastructure",
        "items": [
          {
            "path": "pages/technology-mobility.html",
            "title": "Mobile HQ, Citadel & expedition systems",
            "aliases": "settlement base docking vehicles"
          },
          {
            "path": "pages/technology-construction.html",
            "title": "Robotic construction",
            "aliases": "rail welder scaffolding"
          },
          {
            "path": "pages/technology-power.html",
            "title": "Power & cables",
            "aliases": "electricity distribution anchors"
          }
        ]
      },
      {
        "title": "Materials, repair & development",
        "items": [
          {
            "path": "pages/technology-materials.html",
            "title": "Peryn™ structural composites",
            "aliases": "polymer plastic armor"
          },
          {
            "path": "pages/technology-performance.html",
            "title": "Strength & durability",
            "aliases": ""
          },
          {
            "path": "pages/technology-maintenance.html",
            "title": "Damage, repair & reuse",
            "aliases": ""
          },
          {
            "path": "pages/technology-development.html",
            "title": "Technology development",
            "aliases": ""
          },
          {
            "path": "pages/technology-research.html",
            "title": "Engineering references",
            "aliases": ""
          }
        ]
      }
    ]
  },
  {
    "title": "Story & characters",
    "items": [
      {
        "title": "World & narrative",
        "items": [
          {
            "path": "pages/world-premise.html",
            "title": "Premise & historical scope",
            "aliases": ""
          },
          {
            "path": "pages/world-narration.html",
            "title": "Opening narrative & letters",
            "aliases": ""
          },
          {
            "path": "pages/world-philosophy.html",
            "title": "Varden’s philosophy",
            "aliases": ""
          },
          {
            "path": "pages/world-worldstate.html",
            "title": "World state, economy & agency",
            "aliases": ""
          },
          {
            "path": "pages/world-relationships.html",
            "title": "Hidden stakeholder relationships",
            "aliases": ""
          }
        ]
      },
      {
        "title": "Characters & factions",
        "items": [
          {
            "path": "pages/characters.html",
            "title": "Character overview",
            "aliases": ""
          },
          {
            "path": "pages/characters-elias-varden.html",
            "title": "Elias Varden",
            "aliases": ""
          },
          {
            "path": "pages/characters-the-independent-landowner.html",
            "title": "The Independent Landowner",
            "aliases": ""
          },
          {
            "path": "pages/characters-deep-reserve-administrator.html",
            "title": "Deep Reserve Administrator",
            "aliases": ""
          },
          {
            "path": "pages/characters-r-d-director.html",
            "title": "R&D Director",
            "aliases": ""
          },
          {
            "path": "pages/characters-security-advisor.html",
            "title": "Security Advisor",
            "aliases": ""
          },
          {
            "path": "pages/characters-chief-engineer.html",
            "title": "Chief Engineer",
            "aliases": ""
          },
          {
            "path": "pages/characters-government-representative.html",
            "title": "Government Representative",
            "aliases": ""
          },
          {
            "path": "pages/characters-independent-research-institution.html",
            "title": "Independent Research Institution",
            "aliases": ""
          },
          {
            "path": "pages/characters-conservation-and-scientific-groups.html",
            "title": "Conservation and scientific groups",
            "aliases": ""
          }
        ]
      }
    ]
  },
  {
    "title": "Campaign",
    "items": [
      {
        "path": "pages/campaign.html",
        "title": "Campaign overview",
        "aliases": ""
      },
      {
        "path": "pages/campaign-structure.html",
        "title": "Campaign structure",
        "aliases": ""
      },
      {
        "path": "pages/campaign-chapters.html",
        "title": "Chapter index",
        "aliases": ""
      },
      {
        "path": "pages/world-architecture.html",
        "title": "Campaign architecture",
        "aliases": ""
      },
      {
        "path": "pages/world-canon.html",
        "title": "Canon & simulated consequences",
        "aliases": ""
      },
      {
        "title": "Chapters & missions",
        "items": [
          {
            "title": "Chapter 1 · A Foothold on Onyx",
            "items": [
              {
                "path": "pages/chapter-1.html",
                "title": "Chapter 1 overview",
                "aliases": "Winter · 01–10"
              },
              {
                "path": "pages/mission-01.html",
                "title": "First Light",
                "number": "01",
                "color": "#7ab9c4"
              },
              {
                "path": "pages/mission-02.html",
                "title": "Whiteout",
                "number": "02",
                "color": "#ce7866"
              },
              {
                "path": "pages/mission-03.html",
                "title": "Something in the Snow",
                "number": "03",
                "color": "#ce7866"
              },
              {
                "path": "pages/mission-04.html",
                "title": "A Breath of Onyx",
                "number": "04",
                "color": "#7ab9c4"
              },
              {
                "path": "pages/mission-05.html",
                "title": "The First Foothold",
                "number": "05",
                "color": "#d4a94f"
              },
              {
                "path": "pages/mission-06.html",
                "title": "A Private Discovery",
                "number": "06",
                "color": "#d4a94f"
              },
              {
                "path": "pages/mission-07.html",
                "title": "Beneath the Snow",
                "number": "07",
                "color": "#7ab9c4"
              },
              {
                "path": "pages/mission-08.html",
                "title": "Proof of Concept",
                "number": "08",
                "color": "#7ab9c4"
              },
              {
                "path": "pages/mission-09.html",
                "title": "A Commercial Interest",
                "number": "09",
                "color": "#d4a94f"
              },
              {
                "path": "pages/mission-10.html",
                "title": "Winter Quarters",
                "number": "10",
                "color": "#85b47d"
              }
            ]
          },
          {
            "title": "Chapter 2 · The Thaw",
            "items": [
              {
                "path": "pages/chapter-2.html",
                "title": "Chapter 2 overview",
                "aliases": "Early spring · 11–16"
              },
              {
                "label": "B1 · Route A"
              },
              {
                "path": "pages/mission-11a.html",
                "title": "A Shared Future",
                "number": "11A",
                "color": "#85b47d"
              },
              {
                "path": "pages/mission-12a.html",
                "title": "Mutual Obligations",
                "number": "12A",
                "color": "#d4a94f"
              },
              {
                "label": "B1 · Route B"
              },
              {
                "path": "pages/mission-11b.html",
                "title": "Beyond the Outpost",
                "number": "11B",
                "color": "#85b47d"
              },
              {
                "path": "pages/mission-12b.html",
                "title": "The Supply Route",
                "number": "12B",
                "color": "#ce7866"
              },
              {
                "path": "pages/mission-13.html",
                "title": "An Unexpected Reaction",
                "number": "13",
                "color": "#7ab9c4"
              },
              {
                "path": "pages/mission-14.html",
                "title": "Seasonal Chemistry",
                "number": "14",
                "color": "#7ab9c4"
              },
              {
                "label": "B2 · Route A"
              },
              {
                "path": "pages/mission-15a.html",
                "title": "Terms of Delivery",
                "number": "15A",
                "color": "#d4a94f"
              },
              {
                "path": "pages/mission-16a.html",
                "title": "The Freight Corridor",
                "number": "16A",
                "color": "#ce7866"
              },
              {
                "label": "B2 · Route B"
              },
              {
                "path": "pages/mission-15b.html",
                "title": "Experimental Production",
                "number": "15B",
                "color": "#7ab9c4"
              },
              {
                "path": "pages/mission-16b.html",
                "title": "Commercial Scale",
                "number": "16B",
                "color": "#d4a94f"
              }
            ]
          },
          {
            "title": "Chapter 3 · The Opening Frontier",
            "items": [
              {
                "path": "pages/chapter-3.html",
                "title": "Chapter 3 overview",
                "aliases": "Late spring · 17–22"
              },
              {
                "path": "pages/mission-17.html",
                "title": "New Arrivals",
                "number": "17",
                "color": "#d4a94f"
              },
              {
                "path": "pages/mission-18.html",
                "title": "The Habitable Frontier",
                "number": "18",
                "color": "#85b47d"
              },
              {
                "path": "pages/mission-19.html",
                "title": "A Place on the Map",
                "number": "19",
                "color": "#d4a94f"
              },
              {
                "path": "pages/mission-20.html",
                "title": "Competing Claims",
                "number": "20",
                "color": "#d4a94f"
              },
              {
                "label": "B3 · Route A"
              },
              {
                "path": "pages/mission-21a.html",
                "title": "Public Commitments",
                "number": "21A",
                "color": "#d4a94f"
              },
              {
                "path": "pages/mission-22a.html",
                "title": "Recognized Rights",
                "number": "22A",
                "color": "#d4a94f"
              },
              {
                "label": "B3 · Route B"
              },
              {
                "path": "pages/mission-21b.html",
                "title": "Contested Property",
                "number": "21B",
                "color": "#ce7866"
              },
              {
                "path": "pages/mission-22b.html",
                "title": "Maintaining Operations",
                "number": "22B",
                "color": "#ce7866"
              }
            ]
          },
          {
            "title": "Chapter 4 · The Heat of Industry",
            "items": [
              {
                "path": "pages/chapter-4.html",
                "title": "Chapter 4 overview",
                "aliases": "Summer · 23–28"
              },
              {
                "path": "pages/mission-23.html",
                "title": "The Changing Ground",
                "number": "23",
                "color": "#7ab9c4"
              },
              {
                "path": "pages/mission-24.html",
                "title": "A Living Frontier",
                "number": "24",
                "color": "#7ab9c4"
              },
              {
                "path": "pages/mission-25.html",
                "title": "Downwind",
                "number": "25",
                "color": "#85b47d"
              },
              {
                "path": "pages/mission-26.html",
                "title": "The Summer Rains",
                "number": "26",
                "color": "#85b47d"
              },
              {
                "label": "B4 · Route A"
              },
              {
                "path": "pages/mission-27a.html",
                "title": "The Cost of Recovery",
                "number": "27A",
                "color": "#d4a94f"
              },
              {
                "path": "pages/mission-28a.html",
                "title": "A Community Preserved",
                "number": "28A",
                "color": "#85b47d"
              },
              {
                "label": "B4 · Route B"
              },
              {
                "path": "pages/mission-27b.html",
                "title": "The Withdrawal",
                "number": "27B",
                "color": "#ce7866"
              },
              {
                "path": "pages/mission-28b.html",
                "title": "Higher Ground",
                "number": "28B",
                "color": "#85b47d"
              }
            ]
          },
          {
            "title": "Chapter 5 · Interests Beyond Commerce",
            "items": [
              {
                "path": "pages/chapter-5.html",
                "title": "Chapter 5 overview",
                "aliases": "Early autumn · 29–34"
              },
              {
                "path": "pages/mission-29.html",
                "title": "Before the Settlements",
                "number": "29",
                "color": "#7ab9c4"
              },
              {
                "path": "pages/mission-30.html",
                "title": "The Deep Network",
                "number": "30",
                "color": "#7ab9c4"
              },
              {
                "path": "pages/mission-31.html",
                "title": "A Network of Interests",
                "number": "31",
                "color": "#d4a94f"
              },
              {
                "path": "pages/mission-32.html",
                "title": "The Proposal",
                "number": "32",
                "color": "#d4a94f"
              },
              {
                "label": "B5 · Route A"
              },
              {
                "path": "pages/mission-33a.html",
                "title": "Founding Interests",
                "number": "33A",
                "color": "#d4a94f"
              },
              {
                "path": "pages/mission-34a.html",
                "title": "A Common Responsibility",
                "number": "34A",
                "color": "#ce7866"
              },
              {
                "label": "B5 · Route B"
              },
              {
                "path": "pages/mission-33b.html",
                "title": "Our Own Position",
                "number": "33B",
                "color": "#d4a94f"
              },
              {
                "path": "pages/mission-34b.html",
                "title": "Independent Interests",
                "number": "34B",
                "color": "#ce7866"
              }
            ]
          },
          {
            "title": "Chapter 6 · A Permanent Presence",
            "items": [
              {
                "path": "pages/chapter-6.html",
                "title": "Chapter 6 overview",
                "aliases": "Late autumn · 35–40"
              },
              {
                "path": "pages/mission-35.html",
                "title": "The People Who Stayed",
                "number": "35",
                "color": "#d4a94f"
              },
              {
                "path": "pages/mission-36.html",
                "title": "A Permanent Community",
                "number": "36",
                "color": "#85b47d"
              },
              {
                "path": "pages/mission-37.html",
                "title": "The Territories Between",
                "number": "37",
                "color": "#ce7866"
              },
              {
                "path": "pages/mission-38.html",
                "title": "The Next Generation",
                "number": "38",
                "color": "#7ab9c4"
              },
              {
                "path": "pages/mission-39.html",
                "title": "The Regional Charter",
                "number": "39",
                "color": "#d4a94f"
              },
              {
                "path": "pages/mission-40.html",
                "title": "Deep Reserve",
                "number": "40",
                "color": "#d4a94f"
              }
            ]
          }
        ]
      },
      {
        "title": "Choices & branches",
        "items": [
          {
            "path": "pages/branches.html",
            "title": "Branching paths overview",
            "aliases": ""
          },
          {
            "path": "pages/branches-b1-the-settlement-question.html",
            "title": "B1 · The settlement question",
            "aliases": ""
          },
          {
            "path": "pages/branches-b2-purchasing-or-producing.html",
            "title": "B2 · Purchasing or producing",
            "aliases": ""
          },
          {
            "path": "pages/branches-b3-recognition-or-opposition.html",
            "title": "B3 · Recognition or opposition",
            "aliases": ""
          },
          {
            "path": "pages/branches-b4-preserve-or-relocate.html",
            "title": "B4 · Preserve or relocate",
            "aliases": ""
          },
          {
            "path": "pages/branches-b5-the-political-question.html",
            "title": "B5 · The political question",
            "aliases": ""
          }
        ]
      },
      {
        "path": "pages/world-ending.html",
        "title": "Ending & sequel continuity",
        "aliases": ""
      }
    ]
  }
];
  const current=document.body.dataset.page || "index.html";
  const PAGE_REVISION="responsive-2";
  try{const clean=new URL(location.href);if(clean.searchParams.has("__onyx_nav")){clean.searchParams.delete("__onyx_nav");history.replaceState(history.state,"",clean.href);}}catch{}
  const navKey="deep-reserve-nav-v4:"+siteRoot.href;
  const navState=new Set();
  const headingLinks=new Map();
  const pageLinks=new Map();
  const records=[];
  try{for(const key of JSON.parse(sessionStorage.getItem(navKey)||"[]"))navState.add(key);}catch{}
  sidebar.replaceChildren();
  const node = (tag,cls,content) => {const el=document.createElement(tag);if(cls)el.className=cls;if(content!==undefined)el.textContent=content;return el;};
  const directBranches = parent => [...parent.children].filter(el=>el.matches("details[data-nav-key]"));
  const managed = el => el?.matches?.("details[data-nav-key]");
  const slug = title => title.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"section";

  /* The HTML heading outline is the source of truth. Existing section IDs
     take precedence; headings without IDs receive deterministic anchors.
     Exclude UI-component/internal headings and hero subtitles, not content. */
  /*
   * The global catalogue owns page links. The local TOC is intentionally
   * editorial: authors opt in only substantial scroll destinations with
   * data-nav-section on a heading or on its enclosing named section.
   * All previously generated anchors still exist for incoming URLs, but
   * summary cards, bullet groups, small headings and component labels do not
   * automatically get sidebar buttons.
   */
  function discoverSections(doc){
    const main=doc.querySelector("main");if(!main)return [];
    const used=new Set([...doc.querySelectorAll("[id]")].map(el=>el.id)),root=[];
    for(const heading of main.querySelectorAll("h2,h3,h4,h5,h6")){
      const section=heading.closest("section"),first=section?.querySelector("h1,h2,h3,h4,h5,h6");
      const optedIn=heading.hasAttribute("data-nav-section")||(section?.hasAttribute("data-nav-section")&&first===heading);
      const ignored=heading.closest("nav,aside,dialog,header,footer,[data-nav-ignore],[data-onyx-atlas],.hero,.game-hero,.tech-hero");
      if(ignored&&!optedIn)continue;
      // Preserve the previous automatic-anchor algorithm even for headings
      // which are not displayed in the navigation.
      const sectionTarget=section&&first===heading&&section.id&&!section.hasAttribute("data-page-body")?section:null;
      const target=sectionTarget||heading;
      const title=(heading.dataset.navTitle||(sectionTarget?.dataset.navTitle)||heading.textContent).trim().replace(/\s+/g," ");
      if(!title)continue;
      if(!target.id){let id="nav-"+slug(title),n=2;while(used.has(id))id="nav-"+slug(title)+"-"+n++;target.id=id;used.add(id);target.classList.add("nav-auto-anchor");}
      if(optedIn)root.push({id:target.id,title,level:Number(heading.tagName.slice(1)),children:[],element:target});
    }
    return root;
  }
  const catalogueAnchors=new Set();
  function registerAnchors(entries){for(const entry of entries){if(entry.path?.startsWith(current+"#"))catalogueAnchors.add(entry.path.split("#")[1]);if(entry.items)registerAnchors(entry.items);}}
  registerAnchors(catalogue);
  const localOutline=discoverSections(document).filter(item=>!catalogueAnchors.has(item.id));
  const localItems=localOutline;
  const disclosureStates=new WeakMap();
  let animateNavigation=false;
  const motionQuery=matchMedia("(prefers-reduced-motion: reduce)");
  const reduceMotion=()=>window.OnyxSettings?.reduced()??motionQuery.matches;
  const expanded=d=>d.dataset.navExpanded==="true";
  const animateNow=()=>animateNavigation&&!reduceMotion();
  function assignBranch(details,key){
    details.dataset.navKey=key;details.removeAttribute("name");
    const summary=details.querySelector(":scope > summary");
    const content=details.querySelector(":scope > .missionlist");
    const shell=node("div","nav-disclosure"),clip=node("div","nav-disclosure-clip");
    content.before(shell);shell.append(clip);clip.append(content);
    const initial=details.open;
    details.dataset.navExpanded=String(initial);
    summary.setAttribute("aria-expanded",String(initial));shell.inert=!initial;
    const state={summary,shell,timer:0};disclosureStates.set(details,state);
    shell.addEventListener("transitionend",e=>{
      if(e.target===shell&&e.propertyName==="grid-template-rows"&&!expanded(details))finishClose(details);
    });
  }
  function finishClose(details){
    const state=disclosureStates.get(details);if(!state||expanded(details))return;
    clearTimeout(state.timer);state.timer=0;details.open=false;
  }
  function setBranch(details,on){
    if(!managed(details))return;
    const state=disclosureStates.get(details);if(!state||expanded(details)===on)return;
    clearTimeout(state.timer);state.timer=0;
    if(on){
      if(!details.open){
        details.open=true;
        // Establish the collapsed geometry before entering; prevents first-open
        // flashes and works with Safari's native details content box.
        if(animateNow())state.shell.getBoundingClientRect();
      }
      details.dataset.navExpanded="true";
      state.summary.setAttribute("aria-expanded","true");state.shell.inert=false;

    }else{
      if(state.shell.contains(document.activeElement))state.summary.focus({preventScroll:true});
      details.dataset.navExpanded="false";
      state.summary.setAttribute("aria-expanded","false");state.shell.inert=true;
      if(animateNow()&&details.open)state.timer=setTimeout(()=>finishClose(details),440);
      else finishClose(details);
    }
    if(animateNavigation)saveState();
  }
  function closePeers(details){
    for(const peer of directBranches(details.parentElement))if(peer!==details&&expanded(peer))setBranch(peer,false);
  }
  function openBranch(details){if(!managed(details))return;closePeers(details);setBranch(details,true);}
  function toggleBranch(details){if(expanded(details))setBranch(details,false);else openBranch(details);}
  function reveal(el){
    const parents=[];for(let d=el.closest("details[data-nav-key]");d;d=d.parentElement.closest("details[data-nav-key]"))parents.unshift(d);
    for(const d of parents)openBranch(d);
  }
  function saveState(){
    try{sessionStorage.setItem(navKey,JSON.stringify([...sidebar.querySelectorAll('details[data-nav-key][data-nav-expanded="true"]')].map(d=>d.dataset.navKey)));}catch{}
  }

  const makeLink=(path,title,cls="navbtn")=>{
    const link=node("a",cls,title);
    link.href=new URL(path,siteRoot).href;
    link.dataset.link=path.split("#")[0];
    if(path.includes("#"))link.dataset.section=path.split("#")[1];
    return link;
  };
  function addCard(parent,entry,ancestors){
    if(entry.label){parent.append(node("div","branch-name",entry.label));return;}
    if(entry.items){
      const branch=node("details","chapter nav-catalogue-group");
      const summary=node("summary");
      summary.append(node("span","nav-group-label",entry.title));
      const children=node("div","missionlist nav-catalogue-list");
      branch.append(summary,children);parent.append(branch);
      assignBranch(branch,"group:"+ancestors.concat(entry.title).join("/"));
      entry.items.forEach(child=>addCard(children,child,ancestors.concat(entry.title)));
      return;
    }
    const link=makeLink(entry.path,entry.title);
    if(entry.number){
      link.prepend(node("span","num",entry.number));
      const dot=node("span","role-dot");dot.style.background=entry.color;dot.setAttribute("aria-hidden","true");link.insertBefore(dot,link.childNodes[1]);
      const role={"#d4a94f":"Administrator","#7ab9c4":"Research & Development","#ce7866":"Security Advisor","#85b47d":"Chief Engineer"}[entry.color];
      if(role){link.title=role;link.setAttribute("aria-label",entry.number+" "+entry.title+" · "+role);}
    }
    parent.append(link);
    records.push({...entry,ancestors,link});
    if(!entry.path.includes("#"))pageLinks.set(entry.path,link);
  }
  const finder=node("div","nav-finder");
  const search=node("input","nav-search");search.type="search";search.placeholder="Find a page…";search.setAttribute("aria-label","Find a page");search.setAttribute("autocomplete","off");
  const resultList=node("div","nav-search-results");resultList.hidden=true;resultList.setAttribute("aria-live","polite");
  finder.append(search,resultList);sidebar.append(finder);
  const globalNav=node("nav","nav-catalogue");globalNav.setAttribute("aria-label","Browse by subject");sidebar.append(globalNav);
  const home=makeLink("index.html","Home","navbtn nav-home");globalNav.append(home);
  catalogue.forEach(group=>addCard(globalNav,group,[]));

  // Local headings are separate from global page navigation. This prevents
  // cards and detailed technical report headings from burying other pages.
  const localNav=node("nav","nav-local");localNav.setAttribute("aria-label","On this page");
  if(localOutline.length){
    const localBranch=node("details","chapter nav-local-branch"),sum=node("summary"),list=node("div","missionlist nav-local-list");
    sum.append(node("span","nav-group-label","On this page"));localBranch.append(sum,list);localNav.append(localBranch);sidebar.append(localNav);assignBranch(localBranch,"local:"+current);
    function appendHeadings(items,parent,depth=0){
      for(const item of items){
        const href=new URL(current,siteRoot);href.hash=item.id;
        const a=node("a","navbtn nav-section-link",item.title);a.href=href.href;a.dataset.section=item.id;a.dataset.sectionPage=current;
        a.style.setProperty("--heading-depth",String(Math.min(depth,2)));parent.append(a);headingLinks.set(item.id,a);
        appendHeadings(item.children,parent,depth+1);
      }
    }
    appendHeadings(localOutline,list);
    // Keep this compact by default; a direct section URL opens its contents.
    if(location.hash||navState.has("local:"+current))setBranch(localBranch,true);
  }
  const roleKey=node("details","chapter nav-role-legend");
  const legendSummary=node("summary");legendSummary.append(node("span","nav-group-label","Campaign role colors"));
  const legendList=node("div","missionlist");
  for(const [name,color] of [["Administrator","#d4a94f"],["Research & Development","#7ab9c4"],["Security Advisor","#ce7866"],["Chief Engineer","#85b47d"]]){
    const line=node("div","nav-role-line",name),dot=node("span","role-dot");dot.style.background=color;line.prepend(dot);legendList.append(line);
  }
  roleKey.append(legendSummary,legendList);sidebar.append(roleKey);assignBranch(roleKey,"role-legend");
  if(navState.has("role-legend"))setBranch(roleKey,true);

  // A page's active category always wins over previous accordion state.
  const currentLink=pageLinks.get(current);
  if(current==="index.html"){home.classList.add("active");home.setAttribute("aria-current","page");}
  if(currentLink){
    currentLink.classList.add("active");currentLink.setAttribute("aria-current","page");
    if(current!=="index.html")reveal(currentLink);
  }
  if(current==="index.html")for(const d of globalNav.querySelectorAll("details[data-nav-key]"))if(navState.has(d.dataset.navKey))openBranch(d);
  const currentRecord=records.find(r=>r.path===current);
  const categoryHubs={"Game design":"index.html","Onyx · planet & life":"pages/onyx.html","Technology & equipment":"pages/technology.html","Story & characters":"pages/characters.html","Campaign":"pages/campaign.html"};
  const main=document.querySelector("main");
  if(currentRecord&&main&&current!=="index.html"){
    const crumb=node("nav","crumb nav-breadcrumb");crumb.setAttribute("aria-label","Breadcrumb");crumb.dataset.navIgnore="";
    const root=node("a",null,"Home");root.href=new URL("index.html",siteRoot).href;crumb.append(root);
    const group=currentRecord.ancestors[0],hub=categoryHubs[group];
    for(const [i,label] of currentRecord.ancestors.entries()){
      crumb.append(node("span","nav-crumb-separator","/"));
      if(i===0&&hub&&hub!==current){const a=node("a",null,label);a.href=new URL(hub,siteRoot).href;crumb.append(a);}
      else crumb.append(node("span",null,label));
    }
    crumb.append(node("span","nav-crumb-separator","/"),node("span","nav-crumb-current",currentRecord.title));crumb.lastChild.setAttribute("aria-current","page");
    const existing=main.querySelector(":scope > .crumb");if(existing)existing.replaceWith(crumb);else main.prepend(crumb);
  }
  function normalized(str){return str.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();}
  const searchable=records.map(r=>({...r,hay:normalized([r.title,r.aliases||"",r.number||"",...r.ancestors].join(" ")),normalizedTitle:normalized(r.title)}));
  function find(){
    const q=normalized(search.value),tokens=q.split(" ").filter(Boolean);
    resultList.replaceChildren();globalNav.hidden=!!tokens.length;localNav.hidden=!!tokens.length;roleKey.hidden=!!tokens.length;resultList.hidden=!tokens.length;
    if(!tokens.length)return;
    const matches=searchable.filter(r=>tokens.every(t=>r.hay.includes(t))).sort((a,b)=>{
      const score=r=>r.normalizedTitle===q?0:r.normalizedTitle.startsWith(q)?1:r.normalizedTitle.includes(q)?2:tokens.every(t=>r.normalizedTitle.includes(t))?3:4;
      return score(a)-score(b)||a.title.localeCompare(b.title);
    });
    resultList.append(node("div","nav-search-count",matches.length?matches.length+" matching "+(matches.length===1?"page":"pages"):"No matching pages"));
    for(const r of matches){
      const a=makeLink(r.path,r.number?r.number+" · "+r.title:r.title,"navbtn nav-search-result");
      a.append(node("small","nav-search-context",r.ancestors.join(" / ")));resultList.append(a);
    }
  }
  search.addEventListener("input",find);
  search.addEventListener("keydown",e=>{
    if(e.key==="Escape"){search.value="";find();}
    if(e.key==="Enter"){const first=resultList.querySelector("a");if(first){e.preventDefault();first.click();}}
  });
  function highlightHash(){
    let hash="";try{hash=decodeURIComponent(location.hash.slice(1));}catch{}
    for(const r of records)if(r.path.includes("#")){
      const [page,id]=r.path.split("#"),active=page===current&&id===hash;
      r.link.classList.toggle("active",active);if(active)r.link.setAttribute("aria-current","location");else r.link.removeAttribute("aria-current");
    }
    if(hash&&headingLinks.has(hash))reveal(headingLinks.get(hash));
  }
  let queued=false;
  function updateSection(){
    queued=false;if(!localItems.length)return;
    const threshold=(document.querySelector("header")?.getBoundingClientRect().height||0)+28;
    let active=localItems[0]?.id;
    for(const item of localItems)if(item.element.getBoundingClientRect().top<=threshold)active=item.id;
    if(window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-2)active=localItems.at(-1)?.id;
    for(const [id,link] of headingLinks){const selected=id===active;link.classList.toggle("active",selected);if(selected)link.setAttribute("aria-current","location");else link.removeAttribute("aria-current");}
  }
  function refreshSection(){if(!queued){queued=true;requestAnimationFrame(updateSection);}}
  highlightHash();refreshSection();saveState();
  requestAnimationFrame(()=>{animateNavigation=true;sidebar.classList.add("nav-motion-ready");});
  const settleReducedMotion=()=>{if(reduceMotion())for(const d of sidebar.querySelectorAll('details[data-nav-key][data-nav-expanded="false"][open]'))finishClose(d);};
  motionQuery.addEventListener("change",settleReducedMotion);window.addEventListener("onyx:settings",settleReducedMotion);
  window.addEventListener("scroll",refreshSection,{passive:true});window.addEventListener("resize",refreshSection);
  window.addEventListener("hashchange",()=>{highlightHash();refreshSection();});
  window.addEventListener("load",()=>{refreshSection();const id=location.hash.slice(1),target=id&&document.getElementById(id);if(id.startsWith("nav-")&&target&&performance.getEntriesByType("navigation")[0]?.type==="navigate"&&Math.abs(target.getBoundingClientRect().top)>window.innerHeight)target.scrollIntoView({block:"start"});},{once:true});
  let intent=0;
  const plainActivation=e=>e.button===0&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey;
  // Keep the tablet/phone disclosure synchronized with the shared stylesheet.
  const mobileNav=document.getElementById("mobileNav"),narrow=matchMedia("(max-width:1024px)");
  function setMobileNav(open){
    const isOpen=Boolean(narrow.matches&&open);
    sidebar.classList.toggle("hide-mobile",narrow.matches&&!isOpen);
    if(mobileNav){
      mobileNav.setAttribute("aria-expanded",String(!narrow.matches||isOpen));
      mobileNav.textContent=isOpen?"Close navigation":"Navigation";
    }
  }
  setMobileNav(false);
  narrow.addEventListener("change",()=>setMobileNav(false));
  mobileNav?.addEventListener("click",()=>setMobileNav(sidebar.classList.contains("hide-mobile")));
  document.addEventListener("keydown",e=>{
    if(e.key==="Escape"&&narrow.matches&&!sidebar.classList.contains("hide-mobile")){
      setMobileNav(false);mobileNav?.focus({preventScroll:true});
    }
  });
  sidebar.addEventListener("click",e=>{
    const summary=e.target.closest("summary"),link=e.target.closest("a[href]");
    if(!link){if(managed(summary?.parentElement)){e.preventDefault();toggleBranch(summary.parentElement);}return;}
    if(!plainActivation(e)||link.hasAttribute("download")||(link.target&&link.target!=="_self"))return;
    const url=new URL(link.href,location.href);
    const canon=p=>p.replace(/\/index\.html$/,"/");
    const same=canon(url.pathname)===canon(location.pathname);
    if(same&&url.hash){if(narrow.matches)setMobileNav(false);return;}
    if(same&&!url.hash&&!location.hash){e.preventDefault();if(narrow.matches)setMobileNav(false);window.scrollTo({top:0,behavior:reduceMotion()?"instant":"smooth"});return;}
    e.preventDefault();const token=++intent;
    const dest=pageLinks.get(link.dataset.link);if(dest)reveal(dest);
    document.body.classList.add("nav-page-leaving");
    const go=()=>{if(token!==intent)return;url.searchParams.set("__onyx_nav",PAGE_REVISION);location.assign(url.href);};
    if(animateNow())setTimeout(go,380);else go();
  });
  window.addEventListener("pageshow",e=>{if(e.persisted){intent++;document.body.classList.remove("nav-page-leaving");refreshSection();}});
  // Single-header reference tables reflow into labeled rows on small screens.
  // Preserve native tabular relationships, and keep complex/interactive tables
  // in their own scroll region. A spanning body cell receives all its labels.
  const mainTables=document.querySelectorAll("main table");
  for(const table of mainTables){
    let wrap=table.closest(".geo-table-wrap,.suit-table-wrap,.settlement-table,.design-table-wrap,.dr-table-region");
    if(!wrap){
      wrap=node("div","dr-table-region");table.before(wrap);wrap.append(table);
    }
    wrap.tabIndex=0;wrap.setAttribute("role","region");
    if(!wrap.hasAttribute("aria-label"))wrap.setAttribute("aria-label","Reference table");
    if(table.classList.contains("chemistry-table"))continue;
    const header=table.tHead;
    const bodies=[...table.tBodies];
    if(!header||header.rows.length!==1||!bodies.length||table.querySelector("[rowspan]:not([rowspan='1'])"))continue;
    const headings=[...header.rows[0].cells];
    if(!headings.length||headings.some(c=>c.colSpan!==1))continue;
    const labels=headings.map(c=>c.textContent.trim().replace(/\s+/g," "));
    if(labels.some(x=>!x))continue;
    const rows=bodies.flatMap(t=>[...t.rows]);
    if(!rows.length||rows.some(row=>[...row.cells].reduce((n,c)=>n+c.colSpan,0)!==labels.length))continue;
    table.classList.add("dr-mobile-stack");wrap.classList.add("dr-stacked-wrapper");
    // Explicit roles retain the table's accessible structure even when the
    // mobile CSS changes the display mode of its rows/cells.
    table.setAttribute("role","table");header.setAttribute("role","rowgroup");
    header.rows[0].setAttribute("role","row");
    headings.forEach(c=>c.setAttribute("role","columnheader"));
    for(const body of bodies)body.setAttribute("role","rowgroup");
    for(const row of rows){
      let col=0;row.setAttribute("role","row");
      for(const cell of row.cells){
        cell.dataset.mobileLabel=labels.slice(col,col+cell.colSpan).join(" / ");
        cell.setAttribute("role",cell.tagName==="TH"?"rowheader":"cell");col+=cell.colSpan;
      }
    }
  }
})();
