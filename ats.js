
/* =====================================================
   RESUMECRAFT - ADVANCED ATS ANALYZER
   ===================================================== */

const KEYWORD_GROUPS = {
    programming: [
        "java", "python", "javascript", "c", "c++",
        "sql", "html", "css", "typescript"
    ],

    technical: [
        "data structures", "algorithms", "database",
        "api", "cloud computing", "machine learning",
        "artificial intelligence", "testing", "debugging"
    ],

    professional: [
        "communication", "teamwork", "leadership",
        "problem solving", "project management",
        "analytical", "collaboration"
    ],

    action: [
        "developed", "designed", "implemented",
        "created", "managed", "improved",
        "optimized", "built", "analyzed"
    ]
};

function getResumeText(data) {
    return JSON.stringify(data).toLowerCase();
}

function checkContact(data) {
    const personal = data.personal || {};

    return {
        name: Boolean(personal.fullName?.trim()),
        email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(personal.email || ""),
        phone: Boolean(personal.phone?.trim()),
        linkedin: Boolean(personal.linkedin?.trim()),
        website: Boolean(personal.website?.trim())
    };
}

function analyzeKeywords(data) {
    const text = getResumeText(data);

    const result = {};

    Object.entries(KEYWORD_GROUPS).forEach(([category, keywords]) => {
        result[category] = keywords.filter(keyword =>
            text.includes(keyword)
        );
    });

    return result;
}

function analyzeSections(data) {
    return {
        summary: (data.summary || "").trim().length >= 60,
        education: (data.education || []).some(item =>
            item.degree?.trim() && item.institution?.trim()
        ),
        experience: (data.experience || []).some(item =>
            item.role?.trim() && item.company?.trim()
        ),
        projects: (data.projects || []).some(item =>
            item.name?.trim() && item.details?.trim()
        ),
        skills: (data.skills || []).filter(Boolean).length >= 3,
        certifications: (data.certifications || []).length > 0,
        achievements: (data.achievements || []).length > 0,
        languages: (data.languages || []).length > 0
    };
}

export function analyzeResume(data = {}) {
    const contact = checkContact(data);
    const sections = analyzeSections(data);
    const keywords = analyzeKeywords(data);

    const contactScore =
        (contact.name ? 5 : 0) +
        (contact.email ? 5 : 0) +
        (contact.phone ? 5 : 0) +
        (contact.linkedin ? 2 : 0) +
        (contact.website ? 3 : 0);

    const sectionScore =
        (sections.summary ? 10 : 0) +
        (sections.education ? 10 : 0) +
        (sections.experience ? 10 : 0) +
        (sections.projects ? 10 : 0) +
        (sections.skills ? 10 : 0) +
        (sections.certifications ? 3 : 0) +
        (sections.achievements ? 2 : 0) +
        (sections.languages ? 5 : 0);

    const keywordScore =
        Math.min(keywords.programming.length * 2, 10) +
        Math.min(keywords.technical.length * 2, 10) +
        Math.min(keywords.professional.length, 5) +
        Math.min(keywords.action.length, 5);

    const score = Math.min(
        100,
        contactScore + sectionScore + keywordScore
    );

    const suggestions = [];

    Object.entries(contact).forEach(([key, passed]) => {
        if (!passed) {
            suggestions.push(`Add or correct your ${key} information.`);
        }
    });

    Object.entries(sections).forEach(([key, passed]) => {
        if (!passed) {
            suggestions.push(`Improve or complete your ${key} section.`);
        }
    });

    Object.entries(keywords).forEach(([category, found]) => {
        if (found.length === 0) {
            suggestions.push(
                `Consider adding relevant ${category} keywords where they truthfully match your experience.`
            );
        }
    });

    return {
        score,
        contact,
        sections,
        keywords,
        suggestions,
        categories: {
            contact: contactScore,
            sections: sectionScore,
            keywords: keywordScore
        }
    };
}

export function updateATSDisplay(data) {
    const result = analyzeResume(data);

    const scoreElement = document.getElementById("atsScore");
    const progressElement = document.getElementById("atsProgress");
    const feedbackElement = document.getElementById("atsFeedback");

    if (!scoreElement || !progressElement || !feedbackElement) return;

    scoreElement.textContent = result.score;
    progressElement.style.width = `${result.score}%`;

    const scoreLabel =
        result.score >= 80 ? "Strong resume structure" :
        result.score >= 60 ? "Good foundation" :
        result.score >= 40 ? "Needs improvement" :
        "Needs more information";

    const keywordCount = Object.values(result.keywords)
        .reduce((total, items) => total + items.length, 0);

    feedbackElement.innerHTML = `
        <p><strong>${scoreLabel}</strong></p>

        <div class="ats-breakdown">
            <div>
                <span>Contact information</span>
                <strong>${result.categories.contact}/20</strong>
            </div>

            <div>
                <span>Resume sections</span>
                <strong>${result.categories.sections}/60</strong>
            </div>

            <div>
                <span>Keywords</span>
                <strong>${result.categories.keywords}/30</strong>
            </div>
        </div>

        <p class="ats-keyword-count">
            ${keywordCount} matching keywords detected.
        </p>

        <p><strong>Recommended improvements</strong></p>

        ${
            result.suggestions.length
                ? `<ul>
                    ${result.suggestions.map(item =>
                        `<li>${item}</li>`
                    ).join("")}
                   </ul>`
                : "<p>Your resume meets all checks in this basic analysis.</p>"
        }

        <p class="ats-disclaimer">
            This is an estimated checklist score, not a prediction of an employer's ATS result.
        </p>
    `;
}
