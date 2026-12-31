
const fieldDefinitions = {
    education: [
        ["degree", "Degree / Qualification", "e.g. B.Sc. Computer Science"],
        ["institution", "Institution", "e.g. ABC College"],
        ["year", "Year", "e.g. 2024 - 2027"],
        ["details", "Details", "Relevant coursework or academic details"]
    ],

    experience: [
        ["role", "Job title", "e.g. Software Developer"],
        ["company", "Company", "e.g. ABC Technologies"],
        ["duration", "Duration", "e.g. Jan 2025 - Dec 2025"],
        ["details", "Responsibilities", "Describe your work and achievements"]
    ],

    projects: [
        ["name", "Project name", "e.g. Resume Builder"],
        ["technologies", "Technologies", "e.g. HTML, CSS, JavaScript"],
        ["details", "Project description", "Explain what your project does"]
    ],

    certifications: [
        ["name", "Certification name", "e.g. Python Programming"],
        ["issuer", "Issuing organisation", "e.g. Coursera"],
        ["year", "Year", "e.g. 2026"]
    ],

    achievements: [
        ["name", "Achievement", "e.g. Hackathon finalist"],
        ["details", "Description", "Describe your achievement"]
    ]
};

function createDynamicItem(type, values = {}) {
    const container = document.getElementById(`${type}Container`);
    if (!container) return;

    const item = document.createElement("div");
    item.className = "dynamic-item";

    fieldDefinitions[type].forEach(([key, label, placeholder]) => {
        const group = document.createElement("div");
        group.className = "form-group";

        const fieldLabel = document.createElement("label");
        fieldLabel.textContent = label;

        let field;

        if (key === "details") {
            field = document.createElement("textarea");
            field.rows = 3;
        } else {
            field = document.createElement("input");
            field.type = "text";
        }

        field.dataset.field = key;
        field.placeholder = placeholder;
        field.value = values[key] || "";

        group.append(fieldLabel, field);
        item.appendChild(group);
    });

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "remove-button";
    removeButton.textContent = "✕ Remove";

    removeButton.addEventListener("click", () => {
        item.remove();

        if (!container.children.length) {
            createDynamicItem(type);
        }

        document.dispatchEvent(new Event("resumeChanged"));
    });

    item.appendChild(removeButton);
    container.appendChild(item);

    item.querySelectorAll("input, textarea").forEach(field => {
        field.addEventListener("input", () => {
            document.dispatchEvent(new Event("resumeChanged"));
        });
    });
}

export function initializeUI() {
    Object.keys(fieldDefinitions).forEach(type => {
        const button = document.querySelector(`[data-add="${type}"]`);

        button?.addEventListener("click", () => {
            createDynamicItem(type);
            document.dispatchEvent(new Event("resumeChanged"));
        });

        createDynamicItem(type);
    });
}

export function setDynamicFields(type, items = []) {
    const container = document.getElementById(`${type}Container`);
    if (!container) return;

    container.innerHTML = "";

    if (!items.length) {
        createDynamicItem(type);
        return;
    }

    items.forEach(item => createDynamicItem(type, item));
}

export function getDynamicFields(type) {
    const container = document.getElementById(`${type}Container`);
    if (!container) return [];

    return [...container.querySelectorAll(".dynamic-item")].map(item => {
        const result = {};

        item.querySelectorAll("[data-field]").forEach(field => {
            result[field.dataset.field] = field.value.trim();
        });

        return result;
    }).filter(item => Object.values(item).some(value => value));
}
