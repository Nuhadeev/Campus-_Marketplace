let activeUser = null;
let editingListingId = null;

function ajaxRequest(method, url, data, callback) {
    const xhr = new XMLHttpRequest();
    xhr.open(method, url, true);
    xhr.onreadystatechange = function () {
        if (xhr.readyState === 4 && xhr.status === 200) {
            callback(JSON.parse(xhr.responseText));
        }
    };
    xhr.send(data);
}

function capitalize(text) {
    if (!text) return "";
    return text.charAt(0).toUpperCase() + text.slice(1);
}

function homePageFor(user) {
    if (user.role == "admin") return "admin_dashboard.html";
    return "index.html";
}

function logout() {
    ajaxRequest("GET", "backend/logout.php", null, function () {
        location.href = "login.html";
    });
}

function el(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.setAttribute("class", className);
    if (text !== undefined) element.textContent = text;
    return element;
}

function makeButton(label, className, onClick) {
    const button = el("button", "btn btn-small " + className, label);
    button.setAttribute("type", "button");
    button.onclick = onClick;
    return button;
}

function makeCell(content) {
    const cell = document.createElement("td");
    if (typeof content == "string") cell.textContent = content;
    else cell.append(content);
    return cell;
}

function val(id) {
    return document.getElementById(id).value.trim();
}

let statusTimer;
function showStatus(message, type) {
    const box = document.getElementById("form-status");
    if (box == null) return;
    box.textContent = message;
    box.setAttribute("class", "status " + (type || ""));
    clearTimeout(statusTimer);
    statusTimer = setTimeout(function () {
        box.textContent = "";
        box.setAttribute("class", "status");
    }, 6000);
}

function setError(id, message) {
    const span = document.getElementById(id + "-error");
    const input = document.getElementById(id);
    if (span) span.textContent = message;
    if (input) {
        if (message == "") {
            input.classList.remove("invalid");
            input.setAttribute("aria-invalid", "false");
        } else {
            input.classList.add("invalid");
            input.setAttribute("aria-invalid", "true");
        }
    }
    return message;
}

function failForm() {
    showStatus("Please fix the highlighted fields.", "err");
    const bad = document.querySelector(".invalid");
    if (bad) bad.focus();
    return false;
}

function setupNav(user) {
    const toggle = document.querySelector(".nav-toggle");
    const nav = document.getElementById("main-nav");
    if (toggle && nav) {
        toggle.onclick = function () {
            const open = nav.classList.toggle("open");
            toggle.setAttribute("aria-expanded", String(open));
        };
    }
    const items = document.querySelectorAll("[data-role]");
    for (let i = 0; i < items.length; i++) {
        const role = items[i].getAttribute("data-role");
        items[i].hidden = !(user != null && user.role == role);
    }
}

function startPage(roles, onReady) {
    ajaxRequest("GET", "backend/session.php", null, function (res) {
        if (res.status !== "authenticated" || res.user == null) {
            location.href = "login.html";
            return;
        }
        const user = res.user;
        if (roles && roles.indexOf(user.role) == -1) {
            location.href = homePageFor(user);
            return;
        }
        activeUser = user;
        setupNav(user);
        enhanceForms();
        if (onReady) onReady(user);
    });
}

function startPublicPage() {
    setupNav(null);
    enhanceForms();
}

function fillCategorySelect(id, categories) {
    const select = document.getElementById(id);
    for (let i = 0; i < categories.length; i++) {
        const option = el("option", "", categories[i].name);
        option.setAttribute("value", categories[i].category_id);
        select.append(option);
    }
}

function passwordStrength(pw) {
    let score = 0;
    if (pw.length >= 8) score++;
    if (pw.length >= 12) score++;
    if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
    if (/[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    if (pw == "") return "";
    return ["Weak", "Weak", "Fair", "Good", "Strong", "Strong"][score];
}

function addPasswordToggle(input) {
    const wrap = el("div", "pw-wrap");
    input.parentNode.insertBefore(wrap, input);
    wrap.append(input);
    const button = el("button", "pw-toggle", "Show");
    button.setAttribute("type", "button");
    button.setAttribute("aria-label", "Show password");
    button.onclick = function () {
        const hidden = input.type == "password";
        input.type = hidden ? "text" : "password";
        button.textContent = hidden ? "Hide" : "Show";
        button.setAttribute("aria-label", hidden ? "Hide password" : "Show password");
    };
    wrap.append(button);
}

function addStrengthMeter(input) {
    const meter = el("div", "strength");
    const bar = el("div", "strength-bar");
    bar.append(document.createElement("span"));
    const text = el("small", "strength-text");
    text.setAttribute("aria-live", "polite");
    meter.append(bar);
    meter.append(text);
    input.closest(".field").querySelector(".hint").after(meter);
    input.addEventListener("input", function () {
        const level = passwordStrength(input.value);
        meter.setAttribute("data-level", level.toLowerCase());
        text.textContent = (level == "") ? "" : "Strength: " + level;
    });
}

function addCounter(area) {
    const counter = el("small", "counter");
    counter.setAttribute("aria-live", "polite");
    area.after(counter);
    function update() {
        counter.textContent = area.value.length + " / " + area.maxLength;
    }
    area.addEventListener("input", update);
    update();
}

function enhanceForms() {
    const passwords = document.querySelectorAll('input[type="password"]');
    for (let i = 0; i < passwords.length; i++) addPasswordToggle(passwords[i]);

    const strong = document.querySelector("input[data-password]");
    if (strong) addStrengthMeter(strong);

    const areas = document.querySelectorAll("textarea[maxlength]");
    for (let i = 0; i < areas.length; i++) addCounter(areas[i]);
}

function initLogin() {
    startPublicPage();
}

function validateLoginForm() {
    let fail = "";
    fail += setError("email", validateEmail(val("email")));
    fail += setError("password", validateLoginPassword(document.getElementById("password").value));
    return fail == "";
}

function handleLogin(form) {
    if (!validateLoginForm()) return failForm();

    const formData = new FormData(form);
    ajaxRequest("POST", "backend/login.php", formData, function (res) {
        if (res.status === "success") {
            showStatus("Login successful. Redirecting...", "ok");
            setTimeout(function () { location.href = homePageFor(res.user); }, 600);
        } else {
            showStatus(res.message, "err");
        }
    });
    return false;
}

function initRegister() {
    startPublicPage();
}

function validateRegisterForm() {
    const password = document.getElementById("password").value;
    const confirm = document.getElementById("confirm").value;
    let fail = "";
    fail += setError("name", validateName(val("name")));
    fail += setError("email", validateEmail(val("email")));
    fail += setError("phone", validatePhone(val("phone")));
    fail += setError("password", validatePassword(password));
    fail += setError("confirm", validateConfirm(password, confirm));
    return fail == "";
}

function handleRegister(form) {
    if (!validateRegisterForm()) return failForm();

    const formData = new FormData(form);
    ajaxRequest("POST", "backend/register.php", formData, function (res) {
        if (res.status === "success") {
            showStatus(res.message, "ok");
            setTimeout(function () { location.href = "login.html"; }, 900);
        } else {
            showStatus(res.message, "err");
        }
    });
    return false;
}

function makeCard(listing) {
    const card = el("article", "card");
    const img = el("div", "card-img", listing.image ? "" : listing.category_icon);
    img.setAttribute("aria-hidden", "true");
    if (listing.image) {
        const pic = document.createElement("img");
        pic.src = listing.image;
        pic.alt = listing.title;
        pic.style.width = "100%";
        pic.style.height = "100%";
        pic.style.objectFit = "cover";
        img.append(pic);
    }
    const body = el("div", "card-body");
    body.append(el("span", "badge", listing.category_name));
    body.append(el("h3", "", listing.title));
    body.append(el("p", "price", Number(listing.price) + " SAR"));
    body.append(el("p", "muted", capitalize(listing.item_condition) + " · Seller: " + listing.seller_name));
    const actions = el("div", "card-actions");
    const link = el("a", "btn btn-small", "View details");
    link.setAttribute("href", "listing_details.html?id=" + listing.listing_id);
    actions.append(link);
    body.append(actions);
    card.append(img);
    card.append(body);
    return card;
}

let categoriesLoaded = false;
function showListings() {
    const grid = document.getElementById("listing-grid");
    const query = encodeURIComponent(val("search"));
    const category = encodeURIComponent(document.getElementById("category").value);
    const sortBy = encodeURIComponent(document.getElementById("sort").value);

    const url = "backend/listings.php?search=" + query + "&category=" + category + "&sort=" + sortBy;
    ajaxRequest("GET", url, null, function (res) {
        if (!categoriesLoaded && res.categories) {
            fillCategorySelect("category", res.categories);
            categoriesLoaded = true;
        }
        const items = res.listings || [];
        grid.innerHTML = "";
        for (let i = 0; i < items.length; i++) grid.append(makeCard(items[i]));
        document.getElementById("empty-state").hidden = items.length > 0;
        document.getElementById("result-count").textContent = "(" + items.length + " found)";
    });
}

function initHome() {
    startPage(null, function (user) {
        document.getElementById("seller-hint").hidden = (user.role != "buyer");
        showListings();
    });
}

function deleteListing(id) {
    if (!confirm("Delete this listing permanently?")) return;
    const formData = new FormData();
    formData.append("action", "delete");
    formData.append("listing_id", id);
    ajaxRequest("POST", "backend/listings.php", formData, function () {
        location.href = "index.html";
    });
}

function markAsSold(id) {
    const formData = new FormData();
    formData.append("action", "sold");
    formData.append("listing_id", id);
    ajaxRequest("POST", "backend/listings.php", formData, function () {
        location.reload();
    });
}

function initDetails() {
    startPage(null, function (user) {
        const id = new URLSearchParams(location.search).get("id");
        const box = document.getElementById("item-detail");

        ajaxRequest("GET", "backend/listings.php?id=" + encodeURIComponent(id || ""), null, function (res) {
            box.innerHTML = "";
            if (res.status !== "success" || !res.listing) {
                const message = el("p", "empty", "Item not found. ");
                const back = el("a", "", "Back to listings");
                back.setAttribute("href", "index.html");
                message.append(back);
                box.append(message);
                return;
            }

            const listing = res.listing;
            document.title = listing.title + " | Campus Market";

            const picture = el("div", "detail-img", listing.image ? "" : listing.category_icon);
            picture.setAttribute("aria-hidden", "true");
            if (listing.image) {
                const pic = document.createElement("img");
                pic.src = listing.image;
                pic.alt = listing.title;
                pic.style.width = "100%";
                pic.style.height = "100%";
                pic.style.objectFit = "cover";
                picture.append(pic);
            }

            const info = el("div");
            info.append(el("span", "badge", listing.category_name));
            info.append(el("h1", "", listing.title));
            info.append(el("p", "price", Number(listing.price) + " SAR"));
            const condition = el("p");
            condition.append(el("strong", "", "Condition: "));
            condition.append(document.createTextNode(capitalize(listing.item_condition)));
            info.append(condition);
            info.append(el("p", "", listing.description));
            info.append(el("p", "muted", "Seller: " + listing.seller_name));
            if (listing.status == "sold") info.append(el("span", "badge sold", "Sold"));

            const actions = el("div", "card-actions");
            const contactButton = makeButton("Contact Seller", "", function () {
                const panel = document.getElementById("contact-panel");
                panel.hidden = !panel.hidden;
            });
            actions.append(contactButton);

            if (user.user_id == listing.user_id) {
                const edit = el("a", "btn btn-small btn-outline", "Edit");
                edit.setAttribute("href", "add_listing.html?edit=" + listing.listing_id);
                actions.append(edit);
                if (listing.status == "active") {
                    actions.append(makeButton("Mark as sold", "btn-ok", function () { markAsSold(listing.listing_id); }));
                }
                actions.append(makeButton("Delete", "btn-danger", function () { deleteListing(listing.listing_id); }));
            }
            info.append(actions);
            box.append(picture);
            box.append(info);

            const list = document.getElementById("seller-info");
            list.innerHTML = "";
            const rows = [
                ["Name", listing.seller_name],
                ["Phone", listing.seller_phone],
                ["Email", listing.seller_email]
            ];
            for (let i = 0; i < rows.length; i++) {
                const li = el("li");
                li.append(el("strong", "", rows[i][0] + ": "));
                li.append(document.createTextNode(rows[i][1]));
                list.append(li);
            }
        });
    });
}

function validateListingForm() {
    let fail = "";
    fail += setError("title", validateTitle(val("title")));
    fail += setError("category", validateSelect(val("category"), "category"));
    fail += setError("condition", validateSelect(val("condition"), "condition"));
    fail += setError("price", validatePrice(val("price")));
    fail += setError("description", validateText(val("description"), "Description", 10));
    return fail == "";
}

function handleListing(form) {
    if (!validateListingForm()) return failForm();

    const formData = new FormData(form);
    if (editingListingId != null) {
        formData.append("edit_id", editingListingId);
    }

    ajaxRequest("POST", "backend/listings.php", formData, function (res) {
        if (res.status === "success") {
            showStatus(res.message, "ok");
            setTimeout(function () { location.href = "listing_details.html?id=" + res.listing_id; }, 700);
        } else {
            showStatus(res.message, "err");
        }
    });
    return false;
}

function initAddListing() {
    startPage(["seller"], function (user) {
        ajaxRequest("GET", "backend/listings.php", null, function (res) {
            if (res.categories) fillCategorySelect("category", res.categories);

            const editId = new URLSearchParams(location.search).get("edit");
            if (editId != null) {
                ajaxRequest("GET", "backend/listings.php?id=" + encodeURIComponent(editId), null, function (itemRes) {
                    if (itemRes.status === "success" && itemRes.listing && itemRes.listing.user_id == user.user_id) {
                        const listing = itemRes.listing;
                        editingListingId = listing.listing_id;
                        document.getElementById("add-title").textContent = "Edit Ad";
                        document.getElementById("submit-btn").textContent = "Save Changes";
                        document.getElementById("title").value = listing.title;
                        document.getElementById("category").value = listing.category_id;
                        document.getElementById("condition").value = listing.item_condition;
                        document.getElementById("price").value = Number(listing.price);
                        document.getElementById("description").value = listing.description;
                    }
                });
            }
        });

        document.getElementById("image").onchange = function (e) {
            const file = e.target.files[0];
            const preview = document.getElementById("image-preview");
            if (!file) { preview.hidden = true; return; }
            preview.src = URL.createObjectURL(file);
            preview.hidden = false;
        };
    });
}

function showRequestState() {
    ajaxRequest("GET", "backend/seller_requests.php", null, function (res) {
        const box = document.getElementById("request-state");
        const form = document.getElementById("request-form");
        const request = res.request;
        box.innerHTML = "";
        form.hidden = false;

        if (request == null) return;
        if (request.status == "pending") {
            box.append(el("p", "state-box warn", "Your request was sent on " + request.requested_at + " and is waiting for the administrator."));
            form.hidden = true;
        } else if (request.status == "rejected") {
            box.append(el("p", "state-box bad", "Your last request was rejected. You can send a new request."));
        }
    });
}

function initSellerRequest() {
    startPage(["buyer"], function () {
        showRequestState();
    });
}

function handleSellerRequest(form) {
    const message = setError("message", validateText(val("message"), "Message", 10));
    if (message != "") return failForm();

    const formData = new FormData(form);
    ajaxRequest("POST", "backend/seller_requests.php", formData, function (res) {
        if (res.status === "success") {
            form.reset();
            showStatus(res.message, "ok");
            showRequestState();
        } else {
            showStatus(res.message, "err");
        }
    });
    return false;
}

function decideRequest(requestId, decision) {
    const formData = new FormData();
    formData.append("action", "decide_request");
    formData.append("request_id", requestId);
    formData.append("decision", decision);
    ajaxRequest("POST", "backend/admin.php", formData, function (res) {
        if (res.status === "success") {
            showStatus(res.message, "ok");
            renderAdmin();
        }
    });
}

function toggleBlock(userId) {
    const formData = new FormData();
    formData.append("action", "toggle_block");
    formData.append("user_id", userId);
    ajaxRequest("POST", "backend/admin.php", formData, function (res) {
        if (res.status === "success") {
            showStatus(res.message, "ok");
            renderAdmin();
        }
    });
}

function adminDeleteListing(id) {
    if (!confirm("Delete this listing permanently?")) return;
    const formData = new FormData();
    formData.append("action", "delete_listing");
    formData.append("listing_id", id);
    ajaxRequest("POST", "backend/admin.php", formData, function (res) {
        if (res.status === "success") {
            showStatus(res.message, "ok");
            renderAdmin();
        }
    });
}

function emptyRow(tbody, columns, text) {
    const row = document.createElement("tr");
    const cell = el("td", "center muted", text);
    cell.setAttribute("colspan", columns);
    row.append(cell);
    tbody.append(row);
}

function renderRequests(requests) {
    const tbody = document.getElementById("request-body");
    tbody.innerHTML = "";
    if (requests.length == 0) { emptyRow(tbody, 5, "No seller requests."); return; }

    for (let i = 0; i < requests.length; i++) {
        const r = requests[i];
        const row = document.createElement("tr");
        row.append(makeCell(r.user_name));
        row.append(makeCell(r.message));
        row.append(makeCell(r.requested_at));
        const badgeType = (r.status == "approved") ? "ok" : (r.status == "rejected") ? "warn" : "grey";
        row.append(makeCell(el("span", "badge " + badgeType, capitalize(r.status))));
        const actions = document.createElement("div");
        if (r.status == "pending") {
            actions.append(makeButton("Approve", "btn-ok", function () { decideRequest(r.request_id, "approved"); }));
            actions.append(makeButton("Reject", "btn-danger", function () { decideRequest(r.request_id, "rejected"); }));
        } else {
            actions.textContent = "-";
        }
        row.append(makeCell(actions));
        tbody.append(row);
    }
}

function renderUsers(users) {
    const tbody = document.getElementById("user-body");
    tbody.innerHTML = "";
    for (let i = 0; i < users.length; i++) {
        const u = users[i];
        const row = document.createElement("tr");
        row.append(makeCell(u.full_name));
        row.append(makeCell(u.email));
        row.append(makeCell(capitalize(u.role)));
        row.append(makeCell(el("span", "badge " + (u.status == "blocked" ? "warn" : ""), capitalize(u.status))));
        if (u.role == "admin") {
            row.append(makeCell("-"));
        } else {
            const label = (u.status == "blocked") ? "Unblock" : "Block";
            row.append(makeCell(makeButton(label, "btn-outline", function () { toggleBlock(u.user_id); })));
        }
        tbody.append(row);
    }
}

function renderAds(listings) {
    const tbody = document.getElementById("ad-body");
    tbody.innerHTML = "";
    if (listings.length == 0) { emptyRow(tbody, 5, "No listings."); return; }

    for (let i = 0; i < listings.length; i++) {
        const l = listings[i];
        const row = document.createElement("tr");
        row.append(makeCell(l.title));
        row.append(makeCell(l.seller_name));
        row.append(makeCell(Number(l.price) + " SAR"));
        row.append(makeCell(el("span", "badge " + (l.status == "sold" ? "grey" : ""), capitalize(l.status))));
        row.append(makeCell(makeButton("Delete", "btn-danger", function () { adminDeleteListing(l.listing_id); })));
        tbody.append(row);
    }
}

function renderAdmin() {
    ajaxRequest("GET", "backend/admin.php", null, function (res) {
        if (res.status !== "success") return;
        const users = res.users || [];
        const listings = res.listings || [];
        const requests = res.requests || [];

        let sold = 0;
        let pending = 0;
        for (let i = 0; i < listings.length; i++) {
            if (listings[i].status == "sold") sold++;
        }
        for (let i = 0; i < requests.length; i++) {
            if (requests[i].status == "pending") pending++;
        }
        document.getElementById("stat-users").textContent = users.length;
        document.getElementById("stat-ads").textContent = listings.length;
        document.getElementById("stat-sold").textContent = sold;
        document.getElementById("stat-requests").textContent = pending;
        renderRequests(requests);
        renderUsers(users);
        renderAds(listings);
    });
}

function initAdmin() {
    startPage(["admin"], function () {
        renderAdmin();
    });
}
