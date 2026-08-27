requireAdmin();

const user = getUser();
document.getElementById("welcomeMsg").textContent = "Hi, " + user.name + " (Admin)";

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

document.getElementById("eventForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const msg = document.getElementById("eventMsg");

  const payload = {
    title: document.getElementById("evTitle").value.trim(),
    description: document.getElementById("evDesc").value.trim(),
    category: document.getElementById("evCategory").value,
    date: document.getElementById("evDate").value,
    time: document.getElementById("evTime").value,
    venue: document.getElementById("evVenue").value.trim(),
    seatsAvailable: Number(document.getElementById("evSeats").value) || 100,
  };

  try {
    await apiRequest("/events", "POST", payload);
    msg.className = "msg success";
    msg.textContent = "Event created successfully!";
    document.getElementById("eventForm").reset();
    document.getElementById("evSeats").value = 100;
    loadAdminEvents();
  } catch (err) {
    msg.className = "msg error";
    msg.textContent = err.message;
  }
  setTimeout(() => (msg.className = "msg"), 2500);
});

async function loadAdminEvents() {
  const list = document.getElementById("adminEventsList");
  try {
    const events = await apiRequest("/events");
    if (events.length === 0) {
      list.innerHTML = '<p class="empty-state">No events created yet.</p>';
      return;
    }

    list.innerHTML = events
      .map(
        (ev) => `
      <div class="card event-card" style="margin-bottom:14px;">
        <span class="badge">${ev.category || "General"}</span>
        <h3>${ev.title}</h3>
        <p>${ev.description}</p>
        <p class="meta">📅 ${formatDate(ev.date)} ${ev.time ? "• " + ev.time : ""} &nbsp; 📍 ${ev.venue}</p>
        <p class="meta">🪑 ${ev.seatsAvailable} seats left</p>
        <div style="display:flex; gap:8px; margin-top:10px;">
          <button class="btn-small" onclick="viewRegistrations('${ev._id}', '${ev.title.replace(/'/g, "\\'")}')">View Registrations</button>
          <button class="btn-small btn-danger" onclick="deleteEvent('${ev._id}')">Delete</button>
        </div>
        <div id="regs-${ev._id}" style="margin-top:12px;"></div>
      </div>
    `
      )
      .join("");
  } catch (err) {
    list.innerHTML = `<p class="empty-state">Failed to load events: ${err.message}</p>`;
  }
}

async function viewRegistrations(eventId, title) {
  const box = document.getElementById("regs-" + eventId);
  box.innerHTML = "<p class='meta'>Loading registrations...</p>";
  try {
    const regs = await apiRequest("/registrations/event/" + eventId);
    if (regs.length === 0) {
      box.innerHTML = `<p class="meta">No students registered for "${title}" yet.</p>`;
      return;
    }
    box.innerHTML = `
      <table>
        <thead><tr><th>Name</th><th>Email</th><th>Department</th></tr></thead>
        <tbody>
          ${regs
            .map(
              (r) => `<tr><td>${r.student.name}</td><td>${r.student.email}</td><td>${r.student.department || "-"}</td></tr>`
            )
            .join("")}
        </tbody>
      </table>
    `;
  } catch (err) {
    box.innerHTML = `<p class="meta">Failed to load registrations: ${err.message}</p>`;
  }
}

async function deleteEvent(id) {
  if (!confirm("Delete this event? This cannot be undone.")) return;
  try {
    await apiRequest("/events/" + id, "DELETE");
    loadAdminEvents();
  } catch (err) {
    alert(err.message);
  }
}

loadAdminEvents();
