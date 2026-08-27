requireLogin();

const user = getUser();
document.getElementById("welcomeMsg").textContent = "Hi, " + user.name;

function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

async function loadEvents() {
  const grid = document.getElementById("eventsGrid");
  try {
    const events = await apiRequest("/events");
    if (events.length === 0) {
      grid.innerHTML = '<p class="empty-state">No events posted yet. Check back soon!</p>';
      return;
    }

    grid.innerHTML = events
      .map(
        (ev) => `
      <div class="card event-card">
        <span class="badge">${ev.category || "General"}</span>
        <h3>${ev.title}</h3>
        <p>${ev.description}</p>
        <p class="meta">📅 ${formatDate(ev.date)} ${ev.time ? "• " + ev.time : ""}</p>
        <p class="meta">📍 ${ev.venue}</p>
        <p class="meta">🪑 ${ev.seatsAvailable} seats left</p>
        <button class="btn-small" ${ev.seatsAvailable <= 0 ? "disabled" : ""} onclick="registerForEvent('${ev._id}')">
          ${ev.seatsAvailable <= 0 ? "Full" : "Register"}
        </button>
      </div>
    `
      )
      .join("");
  } catch (err) {
    grid.innerHTML = `<p class="empty-state">Failed to load events: ${err.message}</p>`;
  }
}

async function registerForEvent(eventId) {
  const msg = document.getElementById("eventsMsg");
  try {
    await apiRequest("/registrations/" + eventId, "POST");
    msg.className = "msg success";
    msg.textContent = "Registered successfully!";
    loadEvents();
    loadMyRegistrations();
  } catch (err) {
    msg.className = "msg error";
    msg.textContent = err.message;
  }
  setTimeout(() => (msg.className = "msg"), 2500);
}

async function loadMyRegistrations() {
  const body = document.getElementById("myRegistrationsBody");
  try {
    const regs = await apiRequest("/registrations/my");
    if (regs.length === 0) {
      body.innerHTML = '<tr><td colspan="4" class="empty-state">You haven\'t registered for any events yet.</td></tr>';
      return;
    }
    body.innerHTML = regs
      .filter((r) => r.event) // skip if event was deleted
      .map(
        (r) => `
      <tr>
        <td>${r.event.title}</td>
        <td>${formatDate(r.event.date)}</td>
        <td>${r.event.venue}</td>
        <td><button class="btn-small btn-danger" onclick="cancelRegistration('${r._id}')">Cancel</button></td>
      </tr>
    `
      )
      .join("");
  } catch (err) {
    body.innerHTML = `<tr><td colspan="4" class="empty-state">Failed to load: ${err.message}</td></tr>`;
  }
}

async function cancelRegistration(id) {
  if (!confirm("Cancel this registration?")) return;
  try {
    await apiRequest("/registrations/" + id, "DELETE");
    loadEvents();
    loadMyRegistrations();
  } catch (err) {
    alert(err.message);
  }
}

loadEvents();
loadMyRegistrations();
