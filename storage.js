
const STORAGE_KEY = "resumecraft_resume_v1";

export function saveResume(data) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        return true;
    } catch (error) {
        console.error("Unable to save resume:", error);
        return false;
    }
}

export function loadResume() {
    try {
        const savedData = localStorage.getItem(STORAGE_KEY);
        return savedData ? JSON.parse(savedData) : null;
    } catch (error) {
        console.error("Unable to load resume:", error);
        return null;
    }
}

export function clearSavedResume() {
    localStorage.removeItem(STORAGE_KEY);
}

export function exportResumeJSON(data) {
    const blob = new Blob(
        [JSON.stringify(data, null, 2)],
        { type: "application/json" }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "my-resume-data.json";
    link.click();

    URL.revokeObjectURL(url);
}
