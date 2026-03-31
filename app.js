/* =========================
   BLOCK ACCESS
========================= */
if (!localStorage.getItem("userEmail")) {
  window.location.href = "login.html";
}

import { db } from "./firebase.js";
import {
  ref as dbRef,
  push,
  onValue,
  remove,
  update,
  set
} from "https://www.gstatic.com/firebasejs/9.20.0/firebase-database.js";

/* =========================
   USER + ROLE
========================= */
let user = localStorage.getItem("userEmail");
let role = localStorage.getItem("role") || "faculty";

/* SHOW USER */
if (document.getElementById("userInfo")) {
  document.getElementById("userInfo").innerText =
    `Logged in as: ${user} (${role})`;
}

/* LOGOUT */
window.logout = () => {
  localStorage.clear();
  window.location.href = "login.html";
};

/* =========================
   WEEK SYSTEM
========================= */
function getWeekID() {
  let d = new Date();
  let first = d.getDate() - d.getDay();
  let start = new Date(d.setDate(first));
  return start.toISOString().slice(0, 10);
}
const week = getWeekID();

/* =========================
   LOCK STATUS
========================= */
let isLocked = false;

onValue(dbRef(db, `reports/${week}/locked`), snap => {
  isLocked = snap.val() === true;

  if (document.getElementById("lockStatus")) {
    document.getElementById("lockStatus").innerText =
      isLocked ? "🔒 Report Locked" : "🟢 Editable";
  }
});

/* =========================
   ADMIN CONTROLS
========================= */
if (role === "admin") {

  let lockBtn = document.createElement("button");
  lockBtn.innerText = "Lock Report";
  lockBtn.onclick = () =>
    set(dbRef(db, `reports/${week}/locked`), true);

  let unlockBtn = document.createElement("button");
  unlockBtn.innerText = "Unlock Report";
  unlockBtn.onclick = () =>
    set(dbRef(db, `reports/${week}/locked`), false);

  let reportBtn = document.createElement("button");
  reportBtn.innerText = "Generate Report";
  reportBtn.onclick = () =>
    window.location.href = "preview.html";

  document.body.appendChild(lockBtn);
  document.body.appendChild(unlockBtn);
  document.body.appendChild(reportBtn);
}

/* =========================
   SECTIONS
========================= */
const sections = [
  "Attendance","Assignments","Exams","Projects","Lab Work",
  "Quizzes","Events","Feedback","Meetings","Announcements",
  "Notes","Resources","Discussions","Extra Activities",
  "Reports Summary","Pending Tasks","Miscellaneous"
];

const container = document.getElementById("sections-container");

if (container) {

  sections.forEach((name, index) => {

    const div = document.createElement("div");

    div.innerHTML = `
      <h3>${name}</h3>
      <input type="file" id="file${index}">
      <button onclick="uploadFile(${index})">Upload</button>
      <div id="list${index}"></div>
    `;

    container.appendChild(div);

    const refDB = dbRef(db, `reports/${week}/section${index+1}`);

    onValue(refDB, snapshot => {

      const list = document.getElementById(`list${index}`);
      list.innerHTML = "";

      snapshot.forEach(child => {

        const d = child.val();

        const uploadTime = d.uploadTime || "Not Available";
        const approvalTime = d.approvalTime || "Not Available";

        const item = document.createElement("div");

        item.innerHTML = `
          <p><b>${d.fileName}</b></p>
          <p>Faculty: ${d.uploadedBy}</p>
          <p>Status: ${d.status}</p>
          <p>Uploaded: ${uploadTime}</p>
          <p>Approved: ${approvalTime}</p>
        `;

        /* DOWNLOAD */
        let link = document.createElement("a");
        link.href = d.fileData;
        link.innerText = "Download";
        item.appendChild(link);

        /* COORDINATOR */
        if (role === "coordinator" && !isLocked) {

          let approve = document.createElement("button");
          approve.innerText = "Approve";
          approve.onclick = () =>
            update(child.ref, {
              status: "approved",
              approvalTime: new Date().toLocaleString()
            });

          let reject = document.createElement("button");
          reject.innerText = "Reject";
          reject.onclick = () =>
            update(child.ref, {
              status: "rejected",
              approvalTime: new Date().toLocaleString()
            });

          item.appendChild(approve);
          item.appendChild(reject);
        }

        /* DELETE */
        if ((role === "admin" || role === "coordinator") && !isLocked) {
          let del = document.createElement("button");
          del.innerText = "Delete";
          del.onclick = () => remove(child.ref);
          item.appendChild(del);
        }

        list.appendChild(item);
      });

    });

  });
}

/* =========================
   UPLOAD FUNCTION
========================= */
window.uploadFile = function(index) {

  if (isLocked) {
    alert("Report Locked!");
    return;
  }

  const file = document.getElementById(`file${index}`).files[0];
  if (!file) return alert("Select file");

  const reader = new FileReader();

  reader.onload = async (e) => {

    await push(dbRef(db, `reports/${week}/section${index+1}`), {
      fileName: file.name,
      fileData: e.target.result,
      uploadedBy: user,

      status: "pending",

      uploadTime: new Date().toLocaleString(),   // FIXED
      approvalTime: null
    });

  };

  reader.readAsDataURL(file);
};

/* =========================
   REPORT PREVIEW (FIXED)
========================= */
if (document.getElementById("previewData")) {

  onValue(dbRef(db, `reports/${week}`), snap => {

    let report = "";

    report += "WEEKLY REPORT\n";
    report += "-----------------------------\n\n";

    snap.forEach(section => {

      if (section.key === "locked") return;

      report += `\nSECTION: ${section.key.toUpperCase()}\n`;
      report += "---------------------------------\n";

      let count = 1;

      section.forEach(entry => {

        let d = entry.val();

        if (d.status === "approved") {

          let uploadTime = d.uploadTime || "Not Available";
          let approvalTime = d.approvalTime || "Not Available";

          report += `
S.No: ${count++}
Faculty: ${d.uploadedBy}
Activity: ${d.fileName}
Uploaded On: ${uploadTime}
Approved On: ${approvalTime}
Status: ${d.status.toUpperCase()}
---------------------------\n
          `;
        }

      });

    });

    document.getElementById("previewData").innerText = report;
  });
}

/* =========================
   STEP 3 — PDF DOWNLOAD
========================= */
window.downloadPDF = function () {

  let tableHTML = `
  <h2>Weekly Report</h2>
  <table border="1" cellspacing="0" cellpadding="5">
    <tr>
      <th>S.No</th>
      <th>Faculty</th>
      <th>Activity</th>
      <th>Uploaded On</th>
      <th>Approved On</th>
      <th>Status</th>
    </tr>
  `;

  let count = 1;

  onValue(dbRef(db, `reports/${week}`), snap => {

    snap.forEach(section => {

      if (section.key === "locked") return;

      section.forEach(entry => {

        let d = entry.val();

        if (d.status === "approved") {

          tableHTML += `
            <tr>
              <td>${count++}</td>
              <td>${d.uploadedBy}</td>
              <td>${d.fileName}</td>
              <td>${d.uploadTime || "-"}</td>
              <td>${d.approvalTime || "-"}</td>
              <td>${d.status}</td>
            </tr>
          `;
        }

      });

    });

    tableHTML += "</table>";

    let win = window.open("", "", "width=800,height=600");
    win.document.write(tableHTML);
    win.document.close();
    win.print();

  }, { onlyOnce: true });
};