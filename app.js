const main = document.querySelector("#main-content");
const menu = document.querySelector("#main-nav");
const menuButton = document.querySelector(".menu-toggle");
let revealObserver;

const departmentGroups = [
  {
    title: "Kulliyadda Cilmiga Bulshada",
    programs: ["global-studies-international-relations", "sociology-and-social-anthroplogy", "development-studies-ds", "journalismand-mass-communication"],
  },
  {
    title: "Kulliyadda Ganacsiga iyo Dhaqaalaha",
    programs: ["human-resource-mgt-leadership", "accounting-finance", "economics", "management", "public-administration", "business-administration"],
  },
  {
    title: "Kulliyadda Kombiyuutarka iyo Tiknoolajiyadda",
    programs: ["management-information-system-mis", "business-information-system-bis", "computer-science"],
  },
  {
    title: "Kulliyadda Injineernimada",
    programs: ["civil-engineering", "architecture-urban-planing", "telecommunication-engineering"],
  },
  {
    title: "Kulliyadda Caafimaadka",
    programs: ["public-health-officer", "clinical-nursing", "medical-laboratory-science", "pharmacology"],
  },
];

const staffProfiles = [
  { slug: "c-wasac-m-y-alla-magan", title: "Madaxweynaha Jaamacadda" },
  { slug: "mumin-sheikh-omer", title: "Madaxweyne-ku-xigeen iyo Hormuudka Tacliinta" },
  { slug: "eng-ali-hasan", title: "Kombiyuutar iyo Injineernimo" },
  { slug: "mohamed-amen", title: "Maamulka Shaqaalaha iyo Hoggaaminta" },
];

const excludedPageSlugs = new Set(["new-generation", "new-generation-2", "home"]);
const excludedNewsSlugs = new Set([
  "tijaabo-1",
  "tijaabo2",
  "maamulka-iyo-hawl-wadeenada-jaamacadda-new-generarion-university-oo-munasibad-casho-ku-qabsaday-hamdan-hotel",
]);
const SOMALI_MONTHS = ["Jannaayo", "Febraayo", "Maarso", "Abriil", "Maajo", "Juun", "Luuliyo", "Agoosto", "Sebtembar", "Oktoobar", "Nofeembar", "Diseembar"];

const escapeHTML = (value = "") => String(value).replace(/[&<>"']/g, (character) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
}[character]));

const pageBySlug = (slug) => universityData.pages.find((page) => page.slug === slug);
const plainText = (value = "") => {
  const element = document.createElement("div");
  element.innerHTML = value;
  return (element.textContent || "").replace(/\s+/g, " ").trim();
};

function isUsefulNews(post) {
  if (excludedNewsSlugs.has(post.slug)) return false;
  const text = plainText(post.content?.rendered || "");
  const excerpt = plainText(post.display_excerpt || "");
  const hasImages = /<(?:img|video|iframe)\b/i.test(post.content?.rendered || "");
  return text.length >= 40 || excerpt.length >= 40 || hasImages;
}

function recordDate(record) {
  const date = new Date(record.date);
  if (Number.isNaN(date.getTime())) return "";
  return `${date.getDate()} ${SOMALI_MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

function recordImage(record, className = "news-image") {
  const image = record.local_featured_image;
  let source = image?.url;
  let alt = image?.alt || record.display_title;
  if (!source) {
    const inlineImage = record.content?.rendered?.match(/<img\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/i);
    source = inlineImage?.[1];
    alt = inlineImage?.[0].match(/\balt=["']([^"']*)["']/i)?.[1] || alt;
  }
  if (!source) return "";
  return `<img class="${className}" src="${escapeHTML(source)}" alt="${escapeHTML(alt)}" loading="lazy">`;
}

function renderProgramGroups() {
  return departmentGroups.map((group) => {
    const programs = group.programs
      .map((slug) => pageBySlug(slug))
      .filter(Boolean);
    return `
      <article class="program-group">
        <h3>${escapeHTML(group.title)}</h3>
        <ul>${programs.map((program) => `<li>${escapeHTML(program.display_title)}</li>`).join("")}</ul>
      </article>`;
  }).join("");
}

function renderStaff() {
  return staffProfiles.map((profile) => {
    const record = pageBySlug(profile.slug);
    if (!record) return "";
    const image = recordImage(record, "staff-image");
    const name = record.display_title;
    return `
      <article class="staff-card">
        ${image || `<div class="staff-image staff-image-empty" aria-hidden="true"></div>`}
        <div><h3>${escapeHTML(name)}</h3>${profile.title ? `<p>${escapeHTML(profile.title)}</p>` : ""}</div>
      </article>`;
  }).join("");
}

function renderNews(post) {
  const content = post.content?.rendered?.trim();
  const excerpt = post.display_excerpt || plainText(content || "");
  const articleId = `news-${post.slug}`;
  const image = recordImage(post);
  const videoUrl = content?.match(/https?:\/\/(?:www\.)?facebook\.com\/[^\s<"']+/i)?.[0];
  const media = image
    ? image
    : videoUrl
      ? `<a class="news-video-link" href="${escapeHTML(videoUrl)}" target="_blank" rel="noopener noreferrer"><span aria-hidden="true">▶</span> Daawo muuqaalka</a>`
      : "";
  return `
    <article class="news-item${media ? "" : " no-news-image"}" id="${escapeHTML(articleId)}">
      ${media ? `<div class="news-item-image">${media}</div>` : ""}
      <div class="news-item-content">
        <p class="news-meta">${escapeHTML(recordDate(post))}</p>
        <h3>${escapeHTML(post.display_title)}</h3>
        ${excerpt ? `<p class="news-excerpt">${escapeHTML(plainText(excerpt).slice(0, 360))}</p>` : ""}
        ${content ? `<details class="article-details"><summary>Faahfaahinta warka</summary><div class="rich-content imported-content">${content}</div></details>` : ""}
      </div>
    </article>`;
}

function mapInternalLinks() {
  const sectionBySlug = new Map([
    ["about-us", "about"],
    ["academic", "academic"],
    ["contact-us", "contact"],
    ["departments", "programs"],
    ["department-of-social-science", "programs"],
    ["business-economics", "programs"],
    ["dep-computer-and-information-technology", "programs"],
    ["department-of-engineering", "programs"],
    ["department-of-health", "programs"],
    ["fresh", "study-years"],
    ["secon-year", "study-years"],
    ["seanear", "study-years"],
  ]);
  universityData.posts.forEach((post) => sectionBySlug.set(post.slug, `news-${post.slug}`));

  main.querySelectorAll(".imported-content a").forEach((link) => {
    const href = link.getAttribute("href")?.trim() || "";
    if (!href || href.startsWith("#")) return;
    const siteLink = href.match(/^https?:\/\/(?:www\.)?newgenerationuniversity\.com\/([^/?#]+)/i);
    if (siteLink) {
      const section = sectionBySlug.get(siteLink[1]);
      if (section) {
        link.href = `#${section}`;
        return;
      }
    }
    if (!/^(?:mailto:|tel:)/i.test(href)) {
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }
  });
}

function renderHome() {
  const about = pageBySlug("about-us");
  const academic = pageBySlug("academic");
  const university = pageBySlug("university");
  const heroImage = academic?.local_featured_image?.url;
  const aboutImage = university?.local_featured_image?.url || about?.local_featured_image?.url;
  const usefulPosts = universityData.posts
    .filter(isUsefulNews)
    .sort((a, b) => new Date(b.date) - new Date(a.date));
  const levels = [
    { slug: "fresh", title: "Sannadka koowaad" },
    { slug: "secon-year", title: "Sannadka labaad" },
    { slug: "seanear", title: "Sannadka saddexaad" },
  ].map(({ slug, title }) => ({ page: pageBySlug(slug), title })).filter(({ page }) => page);
  const academicContent = academic?.content?.rendered?.trim();

  main.innerHTML = `
    <section class="hero" id="home">
      ${heroImage ? `<img class="hero-photo" src="${escapeHTML(heroImage)}" alt="Dhismaha New Generation University" fetchpriority="high">` : ""}
      <div class="hero-content">
        <span class="eyebrow">New Generation University · Hargeysa</span>
        <h1>Welcome to<br>New Generation University</h1>
        <p>Ka hel waxbarasho jaamacadeed oo tayo leh, kobci xirfadahaaga, kana qayb qaado horumarka bulshada.</p>
        <div class="hero-actions">
          <a class="button button-primary" href="#programs">Kulliyadaha iyo barnaamijyada</a>
          <a class="button button-ghost" href="#contact">Nala soo xiriir</a>
        </div>
      </div>
    </section>

    <section class="section about-section" id="about">
      <div class="shell about-grid">
        <div class="about-visual">
          ${aboutImage ? `<img class="about-image" src="${escapeHTML(aboutImage)}" alt="Xaflad qalin-jabin oo jaamacadda ka dhacday" loading="lazy">` : ""}
          <span class="about-year">La aasaasay <strong>2010</strong></span>
        </div>
        <div class="about-copy">
          <span class="eyebrow">Jaamacadda</span>
          <h2>Waxbarasho tayo leh oo bulshada u adeegta</h2>
          <p>New Generation University (NGU) waxaa laga furay Hargeysa sannadkii 2010. Himilada jaamacaddu waa inay noqoto xarun heer-sare ah oo soo saarta arday aqoon leh, bulshada u heellan, isla markaana leh dulqaad iyo xirfad.</p>
          <p>Jaamacaddu waxay xoogga saartaa waxbarasho sare, cilmi-baaris iyo adeeg bulsho.</p>
          ${about?.content?.rendered ? `<details class="article-details"><summary>Taariikhda, himilada iyo xog dheeraad ah</summary><div class="rich-content imported-content">${about.content.rendered}</div></details>` : ""}
        </div>
      </div>
    </section>

    <section class="section programs-section" id="programs">
      <div class="shell">
        <div class="section-heading">
          <div><span class="eyebrow">Waxbarashada</span><h2>Kulliyadaha iyo barnaamijyada</h2><p>Barnaamijyada waxbarasho ee ku jira xogta jaamacadda.</p></div>
        </div>
        <div class="program-groups">${renderProgramGroups()}</div>
      </div>
    </section>

    ${levels.length ? `<section class="section study-section" id="study-years">
      <div class="shell">
        <div class="section-heading"><div><span class="eyebrow">Heerarka waxbarashada</span><h2>Marxaladaha waxbarashada</h2></div></div>
        <div class="study-list">${levels.map(({ page, title }) => `
          <details class="study-item">
            <summary><span>${escapeHTML(title)}</span><span class="summary-arrow" aria-hidden="true">+</span></summary>
            <div class="rich-content imported-content">${page.content.rendered}</div>
          </details>`).join("")}</div>
      </div>
    </section>` : ""}

    ${academicContent ? `<section class="section academic-section" id="academic">
      <div class="shell academic-layout">
        <div class="academic-heading"><span class="eyebrow">Macluumaadka tacliinta</span><h2>Jadwalka iyo xeerarka waxbarashada</h2><p>Faahfaahinta semester-yada, saacadaha koorsada iyo nidaamka waxbarashada.</p></div>
        <details class="article-details academic-details">
          <summary>Akhri faahfaahinta tacliinta</summary>
          <div class="rich-content imported-content">${academicContent}</div>
        </details>
      </div>
    </section>` : ""}

    ${staffProfiles.length ? `<section class="section staff-section">
      <div class="shell">
        <div class="section-heading"><div><span class="eyebrow">Maamulka</span><h2>Hoggaanka iyo shaqaalaha jaamacadda</h2></div></div>
        <div class="staff-grid">${renderStaff()}</div>
      </div>
    </section>` : ""}

    <section class="section news-section" id="news">
      <div class="shell">
        <div class="section-heading"><div><span class="eyebrow">Wararka iyo dhacdooyinka</span><h2>Waxyaabihii ka dhacay jaamacadda</h2></div></div>
        <div class="news-list">${usefulPosts.map(renderNews).join("") || `<p>Hadda warar la soo bandhigo ma jiraan.</p>`}</div>
      </div>
    </section>

    <section class="contact-section" id="contact">
      <div class="shell contact-layout">
        <div><span class="eyebrow">Nala soo xiriir</span><h2>Wax dheeraad ah ma u baahan tahay?</h2><p>Nala soo xiriir haddii aad qabto su'aalo ku saabsan jaamacadda ama barnaamijyada waxbarasho.</p></div>
        <div class="contact-details">
          <a href="tel:+252633540057"><span>Telefoon</span><strong>+252 63 354 0057</strong></a>
          <a href="mailto:info@newgenerationuniversity.com"><span>Iimayl</span><strong>info@newgenerationuniversity.com</strong></a>
          <div><span>Goobta</span><strong>Hargeysa, Somaliland</strong></div>
        </div>
      </div>
    </section>`;

  mapInternalLinks();
}

function prepareScrollAnimations() {
  revealObserver?.disconnect();
  const targets = main.querySelectorAll(
    ".about-visual, .about-copy, .section-heading, .section-heading h2, .section-heading p, .program-group, .program-group h3, .program-group li, .study-item, .academic-heading, .academic-heading h2, .academic-heading p, .academic-details, .academic-details .rich-content > *, .staff-card, .staff-card h3, .staff-card p, .news-item, .news-item-content > *, .news-item .rich-content > *, .contact-layout > *, .contact-layout h2, .contact-layout p, .contact-details > *",
  );
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
    document.documentElement.classList.remove("reveal-ready");
    targets.forEach((target) => target.classList.add("is-visible"));
    return;
  }

  document.documentElement.classList.add("reveal-ready");
  revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: "0px 0px -30px 0px" });
  targets.forEach((target, index) => {
    target.classList.add("reveal-on-scroll");
    target.style.setProperty("--reveal-delay", `${(index % 4) * 55}ms`);
    revealObserver.observe(target);
  });
}

async function loadUniversityData() {
  try {
    const response = await fetch("./content.json");
    if (!response.ok) throw new Error(`content.json returned ${response.status}`);
    const data = await response.json();
    if (!Array.isArray(data.pages) || !Array.isArray(data.posts)) {
      throw new Error("The imported university content has an unexpected format.");
    }
    universityData = {
      ...data,
      pages: data.pages.filter((page) => !excludedPageSlugs.has(page.slug)),
      posts: data.posts.filter((post) => !excludedNewsSlugs.has(post.slug)),
    };
    renderHome();
    prepareScrollAnimations();
  } catch (error) {
    console.error("Could not load university content:", error);
    main.innerHTML = `<section class="error-state" role="alert"><h1>Xogta lama soo gelin</h1><p>Hubi in <code>content.json</code> jiro, ka dibna website-ka ku fur server maxalli ah.</p></section>`;
  }
}

menuButton?.addEventListener("click", () => {
  const open = menu.classList.toggle("is-open");
  menuButton.setAttribute("aria-expanded", String(open));
});

menu?.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    menu.classList.remove("is-open");
    menuButton?.setAttribute("aria-expanded", "false");
  }
});

loadUniversityData();
