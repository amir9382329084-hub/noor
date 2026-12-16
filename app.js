
"use strict";

/* ==============================
   NOOR - SETTINGS
============================== */

const STORAGE_KEY = "noor_songs";
const ADMIN_PASSWORD = "123456";

const defaultSongs = [
  {
    id: 1,
    title: "شب‌های دلتنگی",
    singer: "نام مداح",
    category: "روضه",
    text: "متن مداحی شب‌های دلتنگی را اینجا وارد کنید."
  },
  {
    id: 2,
    title: "حضرت علی اکبر",
    singer: "نام مداح",
    category: "زمینه",
    text: "متن مداحی حضرت علی اکبر (ع) را اینجا وارد کنید."
  },
  {
    id: 3,
    title: "علمدار کربلا",
    singer: "نام مداح",
    category: "شور",
    text: "متن مداحی علمدار کربلا را اینجا وارد کنید."
  },
  {
    id: 4,
    title: "روضه حضرت زهرا",
    singer: "نام مداح",
    category: "روضه",
    text: "متن روضه حضرت زهرا (س) را اینجا وارد کنید."
  }
];

/* ==============================
   STORAGE
============================== */

function loadSongs() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved === null) {
      return defaultSongs.map(song => ({ ...song }));
    }

    const parsed = JSON.parse(saved);

    if (!Array.isArray(parsed)) {
      return defaultSongs.map(song => ({ ...song }));
    }

    return parsed.filter(song =>
      song &&
      Number.isFinite(song.id) &&
      typeof song.title === "string" &&
      typeof song.singer === "string" &&
      typeof song.category === "string" &&
      typeof song.text === "string"
    );

  } catch (error) {
    console.error("خطا در خواندن اطلاعات:", error);
    return defaultSongs.map(song => ({ ...song }));
  }
}

let songs = loadSongs();

function saveSongs(nextSongs = songs) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSongs));
    return true;
  } catch (error) {
    console.error("خطا در ذخیره اطلاعات:", error);
    return false;
  }
}

/* ==============================
   ELEMENTS
============================== */

const homePage = document.getElementById("homePage");
const readerPage = document.getElementById("readerPage");
const loginPage = document.getElementById("loginPage");
const adminPage = document.getElementById("adminPage");

const songsGrid = document.getElementById("songsGrid");
const searchInput = document.getElementById("searchInput");
const songCount = document.getElementById("songCount");
const emptyMessage = document.getElementById("emptyMessage");

const readerTitle = document.getElementById("readerTitle");
const readerCategory = document.getElementById("readerCategory");
const readerText = document.getElementById("readerText");

const songForm = document.getElementById("songForm");
const songName = document.getElementById("songName");
const singerName = document.getElementById("singerName");
const songCategory = document.getElementById("songCategory");
const songText = document.getElementById("songText");
const adminMessage = document.getElementById("adminMessage");

const adminSongsList = document.getElementById("adminSongsList");
const adminSongCount = document.getElementById("adminSongCount");

const loginForm = document.getElementById("loginForm");
const adminPassword = document.getElementById("adminPassword");
const loginMessage = document.getElementById("loginMessage");

/* ==============================
   STATE
============================== */

let selectedCategory = "all";
let currentFontSize = 19;
let editingId = null;
let adminAuthenticated = false;

/* ==============================
   HELPERS
============================== */

function setPage(page) {
  homePage.hidden = page !== "home";
  readerPage.hidden = page !== "reader";
  loginPage.hidden = page !== "login";
  adminPage.hidden = page !== "admin";

  document.body.style.overflow =
    page === "reader" || page === "login" || page === "admin"
      ? "hidden"
      : "";
}

function formatCount(number) {
  return number.toLocaleString("fa-IR");
}

/* ==============================
   HOME - RENDER SONGS
============================== */

function renderSongs() {
  const query = searchInput.value.trim().toLowerCase();

  const filtered = songs.filter(song => {
    const matchesName =
      song.title.toLowerCase().includes(query) ||
      song.singer.toLowerCase().includes(query);

    const matchesCategory =
      selectedCategory === "all" ||
      song.category === selectedCategory;

    return matchesName && matchesCategory;
  });

  songsGrid.innerHTML = "";

  filtered.forEach(song => {
    const card = document.createElement("article");
    card.className = "song-card";
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `مطالعه ${song.title}`);

    const icon = document.createElement("div");
    icon.className = "song-icon";
    icon.textContent = "♪";

    const title = document.createElement("h3");
    title.textContent = song.title;

    const singer = document.createElement("p");
    singer.className = "singer-name";
    singer.textContent = "مداح: " + song.singer;

    const category = document.createElement("p");
    category.textContent = song.category;

    card.append(icon, title, singer, category);

    card.addEventListener("click", () => openSong(song.id));

    card.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openSong(song.id);
      }
    });

    songsGrid.appendChild(card);
  });

  songCount.textContent = `${formatCount(filtered.length)} مداحی`;
  emptyMessage.hidden = filtered.length !== 0;
}

/* ==============================
   SONG READER
============================== */

function openSong(id) {
  const song = songs.find(item => item.id === id);
  if (!song) return;

  readerTitle.textContent = song.title;
  readerCategory.textContent =
    song.category + " | مداح: " + song.singer;

  readerText.textContent = song.text;

  currentFontSize = 19;
  readerText.style.fontSize = currentFontSize + "px";

  setPage("reader");
  readerPage.scrollTop = 0;
}

function closeSong() {
  setPage("home");

  if (document.fullscreenElement) {
    document.exitFullscreen().catch(() => {});
  }
}

document.getElementById("backButton")
  .addEventListener("click", closeSong);

/* ==============================
   FONT SETTINGS
============================== */

document.getElementById("fontPlus")
  .addEventListener("click", () => {
    currentFontSize = Math.min(currentFontSize + 2, 36);
    readerText.style.fontSize = currentFontSize + "px";
  });

document.getElementById("fontMinus")
  .addEventListener("click", () => {
    currentFontSize = Math.max(currentFontSize - 2, 12);
    readerText.style.fontSize = currentFontSize + "px";
  });

/* ==============================
   COPY TEXT
============================== */

document.getElementById("copyButton")
  .addEventListener("click", async () => {
    const content =
      readerTitle.textContent +
      "\n\n" +
      readerText.textContent;

    try {
      await navigator.clipboard.writeText(content);
      alert("متن مداحی با موفقیت کپی شد.");
    } catch (error) {
      alert("امکان کپی متن وجود ندارد. برنامه را در محیط امن باز کن.");
    }
  });

/* ==============================
   FULLSCREEN
============================== */

document.getElementById("fullscreenButton")
  .addEventListener("click", async () => {
    try {
      if (!document.fullscreenElement) {
        await readerPage.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch (error) {
      alert("حالت تمام صفحه در این مرورگر پشتیبانی نمی‌شود.");
    }
  });

/* ==============================
   LOGIN
============================== */

function openLogin() {
  loginMessage.textContent = "";
  adminPassword.value = "";
  setPage("login");
  adminPassword.focus();
}

function closeLogin() {
  setPage("home");
  loginForm.reset();
}

document.getElementById("openAdmin")
  .addEventListener("click", openLogin);

document.getElementById("backFromLogin")
  .addEventListener("click", closeLogin);

loginForm.addEventListener("submit", event => {
  event.preventDefault();

  if (adminPassword.value !== ADMIN_PASSWORD) {
    loginMessage.textContent = "رمز عبور اشتباه است.";
    adminPassword.value = "";
    adminPassword.focus();
    return;
  }

  adminAuthenticated = true;
  loginMessage.textContent = "";

  setPage("admin");
  renderAdminSongs();
  resetForm();
});

/* ==============================
   ADMIN PANEL
============================== */

function closeAdmin() {
  setPage("home");
  resetForm();
  adminAuthenticated = false;
}

document.getElementById("closeAdmin")
  .addEventListener("click", closeAdmin);

document.getElementById("logoutButton")
  .addEventListener("click", closeAdmin);

/* ==============================
   ADMIN SONG LIST
============================== */

function renderAdminSongs() {
  adminSongsList.innerHTML = "";

  adminSongCount.textContent =
    `${formatCount(songs.length)} مداحی`;

  if (songs.length === 0) {
    const empty = document.createElement("p");
    empty.className = "admin-empty";
    empty.textContent = "هنوز مداحی‌ای ثبت نشده است.";
    adminSongsList.appendChild(empty);
    return;
  }

  songs.forEach(song => {
    const item = document.createElement("div");
    item.className = "admin-song-item";

    const info = document.createElement("div");
    info.className = "admin-song-info";

    const title = document.createElement("strong");
    title.textContent = song.title;

    const details = document.createElement("span");
    details.textContent = `${song.singer} | ${song.category}`;

    info.append(title, details);

    const actions = document.createElement("div");
    actions.className = "admin-song-actions";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "edit-song";
    editButton.textContent = "ویرایش";
    editButton.addEventListener("click", () => editSong(song.id));

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "delete-song";
    deleteButton.textContent = "حذف";
    deleteButton.addEventListener("click", () => deleteSong(song.id));

    actions.append(editButton, deleteButton);
    item.append(info, actions);
    adminSongsList.appendChild(item);
  });
}

/* ==============================
   ADD / EDIT SONG
============================== */

songForm.addEventListener("submit", event => {
  event.preventDefault();

  if (!adminAuthenticated) {
    setPage("login");
    return;
  }

  const title = songName.value.trim();
  const singer = singerName.value.trim();
  const category = songCategory.value;
  const text = songText.value.trim();

  if (!title || !singer || !text) {
    adminMessage.textContent = "لطفاً تمام قسمت‌ها را تکمیل کن.";
    return;
  }

  let updatedSongs;

  if (editingId !== null) {
    updatedSongs = songs.map(song =>
      song.id === editingId
        ? { ...song, title, singer, category, text }
        : song
    );
  } else {
    const newSong = {
      id: Date.now(),
      title,
      singer,
      category,
      text
    };

    updatedSongs = [newSong, ...songs];
  }

  if (!saveSongs(updatedSongs)) {
    adminMessage.textContent =
      "ذخیره اطلاعات انجام نشد. فضای ذخیره‌سازی مرورگر را بررسی کن.";
    return;
  }

  songs = updatedSongs;

  renderSongs();
  renderAdminSongs();
  resetForm();

  adminMessage.textContent =
    editingId === null
      ? "مداحی با موفقیت ثبت شد."
      : "مداحی با موفقیت ویرایش شد.";

  setTimeout(() => {
    adminMessage.textContent = "";
  }, 2500);
});

/* ==============================
   EDIT SONG
============================== */

function editSong(id) {
  if (!adminAuthenticated) return;

  const song = songs.find(item => item.id === id);
  if (!song) return;

  editingId = id;

  songName.value = song.title;
  singerName.value = song.singer;
  songCategory.value = song.category;
  songText.value = song.text;

  document.getElementById("formTitle").textContent =
    "ویرایش مداحی";

  document.getElementById("saveSongButton").textContent =
    "ذخیره تغییرات";

  document.getElementById("cancelEdit").hidden = false;

  adminMessage.textContent = "در حال ویرایش: " + song.title;

  songForm.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

/* ==============================
   DELETE SONG
============================== */

function deleteSong(id) {
  if (!adminAuthenticated) return;

  const song = songs.find(item => item.id === id);
  if (!song) return;

  const confirmed = confirm(
    `آیا از حذف مداحی «${song.title}» مطمئن هستی؟`
  );

  if (!confirmed) return;

  const updatedSongs = songs.filter(item => item.id !== id);

  if (!saveSongs(updatedSongs)) {
    adminMessage.textContent = "حذف انجام نشد. ذخیره‌سازی مرورگر را بررسی کن.";
    return;
  }

  songs = updatedSongs;

  if (editingId === id) {
    resetForm();
  }

  renderSongs();
  renderAdminSongs();

  adminMessage.textContent = "مداحی حذف شد.";
}

/* ==============================
   RESET FORM
============================== */

function resetForm() {
  songForm.reset();
  editingId = null;

  document.getElementById("formTitle").textContent =
    "افزودن مداحی جدید";

  document.getElementById("saveSongButton").textContent =
    "ثبت مداحی";

  document.getElementById("cancelEdit").hidden = true;
}

document.getElementById("cancelEdit")
  .addEventListener("click", () => {
    resetForm();
    adminMessage.textContent = "ویرایش لغو شد.";
  });

/* ==============================
   SEARCH
============================== */

searchInput.addEventListener("input", renderSongs);

/* ==============================
   CATEGORIES
============================== */

document.querySelectorAll(".category").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelector(".category.active")
      ?.classList.remove("active");

    button.classList.add("active");
    selectedCategory = button.dataset.category;

    renderSongs();
  });
});

/* ==============================
   HOME BUTTON
============================== */

document.getElementById("homeLink")
  .addEventListener("click", event => {
    event.preventDefault();

    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }

    setPage("home");

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  });

/* ==============================
   KEYBOARD
============================== */

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    if (!adminPage.hidden) {
      closeAdmin();
    } else if (!loginPage.hidden) {
      closeLogin();
    } else if (!readerPage.hidden) {
      closeSong();
    }
  }
});

/* ==============================
   START
============================== */

renderSongs();

/* ==============================
   PWA SERVICE WORKER
============================== */

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js")
      .then(() => {
        console.log("NOOR PWA is ready.");
      })
      .catch(error => {
        console.error("Service Worker Error:", error);
      });
  });
}
