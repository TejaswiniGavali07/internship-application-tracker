const STORAGE_KEY = "internshipApplications";

const form = document.querySelector("#applicationForm");
const companyInput = document.querySelector("#companyInput");
const roleInput = document.querySelector("#roleInput");
const dateInput = document.querySelector("#dateInput");
const statusInput = document.querySelector("#statusInput");
const notesInput = document.querySelector("#notesInput");
const formMessage = document.querySelector("#formMessage");
const searchInput = document.querySelector("#searchInput");
const filterInput = document.querySelector("#filterInput");
const applicationList = document.querySelector("#applicationList");
const template = document.querySelector("#applicationCardTemplate");
const clearCompletedBtn = document.querySelector("#clearCompletedBtn");

const counters = {
  total: document.querySelector("#totalCount"),
  Applied: document.querySelector("#appliedCount"),
  Interview: document.querySelector("#interviewCount"),
  Offer: document.querySelector("#offerCount"),
};

let applications = loadApplications();

dateInput.valueAsDate = new Date();
render();

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const application = {
    id: crypto.randomUUID(),
    company: companyInput.value.trim(),
    role: roleInput.value.trim(),
    appliedDate: dateInput.value,
    status: statusInput.value,
    notes: notesInput.value.trim(),
    createdAt: new Date().toISOString(),
  };

  if (!application.company || !application.role || !application.appliedDate) {
    showMessage("Please complete company, role, and date.");
    return;
  }

  applications = [application, ...applications];
  saveApplications();
  form.reset();
  dateInput.valueAsDate = new Date();
  showMessage("Application saved.");
  render();
});

searchInput.addEventListener("input", render);
filterInput.addEventListener("change", render);

clearCompletedBtn.addEventListener("click", () => {
  applications = applications.filter((application) => application.status !== "Rejected");
  saveApplications();
  render();
});

function loadApplications() {
  const saved = localStorage.getItem(STORAGE_KEY);
  return saved ? JSON.parse(saved) : getSampleApplications();
}

function saveApplications() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(applications));
}

function render() {
  renderCounters();
  renderApplications();
}

function renderCounters() {
  counters.total.textContent = applications.length;
  counters.Applied.textContent = countByStatus("Applied");
  counters.Interview.textContent = countByStatus("Interview");
  counters.Offer.textContent = countByStatus("Offer");
}

function countByStatus(status) {
  return applications.filter((application) => application.status === status).length;
}

function renderApplications() {
  const query = searchInput.value.trim().toLowerCase();
  const statusFilter = filterInput.value;

  const visibleApplications = applications.filter((application) => {
    const matchesSearch =
      application.company.toLowerCase().includes(query) ||
      application.role.toLowerCase().includes(query);
    const matchesStatus = statusFilter === "All" || application.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  applicationList.innerHTML = "";

  if (visibleApplications.length === 0) {
    applicationList.innerHTML = '<div class="empty-state">No applications match your filters.</div>';
    return;
  }

  visibleApplications.forEach((application) => {
    const card = template.content.firstElementChild.cloneNode(true);
    const statusPill = card.querySelector(".status-pill");
    const statusSelect = card.querySelector(".status-select");

    card.querySelector("h3").textContent = application.company;
    card.querySelector(".role").textContent = application.role;
    card.querySelector(".meta").textContent = `Applied on ${formatDate(application.appliedDate)}`;
    card.querySelector(".notes").textContent = application.notes || "No notes added.";
    statusPill.textContent = application.status;
    statusPill.className = `status-pill ${application.status}`;
    statusSelect.value = application.status;

    statusSelect.addEventListener("change", () => {
      updateStatus(application.id, statusSelect.value);
    });

    card.querySelector(".delete-button").addEventListener("click", () => {
      deleteApplication(application.id);
    });

    applicationList.append(card);
  });
}

function updateStatus(id, status) {
  applications = applications.map((application) =>
    application.id === id ? { ...application, status } : application,
  );
  saveApplications();
  render();
}

function deleteApplication(id) {
  applications = applications.filter((application) => application.id !== id);
  saveApplications();
  render();
}

function showMessage(message) {
  formMessage.textContent = message;
  window.setTimeout(() => {
    formMessage.textContent = "";
  }, 2500);
}

function formatDate(dateString) {
  return new Intl.DateTimeFormat("en-AU", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(dateString));
}

function getSampleApplications() {
  return [
    {
      id: "sample-1",
      company: "Canva",
      role: "Frontend Engineering Intern",
      appliedDate: "2026-05-02",
      status: "Applied",
      notes: "Tailored resume for React and accessibility experience.",
      createdAt: "2026-05-02T10:00:00.000Z",
    },
    {
      id: "sample-2",
      company: "Atlassian",
      role: "Software Engineering Intern",
      appliedDate: "2026-04-26",
      status: "Interview",
      notes: "Prepare behavioural examples and API project explanation.",
      createdAt: "2026-04-26T10:00:00.000Z",
    },
  ];
}
