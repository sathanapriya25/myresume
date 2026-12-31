
import { sampleResume } from "./sample-data.js";

import {
    saveResume,
    loadResume,
    clearSavedResume
} from "./storage.js";

import {
    initializeUI,
    getDynamicFields,
    setDynamicFields
} from "./ui.js";

import { renderResume } from "./renderer.js";
import { updateATSDisplay } from "./ats.js";

let currentTemplate = "classic";
let currentAccent = "#8b5cf6";

const personalFields = [
    "fullName",
    "jobTitle",
    "email",
    "phone",
    "location",
    "linkedin",
    "website"
];

function getValue(id) {
    return document.getElementById(id)?.value.trim() || "";
}

function setValue(id, value = "") {
    const element = document.getElementById(id);
    if (element) element.value = value;
}

function getResumeData() {
    return {
        personal: Object.fromEntries(
            personalFields.map(field => [field, getValue(field)])
        ),

        summary: getValue("summary"),

        education: getDynamicFields("education"),
        experience: getDynamicFields("experience"),
        projects: getDynamicFields("projects"),

        skills: getValue("skills")
            .split(",")
            .map(skill => skill.trim())
            .filter(Boolean),

        certifications: getDynamicFields("certifications"),
        achievements: getDynamicFields("achievements"),

        languages: getValue("languages")
            .split(",")
            .map(language => language.trim())
            .filter(Boolean)
    };
}

function setResumeData(data = {}) {
    const personal = data.personal || {};

    personalFields.forEach(field => {
        setValue(field, personal[field] || "");
    });

    setValue("summary", data.summary || "");

    setValue("skills", (data.skills || []).join(", "));
    setValue("languages", (data.languages || []).join(", "));

    setDynamicFields("education", data.education || []);
    setDynamicFields("experience", data.experience || []);
    setDynamicFields("projects", data.projects || []);
    setDynamicFields("certifications", data.certifications || []);
    setDynamicFields("achievements", data.achievements || []);

    refreshResume();
}

function refreshResume() {
    const data = getResumeData();

    renderResume(data, currentTemplate, currentAccent);
    updateATSDisplay(data);
}

function showSaveStatus(message) {
    const status = document.getElementById("saveStatus");
    status.textContent = message;
}

function saveCurrentResume() {
    const success = saveResume(getResumeData());

    showSaveStatus(
        success ? "✓ Resume saved on this device" : "Unable to save resume"
    );
}

function handleFieldChanges() {
    refreshResume();

    showSaveStatus("Unsaved changes");

    saveResume(getResumeData());
    showSaveStatus("✓ Changes saved automatically");
}

function loadSampleResume() {
    setResumeData(sampleResume);
    saveCurrentResume();
}

function clearResume() {
    const confirmed = window.confirm(
        "Are you sure you want to clear all resume information?"
    );

    if (!confirmed) return;

    clearSavedResume();

    const emptyResume = {
        personal: {},
        summary: "",
        education: [],
        experience: [],
        projects: [],
        skills: [],
        certifications: [],
        achievements: [],
        languages: []
    };

    setResumeData(emptyResume);
    showSaveStatus("Resume cleared");
}

function exportPDF() {
    const data = getResumeData();

    if (!data.personal.fullName &&
        !data.personal.email &&
        !data.summary) {
        alert("Please enter some resume details before exporting.");
        return;
    }

    refreshResume();
    window.print();
}

function initializeApp() {
    initializeUI();

    // Listen to all ordinary input fields.
    document.querySelectorAll(
        ".editor-content input, .editor-content textarea"
    ).forEach(field => {
        field.addEventListener("input", handleFieldChanges);
    });

    // Listen to dynamically added fields.
    document.addEventListener("resumeChanged", handleFieldChanges);

    // Template selection.
    document.getElementById("templateSelect")
        .addEventListener("change", event => {
            currentTemplate = event.target.value;
            refreshResume();
        });

    // Accent colour selection.
    document.getElementById("accentColor")
        .addEventListener("input", event => {
            currentAccent = event.target.value;
            refreshResume();
        });

    // Main action buttons.
    document.getElementById("sampleBtn")
        .addEventListener("click", loadSampleResume);

    document.getElementById("saveBtn")
        .addEventListener("click", saveCurrentResume);

    document.getElementById("downloadBtn")
        .addEventListener("click", exportPDF);

    document.getElementById("clearBtn")
        .addEventListener("click", clearResume);

    // Restore previously saved information.
    const savedData = loadResume();

    if (savedData) {
        setResumeData(savedData);
        showSaveStatus("✓ Previous resume restored");
    } else {
        refreshResume();
    }
}

document.addEventListener("DOMContentLoaded", initializeApp);
