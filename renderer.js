
function escapeHTML(value = "") {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

function section(title, content) {
    if (!content) return "";

    return `
        <section class="resume-section">
            <h2>${escapeHTML(title)}</h2>
            ${content}
        </section>
    `;
}

function entry(title, subtitle, details) {
    if (!title && !subtitle && !details) return "";

    return `
        <div class="resume-entry">
            ${title ? `<h3>${escapeHTML(title)}</h3>` : ""}
            ${subtitle ? `<div class="entry-subtitle">${escapeHTML(subtitle)}</div>` : ""}
            ${details ? `<p>${escapeHTML(details)}</p>` : ""}
        </div>
    `;
}

function makeEntries(items, titleKey, subtitleKey, detailsKey) {
    return (items || []).map(item => entry(
        item[titleKey],
        item[subtitleKey],
        item[detailsKey]
    )).join("");
}

export function renderResume(data = {}, template = "classic", accentColor = "#8b5cf6") {
    const preview = document.getElementById("resumePreview");
    if (!preview) return;

    const personal = data.personal || {};

    const contact = [
        personal.email,
        personal.phone,
        personal.location,
        personal.linkedin,
        personal.website
    ].filter(Boolean).map(escapeHTML).join("  |  ");

    const education = makeEntries(
        data.education,
        "degree",
        "institution",
        "details"
    );

    const experience = makeEntries(
        data.experience,
        "role",
        "company",
        "details"
    );

    const projects = (data.projects || []).map(project => {
        return entry(
            project.name,
            project.technologies,
            project.details
        );
    }).join("");

    const certifications = makeEntries(
        data.certifications,
        "name",
        "issuer",
        "year"
    );

    const achievements = makeEntries(
        data.achievements,
        "name",
        "",
        "details"
    );

    const skills = (data.skills || []).filter(Boolean).map(skill => `
        <span class="resume-skill">${escapeHTML(skill)}</span>
    `).join("");

    const languages = (data.languages || []).filter(Boolean).map(escapeHTML).join(", ");

    preview.className = `resume-paper template-${template}`;
    preview.style.setProperty("--resume-accent", accentColor);

    preview.innerHTML = `
        <header class="resume-header">
            <h1>${escapeHTML(personal.fullName || "Your Name")}</h1>
            ${personal.jobTitle
                ? `<div class="resume-job-title">${escapeHTML(personal.jobTitle)}</div>`
                : ""}
            <div class="resume-contact">${contact}</div>
        </header>

        ${section("Professional Summary",
            data.summary ? `<p>${escapeHTML(data.summary)}</p>` : ""
        )}

        ${section("Education", education)}
        ${section("Experience", experience)}
        ${section("Projects", projects)}
        ${section("Skills", skills ? `<div class="resume-skills">${skills}</div>` : "")}
        ${section("Certifications", certifications)}
        ${section("Achievements", achievements)}
        ${section("Languages", languages ? `<p>${languages}</p>` : "")}
    `;
}
