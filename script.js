
"use strict";

// MEDICARE - FRONTEND DEMO APPLICATION

const STORAGE = {
    patients: "medicare_patients",
    bills: "medicare_bills",
    user: "medicare_user"
};

let patients = JSON.parse(localStorage.getItem(STORAGE.patients)) || [];
let bills = JSON.parse(localStorage.getItem(STORAGE.bills)) || [];
let currentUser = JSON.parse(localStorage.getItem(STORAGE.user)) || null;
let toastTimer;
let patientPage = 1;
let billPage = 1;
const PAGE_SIZE = 5;

const $ = id => document.getElementById(id);

const money = amount => "₹" + Number(amount || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
});

const dateFormat = date => new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit", month: "short", year: "numeric"
});

const escapeHTML = value => String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));

function saveData() {
    localStorage.setItem(STORAGE.patients, JSON.stringify(patients));
    localStorage.setItem(STORAGE.bills, JSON.stringify(bills));
}

function showToast(message) {
    const toast = $("toast");
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
}

function makeId(prefix, list) {
    const numbers = list.map(item => Number(String(item.id).replace(prefix, "")) || 0);
    return prefix + String(Math.max(0, ...numbers) + 1).padStart(3, "0");
}

// DEMO LOGIN
$("loginForm").addEventListener("submit", event => {
    event.preventDefault();

    const email = $("loginEmail").value.trim().toLowerCase();
    const password = $("loginPassword").value;
    const error = $("loginError");

    error.textContent = "";

    if (!email || !password) {
        error.textContent = "Please enter email and password.";
        return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        error.textContent = "Please enter a valid email address.";
        return;
    }

    if (email !== "admin@medicare.com" || password !== "Admin@123") {
        error.textContent = "Invalid email or password. Please try again.";
        return;
    }

    currentUser = { name: "Admin", email };
    localStorage.setItem(STORAGE.user, JSON.stringify(currentUser));
    openApplication();
});

$("togglePassword").addEventListener("click", () => {
    const field = $("loginPassword");
    field.type = field.type === "password" ? "text" : "password";
    $("togglePassword").innerHTML = field.type === "password"
        ? '<i class="fa-regular fa-eye"></i>'
        : '<i class="fa-regular fa-eye-slash"></i>';
});

function openApplication() {
    $("loginPage").classList.add("hidden");
    $("app").classList.remove("hidden");
    $("userName").textContent = currentUser.name;
    $("todayDate").textContent = dateFormat(new Date());
    showPage("dashboard");
}

$("logoutBtn").addEventListener("click", () => {
    if (!confirm("Are you sure you want to logout?")) return;

    currentUser = null;
    localStorage.removeItem(STORAGE.user);
    $("app").classList.add("hidden");
    $("loginPage").classList.remove("hidden");
    $("loginForm").reset();
    showToast("Logged out successfully.");
});

// NAVIGATION
function showPage(page) {
    const pages = ["dashboard", "patients", "billing"];

    if (!pages.includes(page)) return;

    pages.forEach(name => {
        $(name + "Page").classList.toggle("hidden", name !== page);
    });

    document.querySelectorAll(".nav-link[data-page]").forEach(button => {
        button.classList.toggle("active", button.dataset.page === page);
    });

    const titles = {
        dashboard: ["Dashboard", "Welcome back! Here's your overview."],
        patients: ["Patients", "Manage and maintain patient records."],
        billing: ["Billing", "Manage patient bills and payments."]
    };

    $("pageHeading").textContent = titles[page][0];
    $("pageSubheading").textContent = titles[page][1];

    $("sidebar").classList.remove("open");

    renderAll();
}

document.querySelectorAll("[data-page]").forEach(button => {
    button.addEventListener("click", () => showPage(button.dataset.page));
});

$("menuToggle").addEventListener("click", () => {
    $("sidebar").classList.toggle("open");
});

// DASHBOARD
function renderDashboard() {
    $("totalPatients").textContent = patients.length;
    $("totalBills").textContent = bills.length;

    const paid = bills
        .filter(bill => bill.status === "Paid")
        .reduce((sum, bill) => sum + bill.total, 0);

    const pending = bills
        .filter(bill => bill.status === "Pending")
        .reduce((sum, bill) => sum + bill.total, 0);

    $("totalPaid").textContent = money(paid);
    $("totalPending").textContent = money(pending);

    const recent = [...patients]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 5);

    $("recentPatients").innerHTML = recent.length
        ? recent.map(patient => `
            <tr>
                <td><strong>${escapeHTML(patient.name)}</strong></td>
                <td>${escapeHTML(patient.id)}</td>
                <td>${dateFormat(patient.createdAt)}</td>
            </tr>
        `).join("")
        : '<tr><td colspan="3">No patients registered yet.</td></tr>';
}

// PATIENT MANAGEMENT
function renderPatients() {
    const search = $("patientSearch").value.trim().toLowerCase();
    const gender = $("genderFilter").value;
    const sort = $("patientSort").value;
    let filtered = patients.filter(p => p.name.toLowerCase().includes(search) && (!gender || p.gender === gender));
    filtered.sort((a,b) => sort === "oldest" ? new Date(a.createdAt)-new Date(b.createdAt)
        : sort === "name-asc" ? a.name.localeCompare(b.name)
        : sort === "name-desc" ? b.name.localeCompare(a.name)
        : new Date(b.createdAt)-new Date(a.createdAt));
    const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    patientPage = Math.min(patientPage, pages);
    const shown = filtered.slice((patientPage-1)*PAGE_SIZE, patientPage*PAGE_SIZE);
    $("patientsTable").innerHTML = shown.length ? shown.map(patient => `
        <tr>
            <td><strong>${escapeHTML(patient.id)}</strong></td><td>${escapeHTML(patient.name)}</td>
            <td>${escapeHTML(patient.age)}</td><td>${escapeHTML(patient.gender)}</td>
            <td>${escapeHTML(patient.phone)}</td><td>${escapeHTML(patient.email)}</td><td>${dateFormat(patient.createdAt)}</td>
            <td><div class="table-actions">
                <button class="action-btn" data-action="view-patient" data-id="${escapeHTML(patient.id)}" title="View"><i class="fa-regular fa-eye"></i></button>
                <button class="action-btn" data-action="edit-patient" data-id="${escapeHTML(patient.id)}" title="Edit"><i class="fa-regular fa-pen-to-square"></i></button>
                <button class="action-btn" data-action="delete-patient" data-id="${escapeHTML(patient.id)}" title="Delete"><i class="fa-regular fa-trash-can"></i></button>
            </div></td>
        </tr>`).join("") : '<tr><td colspan="8">No matching patients found.</td></tr>';
    $("patientCount").textContent = `Showing ${filtered.length ? (patientPage-1)*PAGE_SIZE+1 : 0}-${Math.min(patientPage*PAGE_SIZE,filtered.length)} of ${filtered.length} matching patients`;
    renderPagination("patientPagination", patientPage, pages, page => { patientPage=page; renderPatients(); });
}

$("patientSearch").addEventListener("input", () => { patientPage=1; renderPatients(); });
$("genderFilter").addEventListener("change", () => { patientPage=1; renderPatients(); });
$("patientSort").addEventListener("change", () => { patientPage=1; renderPatients(); });
$("exportPatientsBtn").addEventListener("click", exportPatientsCSV);
$("addPatientBtn").addEventListener("click", () => openPatientForm());

// BILLING MANAGEMENT
function renderBills() {
    const search = $("billSearch").value.trim().toLowerCase();
    const status = $("billStatusFilter").value;
    const sort = $("billSort").value;
    let filtered = bills.filter(bill => {
        const patient = patients.find(p => p.id === bill.patientId);
        const name = patient ? patient.name.toLowerCase() : "";
        return (bill.id.toLowerCase().includes(search) || name.includes(search) || bill.description.toLowerCase().includes(search)) && (!status || bill.status === status);
    });
    filtered.sort((a,b) => sort === "oldest" ? new Date(a.createdAt)-new Date(b.createdAt)
        : sort === "amount-high" ? b.total-a.total
        : sort === "amount-low" ? a.total-b.total
        : new Date(b.createdAt)-new Date(a.createdAt));
    const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    billPage = Math.min(billPage, pages);
    const shown = filtered.slice((billPage-1)*PAGE_SIZE, billPage*PAGE_SIZE);
    $("billsTable").innerHTML = shown.length ? shown.map(bill => {
        const patient = patients.find(p => p.id === bill.patientId);
        return `<tr>
            <td><strong>${escapeHTML(bill.id)}</strong></td><td>${escapeHTML(patient?.name || "Deleted patient")}</td>
            <td>${escapeHTML(bill.description)}</td><td>${money(bill.amount)}</td><td>${money(bill.tax)}</td>
            <td><strong>${money(bill.total)}</strong></td><td><span class="status ${escapeHTML(bill.status)}">${escapeHTML(bill.status)}</span></td>
            <td>${dateFormat(bill.createdAt)}</td><td><div class="table-actions">
                <button class="action-btn" data-action="view-bill" data-id="${escapeHTML(bill.id)}" title="View"><i class="fa-regular fa-eye"></i></button>
                <button class="action-btn" data-action="edit-bill" data-id="${escapeHTML(bill.id)}" title="Edit"><i class="fa-regular fa-pen-to-square"></i></button>
                <button class="action-btn" data-action="delete-bill" data-id="${escapeHTML(bill.id)}" title="Delete"><i class="fa-regular fa-trash-can"></i></button>
                ${bill.status === "Pending" ? `<button class="action-btn" data-action="pay-bill" data-id="${escapeHTML(bill.id)}" title="Demo payment"><i class="fa-solid fa-credit-card"></i></button>` : ""}
                <button class="action-btn" data-action="payment-details" data-id="${escapeHTML(bill.id)}" title="Payment details"><i class="fa-solid fa-receipt"></i></button>
            </div></td></tr>`;
    }).join("") : '<tr><td colspan="9">No bills found.</td></tr>';
    const paid = bills.filter(b=>b.status==="Paid").reduce((s,b)=>s+b.total,0);
    const pending = bills.filter(b=>b.status==="Pending").reduce((s,b)=>s+b.total,0);
    $("billingCount").textContent = bills.length;
    $("billingPaid").textContent = money(paid);
    $("billingPending").textContent = money(pending);
    $("billCount").textContent = `Showing ${filtered.length ? (billPage-1)*PAGE_SIZE+1 : 0}-${Math.min(billPage*PAGE_SIZE,filtered.length)} of ${filtered.length} matching bills`;
    renderPagination("billPagination", billPage, pages, page => { billPage=page; renderBills(); });
}

$("billSearch").addEventListener("input", () => { billPage=1; renderBills(); });
$("billStatusFilter").addEventListener("change", () => { billPage=1; renderBills(); });
$("billSort").addEventListener("change", () => { billPage=1; renderBills(); });
$("exportBillsBtn").addEventListener("click", exportBillsCSV);
$("addBillBtn").addEventListener("click", () => openBillForm());

// PAGINATION AND CSV EXPORT
function renderPagination(id, current, total, changePage) {
    const box = $(id);
    if (total <= 1) { box.innerHTML = ""; return; }
    box.innerHTML = `<span>Page ${current} of ${total}</span>
        <button type="button" data-p="${current-1}" ${current===1?"disabled":""}>Previous</button>
        ${Array.from({length:total},(_,i)=>`<button type="button" data-p="${i+1}" class="${i+1===current?"active":""}">${i+1}</button>`).join("")}
        <button type="button" data-p="${current+1}" ${current===total?"disabled":""}>Next</button>`;
    box.querySelectorAll("button[data-p]").forEach(btn => btn.addEventListener("click",()=>changePage(Number(btn.dataset.p))));
}
function downloadCSV(filename, rows) {
    if (!rows.length) return showToast("No records available to export.");
    const csv = rows.map(row=>row.map(value=>`"${String(value ?? "").replace(/"/g,'""')}"`).join(",")).join("\\r\\n");
    const blob = new Blob(["\\uFEFF"+csv],{type:"text/csv;charset=utf-8;"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href=url; a.download=filename;
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
    showToast("CSV file downloaded successfully.");
}
function exportPatientsCSV() {
    const term=$("patientSearch").value.trim().toLowerCase(), gender=$("genderFilter").value;
    const rows=patients.filter(p=>p.name.toLowerCase().includes(term)&&(!gender||p.gender===gender));
    downloadCSV("medicare-patients.csv",[["Patient ID","Name","Age","Gender","Phone","Email","Address","Created Date"],
        ...rows.map(p=>[p.id,p.name,p.age,p.gender,p.phone,p.email,p.address,dateFormat(p.createdAt)])]);
}
function exportBillsCSV() {
    const term=$("billSearch").value.trim().toLowerCase(), status=$("billStatusFilter").value;
    const rows=bills.filter(b=>{const p=patients.find(x=>x.id===b.patientId);return (b.id.toLowerCase().includes(term)||(p?.name||"").toLowerCase().includes(term)||b.description.toLowerCase().includes(term))&&(!status||b.status===status);});
    downloadCSV("medicare-bills.csv",[["Bill ID","Patient","Description","Amount","Tax","Total","Status","Created Date","Payment ID"],
        ...rows.map(b=>[b.id,patients.find(p=>p.id===b.patientId)?.name||"Deleted patient",b.description,b.amount,b.tax,b.total,b.status,dateFormat(b.createdAt),b.paymentId||""])]);
}

// MODAL MANAGEMENT
function openModal(title, description, content) {
    $("modalTitle").textContent = title;
    $("modalDescription").textContent = description;
    $("modalBody").innerHTML = content;
    $("modalOverlay").classList.remove("hidden");
}

function closeModal() {
    $("modalOverlay").classList.add("hidden");
    $("modalBody").innerHTML = "";
}

$("closeModal").addEventListener("click", closeModal);

$("modalOverlay").addEventListener("click", event => {
    if (event.target === $("modalOverlay")) closeModal();
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeModal();
});

function openPatientForm(patient = null) {
    const editing = !!patient;

    openModal(
        editing ? "Edit Patient" : "Add New Patient",
        editing ? "Update patient information." : "Enter patient details to register.",
        `
        <form id="patientForm">
            <div class="form-grid">
                <div class="field full">
                    <label>Patient Name *</label>
                    <input name="name" required maxlength="80" value="${escapeHTML(patient?.name || "")}" placeholder="Enter full name">
                </div>
                <div class="field">
                    <label>Age *</label>
                    <input name="age" type="number" min="1" max="120" required value="${escapeHTML(patient?.age || "")}" placeholder="Age">
                </div>
                <div class="field">
                    <label>Gender *</label>
                    <select name="gender" required>
                        <option value="">Select gender</option>
                        ${["Male", "Female", "Other"].map(g => `<option value="${g}" ${patient?.gender === g ? "selected" : ""}>${g}</option>`).join("")}
                    </select>
                </div>
                <div class="field">
                    <label>Phone Number *</label>
                    <input name="phone" type="tel" pattern="[0-9]{10}" maxlength="10" required value="${escapeHTML(patient?.phone || "")}" placeholder="10 digit number">
                </div>
                <div class="field">
                    <label>Email Address *</label>
                    <input name="email" type="email" required value="${escapeHTML(patient?.email || "")}" placeholder="patient@email.com">
                </div>
                <div class="field full">
                    <label>Address *</label>
                    <textarea name="address" required maxlength="300" placeholder="Enter full address">${escapeHTML(patient?.address || "")}</textarea>
                </div>
            </div>
            <div class="modal-submit">
                <button type="button" class="secondary-btn" data-action="close-modal">Cancel</button>
                <button type="submit" class="primary-btn">${editing ? "Save Changes" : "Add Patient"}</button>
            </div>
        </form>
        `
    );

    $("patientForm").addEventListener("submit", event => {
        event.preventDefault();

        const data = Object.fromEntries(new FormData(event.target));
        data.age = Number(data.age);
        data.phone = data.phone.trim();
        data.name = data.name.trim();
        data.email = data.email.trim().toLowerCase();

        if (data.age < 1 || data.age > 120) {
            showToast("Age must be between 1 and 120.");
            return;
        }

        if (!/^[0-9]{10}$/.test(data.phone)) {
            showToast("Enter a valid 10-digit phone number.");
            return;
        }

        const duplicate = patients.some(p =>
            p.email.toLowerCase() === data.email && p.id !== patient?.id
        );

        if (duplicate) {
            showToast("A patient with this email already exists.");
            return;
        }

        if (editing) {
            Object.assign(patient, data, { updatedAt: new Date().toISOString() });
            showToast("Patient updated successfully.");
        } else {
            patients.push({
                ...data,
                id: makeId("PAT", patients),
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            });
            showToast("Patient added successfully.");
        }

        saveData();
        closeModal();
        renderAll();
    });
}

// PATIENT DETAILS
function viewPatient(id) {
    const p = patients.find(item => item.id === id);
    if (!p) return showToast("Patient not found.");

    openModal("Patient Details", "Complete patient information.", `
        <div class="detail-list">
            ${[
                ["Patient ID", p.id],
                ["Patient Name", p.name],
                ["Age", p.age],
                ["Gender", p.gender],
                ["Phone Number", p.phone],
                ["Email", p.email],
                ["Address", p.address],
                ["Created Date", dateFormat(p.createdAt)],
                ["Updated Date", dateFormat(p.updatedAt)]
            ].map(([label, value]) => `
                <div class="detail-item">
                    <span>${escapeHTML(label)}</span>
                    <strong>${escapeHTML(value)}</strong>
                </div>
            `).join("")}
        </div>
    `);
}

function deletePatient(id) {
    const p = patients.find(item => item.id === id);
    if (!p) return showToast("Patient not found.");

    if (bills.some(b => b.patientId === id)) {
        return showToast("Cannot delete patient with existing bills.");
    }

    if (!confirm(`Delete patient ${p.name}? This action cannot be undone.`)) return;

    patients = patients.filter(item => item.id !== id);
    saveData();
    renderAll();
    showToast("Patient deleted successfully.");
}

// BILL FORMS
function openBillForm(bill = null) {
    if (!patients.length) {
        showToast("Please add a patient before creating a bill.");
        return;
    }

    const editing = !!bill;

    openModal(
        editing ? "Edit Bill" : "Create New Bill",
        "Enter billing information.",
        `
        <form id="billForm">
            <div class="form-grid">
                <div class="field full">
                    <label>Select Patient *</label>
                    <select name="patientId" required>
                        <option value="">Choose patient</option>
                        ${patients.map(p => `
                            <option value="${escapeHTML(p.id)}" ${bill?.patientId === p.id ? "selected" : ""}>
                                ${escapeHTML(p.name)} (${escapeHTML(p.id)})
                            </option>
                        `).join("")}
                    </select>
                </div>
                <div class="field full">
                    <label>Service / Description *</label>
                    <input name="description" required maxlength="120" value="${escapeHTML(bill?.description || "")}" placeholder="e.g. Consultation">
                </div>
                <div class="field">
                    <label>Amount (₹) *</label>
                    <input name="amount" id="billAmount" type="number" min="0.01" step="0.01" required value="${bill?.amount ?? ""}" placeholder="Enter amount">
                </div>
                <div class="field">
                    <label>Tax (₹) *</label>
                    <input name="tax" id="billTax" type="number" min="0" step="0.01" required value="${bill?.tax ?? 0}" placeholder="Enter tax">
                </div>
                <div class="field full">
                    <label>Payment Status</label>
                    <select name="status" ${editing && bill?.status === "Paid" ? "disabled" : ""}>
                        <option value="Pending" ${!bill || bill.status === "Pending" ? "selected" : ""}>Pending</option>
                        <option value="Failed" ${bill?.status === "Failed" ? "selected" : ""}>Failed</option>
                        <option value="Cancelled" ${bill?.status === "Cancelled" ? "selected" : ""}>Cancelled</option>
                    </select>
                </div>
            </div>
            <div class="modal-note">Total Amount = Amount + Tax. New bills are Pending by default.</div>
            <div class="modal-submit">
                <button type="button" class="secondary-btn" data-action="close-modal">Cancel</button>
                <button type="submit" class="primary-btn">${editing ? "Update Bill" : "Create Bill"}</button>
            </div>
        </form>
        `
    );

    $("billForm").addEventListener("submit", event => {
        event.preventDefault();

        const data = Object.fromEntries(new FormData(event.target));
        data.amount = Number(data.amount);
        data.tax = Number(data.tax);

        if (!patients.some(p => p.id === data.patientId)) {
            showToast("Selected patient not found.");
            return;
        }

        if (!Number.isFinite(data.amount) || data.amount <= 0 ||
            !Number.isFinite(data.tax) || data.tax < 0) {
            showToast("Enter valid amount and tax.");
            return;
        }

        const updated = {
            patientId: data.patientId,
            description: data.description.trim(),
            amount: data.amount,
            tax: data.tax,
            total: Number((data.amount + data.tax).toFixed(2)),
            status: editing && bill.status === "Paid" ? "Paid" : data.status,
            updatedAt: new Date().toISOString()
        };

        if (editing) {
            Object.assign(bill, updated);
            showToast("Bill updated successfully.");
        } else {
            bills.push({
                ...updated,
                id: makeId("BILL", bills),
                createdAt: new Date().toISOString(),
                paymentId: null
            });
            showToast("Bill created successfully.");
        }

        saveData();
        closeModal();
        renderAll();
    });
}

// BILL DETAILS
function viewBill(id) {
    const bill = bills.find(b => b.id === id);
    if (!bill) return showToast("Bill not found.");

    const patient = patients.find(p => p.id === bill.patientId);

    openModal("Bill Details", "Complete billing information.", `
        <div class="detail-list">
            ${[
                ["Bill ID", bill.id],
                ["Patient Name", patient?.name || "Deleted patient"],
                ["Description", bill.description],
                ["Amount", money(bill.amount)],
                ["Tax", money(bill.tax)],
                ["Total Amount", money(bill.total)],
                ["Payment Status", bill.status],
                ["Created Date", dateFormat(bill.createdAt)],
                ["Updated Date", dateFormat(bill.updatedAt)]
            ].map(([label, value]) => `
                <div class="detail-item">
                    <span>${escapeHTML(label)}</span>
                    <strong>${escapeHTML(value)}</strong>
                </div>
            `).join("")}
        </div>
    `);
}

function deleteBill(id) {
    const bill = bills.find(b => b.id === id);
    if (!bill) return showToast("Bill not found.");

    if (!confirm(`Delete bill ${id}?`)) return;

    bills = bills.filter(b => b.id !== id);
    saveData();
    renderAll();
    showToast("Bill deleted successfully.");
}

// PAYMENT DEMO ONLY
function payBill(id) {
    const bill = bills.find(b => b.id === id);
    if (!bill) return showToast("Bill not found.");
    if (bill.status !== "Pending") return showToast("This bill cannot be paid.");

    const patient = patients.find(p => p.id === bill.patientId);

    const confirmed = confirm(
        `DEMO PAYMENT\n\nPatient: ${patient?.name || "Patient"}\nBill: ${bill.id}\nAmount: ${money(bill.total)}\n\nConfirm demo payment?`
    );

    if (!confirmed) return;

    bill.status = "Paid";
    bill.paymentId = "DEMO-PAY-" + Date.now();
    bill.updatedAt = new Date().toISOString();

    saveData();
    renderAll();

    showToast("Demo payment marked as Paid. No real money was charged.");
}

function paymentDetails(id) {
    const bill = bills.find(b => b.id === id);
    if (!bill) return showToast("Bill not found.");

    openModal("Payment Details", "Payment transaction information.", `
        <div class="detail-list">
            <div class="detail-item"><span>Bill ID</span><strong>${escapeHTML(bill.id)}</strong></div>
            <div class="detail-item"><span>Amount</span><strong>${money(bill.total)}</strong></div>
            <div class="detail-item"><span>Payment Status</span><strong>${escapeHTML(bill.status)}</strong></div>
            <div class="detail-item"><span>Payment ID</span><strong>${escapeHTML(bill.paymentId || "Not paid")}</strong></div>
        </div>
        <div class="modal-note">This prototype uses simulated payments. It does not connect to Razorpay.</div>
    `);
}

// EVENT HANDLING
document.addEventListener("click", event => {
    const button = event.target.closest("[data-action]");
    if (!button) return;

    const { action, id } = button.dataset;

    switch (action) {
        case "add-patient":
            showPage("patients");
            openPatientForm();
            break;

        case "add-bill":
            showPage("billing");
            openBillForm();
            break;

        case "view-patient":
            viewPatient(id);
            break;

        case "edit-patient": {
            const patient = patients.find(p => p.id === id);
            if (patient) openPatientForm(patient);
            else showToast("Patient not found.");
            break;
        }

        case "delete-patient":
            deletePatient(id);
            break;

        case "view-bill":
            viewBill(id);
            break;

        case "edit-bill": {
            const bill = bills.find(b => b.id === id);
            if (bill) openBillForm(bill);
            else showToast("Bill not found.");
            break;
        }

        case "delete-bill":
            deleteBill(id);
            break;

        case "pay-bill":
            payBill(id);
            break;

        case "payment-details":
            paymentDetails(id);
            break;

        case "close-modal":
            closeModal();
            break;
    }
});

document.querySelectorAll("[data-go]").forEach(button => {
    button.addEventListener("click", () => showPage(button.dataset.go));
});

// REFRESH ALL VIEWS
function renderAll() {
    renderDashboard();
    renderPatients();
    renderBills();
}

// INITIALIZATION
if (currentUser) {
    openApplication();
} else {
    $("loginPage").classList.remove("hidden");
    $("app").classList.add("hidden");
}
