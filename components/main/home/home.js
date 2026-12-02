import {
  currentLanguage,
  education,
  experience,
  languages,
  profile,
  projects,
  skills,
  summary,
  ui,
} from "../../data.js";

let initialized = false;

export const init = () => {
  if (initialized) {
    return;
  }
  initialized = true;

  render();

  document.addEventListener("languagechange", render);

  // Links marked as pending should not jump to the top of the page.
  document
    .getElementById("projects-container")
    .addEventListener("click", (event) => {
      const pendingLink = event.target.closest("a[data-pending]");
      if (pendingLink) {
        event.preventDefault();
      }
    });

  console.log("Home loaded...");
};

function render() {
  const t = ui[currentLanguage];

  document.title = t.meta.title;
  const description = document.querySelector('meta[name="description"]');
  if (description) {
    description.setAttribute("content", t.meta.description);
  }

  drawWelcome(t);
  drawExperience(t);
  drawProjects(t);
  drawSkills(t);
  drawAbout(t);
}

function drawWelcome(t) {
  document.getElementById("welcome-eyebrow").textContent = t.hero.eyebrow;
  document.getElementById("welcome-title").textContent = t.hero.greeting;
  document.getElementById("welcome-role").textContent =
    profile.role[currentLanguage];
  document.getElementById("welcome-stack-label").textContent =
    t.hero.stackLabel;

  document.getElementById("welcome-stack").innerHTML = profile.stack
    .map((technology) => `<li>${technology}</li>`)
    .join("");

  document.getElementById("welcome-actions").innerHTML = `
    <a class="btn btn-primary" href="${profile.cv}" download="Isaac_Gonzalez_CV.pdf">
      ${t.hero.downloadCv}
    </a>
    <a class="btn btn-secondary" href="${profile.github}" target="_blank" rel="noopener noreferrer">
      ${t.hero.github} <span aria-hidden="true">↗</span>
    </a>
    <a class="btn btn-secondary" href="${profile.linkedin}" target="_blank" rel="noopener noreferrer">
      ${t.hero.linkedin} <span aria-hidden="true">↗</span>
    </a>
  `;
}

function drawExperience(t) {
  document.getElementById("experience-kicker").textContent =
    t.experience.kicker;
  document.getElementById("experience-title").textContent = t.experience.title;

  document.getElementById("experience-list").innerHTML = experience[
    currentLanguage
  ]
    .map(
      (job) => `
        <article class="experience-card">
          <div class="experience-head">
            <div class="experience-heading">
              <h3 class="experience-role">${job.role}</h3>
              <p class="experience-company">${job.company}</p>
            </div>
            <div class="experience-meta">
              <span class="experience-dates">${job.dates}</span>
              <span class="experience-location">${job.location}</span>
            </div>
          </div>

          <ul class="experience-achievements">
            ${job.achievements.map((achievement) => `<li>${achievement}</li>`).join("")}
          </ul>
        </article>
      `,
    )
    .join("");
}

function drawProjects(t) {
  document.getElementById("projects-kicker").textContent = t.projects.kicker;
  document.getElementById("projects-title").textContent = t.projects.title;
  document.getElementById("projects-subtitle").textContent =
    t.projects.subtitle;

  document.getElementById("projects-container").innerHTML = projects
    .map((project) => {
      const stack = project.stack
        .map((technology) => `<li>${technology}</li>`)
        .join("");

      const achievements = project.achievements[currentLanguage]
        .map((achievement) => `<li>${achievement}</li>`)
        .join("");

      return `
        <article class="project-card">
          <div class="project-preview">
            <img
              src="${project.image}"
              alt="${project.name} preview"
              loading="lazy"
            />
            <span class="project-status">${t.projects.production}</span>
          </div>

          <div class="project-body">
            <h3 class="project-name">${project.name}</h3>
            <p class="project-description">
              ${project.description[currentLanguage]}
            </p>

            <p class="project-highlights-label">${t.projects.highlights}</p>
            <ul class="project-highlights">
              ${achievements}
            </ul>

            <ul class="project-stack" aria-label="${project.name} stack">
              ${stack}
            </ul>

            <div class="project-actions">
              ${projectLink(
                project.live_url,
                t.projects.live,
                t.projects.pending,
                "btn-primary",
              )}
              ${projectLink(
                project.github_url,
                t.projects.github,
                t.projects.pending,
                "btn-secondary",
              )}
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

function projectLink(url, label, pendingLabel, variant) {
  const isPending = !url || url === "#";

  if (isPending) {
    return `
      <a
        class="btn ${variant} is-pending"
        href="#"
        data-pending="true"
        aria-disabled="true"
        title="${pendingLabel}"
      >${label}</a>
    `;
  }

  return `
    <a class="btn ${variant}" href="${url}" target="_blank" rel="noopener noreferrer">
      ${label} <span aria-hidden="true">↗</span>
    </a>
  `;
}

function drawSkills(t) {
  document.getElementById("skills-kicker").textContent = t.skills.kicker;
  document.getElementById("skills-title").textContent = t.skills.title;
  document.getElementById("skills-subtitle").textContent = t.skills.subtitle;

  document.getElementById("skills-content").innerHTML = skills[
    currentLanguage
  ]
    .map(
      (group) => `
        <section class="skill-group">
          <h3 class="skill-group-title">${group.title}</h3>
          <ul class="skill-badges">
            ${group.items
              .map((skill) => `<li class="skill-badge">${skill}</li>`)
              .join("")}
          </ul>
        </section>
      `,
    )
    .join("");
}

function drawAbout(t) {
  document.getElementById("about-kicker").textContent = t.about.kicker;
  document.getElementById("about-title").textContent = t.about.title;
  document.getElementById("about-role").textContent =
    profile.role[currentLanguage];
  document.getElementById("about-description").textContent =
    summary[currentLanguage];

  document.getElementById("education-title").textContent =
    t.about.educationTitle;
  document.getElementById("education-degree").textContent =
    education[currentLanguage].degree;
  document.getElementById("education-institution").textContent =
    education[currentLanguage].institution;

  document.getElementById("languages-title").textContent =
    t.about.languagesTitle;
  document.getElementById("languages-text").textContent =
    languages[currentLanguage];
}
