// Resume Builder - script.js

const STORAGE_KEY = "resumeData";

// Form ke wo fields jinme ek hi box hai (id wahi jo index.html me hai)
const simpleFields = [
    "name", "email", "phone", "address", "objective",
    "degree", "college", "year", "skills", "certificate"
];

// Projects ki list. Har project me naam aur description hota hai.
let projects = [{ name: "", description: "" }];

// ---------- Save aur load ----------
function saveData() {
    const data = {};

    simpleFields.forEach(function (id) {
        data[id] = document.getElementById(id).value;
    });
    data.projects = projects;

    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
        // save nahi hua to bhi page chalta rahega
    }
}

function loadSavedData() {
    let saved = null;

    try {
        saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    } catch (error) {
        saved = null;
    }

    if (!saved) return;

    simpleFields.forEach(function (id) {
        if (typeof saved[id] === "string") {
            document.getElementById(id).value = saved[id];
        }
    });

    if (Array.isArray(saved.projects) && saved.projects.length > 0) {
        projects = saved.projects.map(function (project) {
            return {
                name: String(project.name || ""),
                description: String(project.description || "")
            };
        });
    }
}

// ---------- Chhote helper functions ----------

// Ek input ka text uske preview wale element me dikhata hai
function showText(inputId, outputId, emptyText) {
    const input = document.getElementById(inputId);
    const output = document.getElementById(outputId);
    const value = input.value.trim();

    if (value === "") {
        output.textContent = emptyText;
    } else {
        output.textContent = value;
    }
}

// Section dikhao ya chhupao (style.css me .hidden pehle se bana hai)
function setSectionVisible(sectionId, visible) {
    const section = document.getElementById(sectionId);

    if (visible) {
        section.classList.remove("hidden");
    } else {
        section.classList.add("hidden");
    }
}

// Kya in me se kisi bhi input me kuch likha hai?
function hasValue(inputIds) {
    return inputIds.some(function (id) {
        return document.getElementById(id).value.trim() !== "";
    });
}

// ---------- Project ke form (left side) ----------
function makeProjectBox(project, index) {
    const box = document.createElement("div");
    box.className = "project-box";

    const title = document.createElement("h4");
    title.textContent = "Project " + (index + 1);
    box.appendChild(title);

    // Project ka naam
    const nameLabel = document.createElement("label");
    nameLabel.htmlFor = "projectName" + index;
    nameLabel.textContent = "Project Name";
    box.appendChild(nameLabel);

    const nameInput = document.createElement("input");
    nameInput.type = "text";
    nameInput.id = "projectName" + index;
    nameInput.placeholder = "Enter project name";
    nameInput.value = project.name;
    nameInput.addEventListener("input", function () {
        projects[index].name = nameInput.value;
        updateResume();
    });
    box.appendChild(nameInput);

    // Project ka description
    const descLabel = document.createElement("label");
    descLabel.htmlFor = "projectDesc" + index;
    descLabel.textContent = "Project Description";
    box.appendChild(descLabel);

    const descInput = document.createElement("textarea");
    descInput.id = "projectDesc" + index;
    descInput.placeholder = "Describe your project";
    descInput.value = project.description;
    descInput.addEventListener("input", function () {
        projects[index].description = descInput.value;
        updateResume();
    });
    box.appendChild(descInput);

    // Remove button
    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "remove-btn";
    removeButton.textContent = "Remove this project";
    removeButton.addEventListener("click", function () {
        removeProject(index);
    });
    box.appendChild(removeButton);

    return box;
}

function renderProjectForms() {
    const projectList = document.getElementById("projectList");
    projectList.innerHTML = "";

    projects.forEach(function (project, index) {
        projectList.appendChild(makeProjectBox(project, index));
    });
}

function addProject() {
    projects.push({ name: "", description: "" });
    renderProjectForms();
    updateResume();
}

function removeProject(index) {
    projects.splice(index, 1);

    // Kam se kam ek khali box hamesha rahe
    if (projects.length === 0) {
        projects.push({ name: "", description: "" });
    }

    renderProjectForms();
    updateResume();
}

// ---------- Resume ka preview (right side) ----------
function updateResume() {
    // Seedhe text wale fields
    showText("name", "showName", "Your Name");
    showText("address", "showAddress", "");
    showText("objective", "showObjective", "");
    showText("degree", "showDegree", "");
    showText("college", "showCollege", "");
    showText("year", "showYear", "");
    showText("certificate", "showCertificate", "");

    // Email aur phone ek line me
    const email = document.getElementById("email").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const contactParts = [];
    if (email !== "") contactParts.push(email);
    if (phone !== "") contactParts.push(phone);
    document.getElementById("showContact").textContent = contactParts.join(" | ");

    // Skills: comma se todke list banao
    const skillsList = document.getElementById("showSkills");
    skillsList.innerHTML = "";
    const skills = document.getElementById("skills").value.split(",");

    skills.forEach(function (skill) {
        const text = skill.trim();
        if (text !== "") {
            const li = document.createElement("li");
            li.textContent = text;
            skillsList.appendChild(li);
        }
    });

    // Projects: jinme kuch likha ho wahi dikhao
    const showProjects = document.getElementById("showProjects");
    showProjects.innerHTML = "";
    let projectCount = 0;

    projects.forEach(function (project) {
        const name = project.name.trim();
        const description = project.description.trim();

        if (name === "" && description === "") return;

        if (name !== "") {
            const heading = document.createElement("h4");
            heading.textContent = name;
            showProjects.appendChild(heading);
        }

        if (description !== "") {
            const paragraph = document.createElement("p");
            paragraph.textContent = description;
            showProjects.appendChild(paragraph);
        }

        projectCount++;
    });

    // Khali sections chhupao
    setSectionVisible("objectiveSection", hasValue(["objective"]));
    setSectionVisible("educationSection", hasValue(["degree", "college", "year"]));
    setSectionVisible("skillsSection", hasValue(["skills"]));
    setSectionVisible("projectSection", projectCount > 0);
    setSectionVisible("certificateSection", hasValue(["certificate"]));

    saveData();
}

// ---------- Messages ----------
function showMessage(text) {
    const message = document.getElementById("message");
    message.textContent = text;

    setTimeout(function () {
        message.textContent = "";
    }, 2000);
}

// ---------- Buttons aur events ----------
const form = document.getElementById("resumeForm");

// Form ke kisi bhi box me type karo, resume turant update
form.addEventListener("input", updateResume);

// "Update Resume" button: page refresh roko aur update karo
form.addEventListener("submit", function (event) {
    event.preventDefault();
    updateResume();
    showMessage("Resume updated!");
});

// "+ Add Another Project"
document.getElementById("addProjectBtn").addEventListener("click", addProject);

// "Download PDF": print window kholta hai, usme "Save as PDF" chuno
document.getElementById("downloadBtn").addEventListener("click", function () {
    window.print();
});

// "Clear All": saara data hatao
document.getElementById("clearBtn").addEventListener("click", function () {
    if (!confirm("Saara data hata dein?")) return;

    form.reset();
    projects = [{ name: "", description: "" }];
    renderProjectForms();
    updateResume();
    showMessage("Sab saaf ho gaya.");
});

// ---------- Page khulte hi ----------
loadSavedData();
renderProjectForms();
updateResume();