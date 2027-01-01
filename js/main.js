// ============================================================
// CONFIG - Ubah data pernikahan di objek ini dengan mudah
// ============================================================
const CONFIG = {
  groomName: "Rizal",
  brideName: "Risma",
  groomFull: "M. Rizal Rizki Hansyah S.T",
  brideFull: "Ns. Rismadani Riana P, S.Kep",
  groomParents: "Bapak Ahmad Fazri & Ibu Anis Wijayanti",
  brideParents: "Bapak Supriyadi & Ibu Indah Dwi Susilowati",
  weddingDate: "2027-01-16T08:00:00+07:00",
  akadTime: "08.00 WIB – Selesai",
  resepsiTime: "16.00 WIB – Selesai",
  venue: "Kediaman Mempelai Wanita",
  venueAddress: "Jln. Joyosukarto, Dusun Krajan, RT 03 RW 01, Kalibaruwetan, Kec. Kalibaru, Kab. Banyuwangi, Jawa Timur 68467",
  localDirections:
    "Lokasi acara bertempat di Rumah Mempelai Wanita: Jln. Joyosukarto, Dusun Krajan, RT 03 RW 01, Kalibaruwetan, Kec. Kalibaru, Kab. Banyuwangi, Jawa Timur 68467 (Plus Code: PX5Q+WQH).",
  googleMapsUrl: "https://maps.app.goo.gl/mDy4DEs19LCi3S4P9",
  wazeUrl: "https://waze.com/ul?ll=-8.290188,113.989484&navigate=yes",
  bankAccounts: [
    { bank: "BCA", number: "2631261827", formatted: "2631 2618 27", holder: "RISMADANI RIANA P" },
    { bank: "BNI", number: "1907510562", formatted: "1907 5105 62", holder: "RISMADANI RIANA P" }
  ],
  googleCalendarTitle: "Pernikahan Risma & Rizal",
  rsvpEndpoint: "https://script.google.com/macros/s/AKfycbz14zKqjB04DLwjA7r-k-gHSL3yDmSTi08HY4-XDomyVogwL9WvDZ8oKRf0MPkEMTk/exec"
};

let countdownInterval = null;

// ============================================================
// 1. FR-01: NAMA TAMU DARI QUERY PARAMETER (?to=Nama+Tamu)
// ============================================================
function getGuestName() {
  const params = new URLSearchParams(window.location.search);
  const rawName = params.get("to") || params.get("name") || params.get("guest");
  if (rawName && rawName.trim() !== "") {
    try {
      return decodeURIComponent(rawName.replace(/\+/g, " ")).trim();
    } catch (e) {
      return rawName.trim();
    }
  }
  return "Tamu Undangan";
}

// ============================================================
// 2. FR-01: GATE ACCESS (BUKA UNDANGAN & UNLOCK SCROLL)
// ============================================================
function openInvitation() {
  const cover = document.getElementById("cover");
  const mainContent = document.getElementById("main-content");
  const openBtn = document.getElementById("open-btn");

  if (openBtn) {
    openBtn.disabled = true;
  }

  if (cover) {
    cover.classList.add("closing");
  }

  // Mulai musik latar saat tamu menekan tombol Buka Undangan
  playMusic(true);

  // Tampilkan tombol kontrol musik mengambang
  const musicToggle = document.getElementById("music-toggle");
  if (musicToggle) {
    musicToggle.classList.add("visible");
  }

  // Buka kunci scroll & tampilkan konten utama
  document.body.classList.remove("scroll-locked");

  if (mainContent) {
    mainContent.classList.add("visible");
  }

  setTimeout(function () {
    if (cover) {
      cover.style.display = "none";
    }
    if (typeof AOS !== "undefined") {
      AOS.refreshHard();
    }
    initFloralParallax();
    window.dispatchEvent(new Event("resize"));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, 700);
}

// ============================================================
// 3. FR-03: TIMER HITUNG MUNDUR (COUNTDOWN)
// ============================================================
function initCountdown() {
  const targetTime = new Date(CONFIG.weddingDate).getTime();

  function updateTimer() {
    const now = new Date().getTime();
    const diff = targetTime - now;

    const daysEl = document.getElementById("days");
    const hoursEl = document.getElementById("hours");
    const minutesEl = document.getElementById("minutes");
    const secondsEl = document.getElementById("seconds");

    if (diff <= 0) {
      if (countdownInterval) clearInterval(countdownInterval);
      if (daysEl) daysEl.textContent = "00";
      if (hoursEl) hoursEl.textContent = "00";
      if (minutesEl) minutesEl.textContent = "00";
      if (secondsEl) secondsEl.textContent = "00";
      return;
    }

    const d = Math.floor(diff / (1000 * 60 * 60 * 24));
    const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const s = Math.floor((diff % (1000 * 60)) / 1000);

    if (daysEl) daysEl.textContent = String(d).padStart(2, "0");
    if (hoursEl) hoursEl.textContent = String(h).padStart(2, "0");
    if (minutesEl) minutesEl.textContent = String(m).padStart(2, "0");
    if (secondsEl) secondsEl.textContent = String(s).padStart(2, "0");
  }

  updateTimer();
  countdownInterval = setInterval(updateTimer, 1000);
}

// ============================================================
// 4. FR-03: INTEGRASI GOOGLE CALENDAR
// ============================================================
function buildGoogleCalendarUrl() {
  const startDate = new Date(CONFIG.weddingDate);
  const endDate = new Date(startDate.getTime() + 5 * 60 * 60 * 1000);

  function formatCalDate(d) {
    return d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
  }

  const title = encodeURIComponent(CONFIG.googleCalendarTitle);
  const start = formatCalDate(startDate);
  const end = formatCalDate(endDate);
  const location = encodeURIComponent(CONFIG.venue + ", " + CONFIG.venueAddress);
  const details = encodeURIComponent(
    "Undangan Pernikahan " + CONFIG.groomName + " & " + CONFIG.brideName + "\n\n" +
    "Akad Nikah: " + CONFIG.akadTime + "\n" +
    "Resepsi: " + CONFIG.resepsiTime + "\n" +
    "Lokasi: " + CONFIG.venue + " (" + CONFIG.venueAddress + ")" +
    "\nGoogle Maps: " + CONFIG.googleMapsUrl
  );

  return (
    "https://calendar.google.com/calendar/render?action=TEMPLATE" +
    "&text=" + title +
    "&dates=" + start + "/" + end +
    "&location=" + location +
    "&details=" + details
  );
}

// ============================================================
// 5. LIGHTBOX MODAL (ZOOM FOTO PREWEDDING)
// ============================================================
let lightboxImages = [];
let lightboxIndex = 0;
let isLightboxFading = false;

function collectLightboxImages() {
  const elements = document.querySelectorAll("[onclick*='openLightbox']");
  const urls = [];
  elements.forEach(function (el) {
    const attr = el.getAttribute("onclick") || "";
    const match = attr.match(/openLightbox\(['"]([^'"]+)['"]\)/);
    if (match && match[1] && !urls.includes(match[1])) {
      urls.push(match[1]);
    }
  });
  lightboxImages = urls;
}

function updateLightboxCounter() {
  const counter = document.getElementById("lightbox-counter");
  if (counter && lightboxImages.length > 0) {
    counter.textContent = (lightboxIndex + 1) + " / " + lightboxImages.length;
  }
}

function openLightbox(src) {
  const modal = document.getElementById("lightbox-modal");
  const img = document.getElementById("lightbox-img");
  if (!modal || !img) return;

  if (lightboxImages.length === 0) {
    collectLightboxImages();
  }

  const foundIndex = lightboxImages.indexOf(src);
  if (foundIndex !== -1) {
    lightboxIndex = foundIndex;
  } else {
    lightboxImages.push(src);
    lightboxIndex = lightboxImages.length - 1;
  }

  img.classList.remove("fading");
  img.src = src;
  updateLightboxCounter();
  modal.classList.add("active");
}

function closeLightbox(e) {
  if (e && e.target && (e.target.id === "lightbox-img" || e.target.closest(".lightbox-nav") || e.target.closest("#lightbox-counter"))) {
    return;
  }
  const modal = document.getElementById("lightbox-modal");
  if (modal) {
    modal.classList.remove("active");
  }
}

function navigateLightbox(newIndex) {
  if (isLightboxFading || lightboxImages.length === 0) return;

  const total = lightboxImages.length;
  lightboxIndex = (newIndex % total + total) % total;

  const img = document.getElementById("lightbox-img");
  if (!img) return;

  isLightboxFading = true;
  img.classList.add("fading");

  setTimeout(function () {
    img.src = lightboxImages[lightboxIndex];
    updateLightboxCounter();
    img.classList.remove("fading");
    setTimeout(function () {
      isLightboxFading = false;
    }, 250);
  }, 200);
}

function prevLightbox(e) {
  if (e) e.stopPropagation();
  navigateLightbox(lightboxIndex - 1);
}

function nextLightbox(e) {
  if (e) e.stopPropagation();
  navigateLightbox(lightboxIndex + 1);
}

document.addEventListener("keydown", function (e) {
  const modal = document.getElementById("lightbox-modal");
  if (!modal || !modal.classList.contains("active")) return;

  if (e.key === "Escape") {
    closeLightbox();
  } else if (e.key === "ArrowLeft") {
    prevLightbox();
  } else if (e.key === "ArrowRight") {
    nextLightbox();
  }
});

function initLightboxSwipe() {
  const modal = document.getElementById("lightbox-modal");
  if (!modal) return;

  let touchStartX = 0;
  let touchStartY = 0;

  modal.addEventListener("touchstart", function (e) {
    if (e.touches && e.touches.length === 1) {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    }
  }, { passive: true });

  modal.addEventListener("touchend", function (e) {
    if (!modal.classList.contains("active")) return;
    if (e.changedTouches && e.changedTouches.length === 1) {
      const deltaX = e.changedTouches[0].clientX - touchStartX;
      const deltaY = e.changedTouches[0].clientY - touchStartY;

      // Hanya trigger bila swipe lebih dominan horizontal daripada vertikal
      if (Math.abs(deltaX) > 40 && Math.abs(deltaX) > Math.abs(deltaY) * 1.5) {
        if (deltaX < 0) {
          nextLightbox();
        } else {
          prevLightbox();
        }
      }
    }
  }, { passive: true });
}

// ============================================================
// 6. FR-06: AMPLOP DIGITAL ACCORDION & COPY TO CLIPBOARD
// ============================================================
function toggleAccordion(btn) {
  if (!btn) return;
  const content = btn.nextElementSibling;
  if (!content) return;

  const isOpen = content.classList.contains("open");

  document.querySelectorAll(".accordion-content").forEach(function (el) {
    el.classList.remove("open");
  });
  document.querySelectorAll(".accordion-btn").forEach(function (el) {
    el.classList.remove("open");
  });

  if (!isOpen) {
    content.classList.add("open");
    btn.classList.add("open");
  }
}

function handleCopyRekening(accountNumber, btnEl) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard
      .writeText(accountNumber)
      .then(function () {
        onCopySuccess(btnEl);
      })
      .catch(function () {
        fallbackCopy(accountNumber, btnEl);
      });
  } else {
    fallbackCopy(accountNumber, btnEl);
  }
}

function fallbackCopy(text, btnEl) {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  try {
    document.execCommand("copy");
    onCopySuccess(btnEl);
  } catch (err) {
    showToast("Gagal menyalin nomor rekening.");
  }
  document.body.removeChild(textarea);
}

function onCopySuccess(btnEl) {
  showToast("Nomor rekening berhasil disalin! ✓");
  if (!btnEl) return;

  const originalHTML = btnEl.innerHTML;
  btnEl.classList.add("copied");
  btnEl.innerHTML = '<i class="fa-solid fa-check"></i><span>Tersalin!</span>';

  setTimeout(function () {
    btnEl.classList.remove("copied");
    btnEl.innerHTML = originalHTML;
  }, 2200);
}

// ============================================================
// 7. TOAST NOTIFICATION
// ============================================================
function showToast(message, duration) {
  const timeout = duration || 3000;
  const toast = document.getElementById("toast");
  if (!toast) return;

  if (toast._timer) {
    clearTimeout(toast._timer);
  }

  toast.textContent = message;
  toast.classList.add("show");

  toast._timer = setTimeout(function () {
    toast.classList.remove("show");
  }, timeout);
}

// ============================================================
// 8. FR-05 & FR-07: RSVP FORM, SONG REQUEST & REAL-TIME FEED
// ============================================================
function getStoredWishes() {
  try {
    const raw = localStorage.getItem("undangan_rsvp_wishes");
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

function saveWishToStorage(wishObj) {
  const current = getStoredWishes();
  current.unshift(wishObj);
  try {
    localStorage.setItem("undangan_rsvp_wishes", JSON.stringify(current));
  } catch (e) {
    console.warn("Storage full or unavailable:", e);
  }
}

function renderWishesList(wishes) {
  const feed = document.getElementById("wishes-feed");
  if (!feed) return;

  feed.innerHTML = "";
  updateWishesCounter(wishes.length);

  if (wishes.length === 0) {
    feed.innerHTML =
      '<div id="wishes-empty" class="text-center py-6 px-4 rounded-2xl bg-white/70 border border-gold/20 text-xs sm:text-sm text-sage">' +
      "Belum ada ucapan. Jadilah yang pertama mengirimkan doa restu untuk kedua mempelai." +
      "</div>";
    return;
  }

  wishes.forEach(function (wish) {
    renderWishCard(wish, false);
  });
}

function loadWishes() {
  const feed = document.getElementById("wishes-feed");
  if (!feed) return;

  // Tampilkan data lokal terlebih dahulu sementara mengambil data dari Spreadsheet
  renderWishesList(getStoredWishes());

  // Ambil data terbaru dari Google Spreadsheet jika endpoint tersedia
  if (!CONFIG.rsvpEndpoint) return;

  fetch(CONFIG.rsvpEndpoint)
    .then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    })
    .then(function (data) {
      if (data && data.ok && Array.isArray(data.wishes)) {
        renderWishesList(data.wishes);
      }
    })
    .catch(function (err) {
      console.warn("Gagal memuat ucapan dari Spreadsheet:", err);
    });
}

function trackInvitationVisit() {
  if (!CONFIG.rsvpEndpoint) return;
  try {
    if (sessionStorage.getItem("undangan_visit_tracked")) return;
    sessionStorage.setItem("undangan_visit_tracked", "1");
  } catch (e) {}

  fetch(CONFIG.rsvpEndpoint, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify({ action: "track_visit" })
  }).catch(function () {});
}

function updateWishesCounter(count) {
  const badge = document.getElementById("wishes-count");
  if (badge) {
    badge.textContent = count + " Ucapan";
  }
}

function renderWishCard(wish, isNew) {
  const feed = document.getElementById("wishes-feed");
  if (!feed) return;

  const emptyEl = document.getElementById("wishes-empty");
  if (emptyEl) {
    emptyEl.remove();
  }

  const name = wish.name || "Tamu Undangan";
  const initial = name.trim().charAt(0).toUpperCase() || "T";
  const attendance = wish.attendance || "Hadir";
  const guests = wish.guests || 1;
  const message = wish.message || "";
  const songRequest = wish.songRequest || "";
  const dateText = wish.date || "Baru saja";

  let statusBadge = "";
  if (attendance === "Hadir") {
    statusBadge =
      '<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-sage/15 text-sage">' +
      '<i class="fa-solid fa-circle-check text-[10px]"></i> Hadir (' + escapeHtml(String(guests)) + ' Orang)</span>';
  } else if (attendance === "Tidak Hadir") {
    statusBadge =
      '<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-red-100 text-red-700">' +
      '<i class="fa-solid fa-circle-xmark text-[10px]"></i> Berhalangan</span>';
  } else {
    statusBadge =
      '<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-gold/20 text-dark">' +
      '<i class="fa-solid fa-circle-question text-[10px] text-gold"></i> Masih Ragu</span>';
  }

  const songHtml = songRequest
    ? '<div class="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-primary text-[11px] text-sage font-medium">' +
      '<i class="fa-solid fa-music text-gold"></i><span>Request Lagu: ' + escapeHtml(songRequest) + "</span></div>"
    : "";

  const card = document.createElement("div");
  card.className = "wish-card" + (isNew ? " wish-card-new" : "");
  card.innerHTML =
    '<div class="flex items-start gap-3">' +
      '<div class="w-10 h-10 rounded-full flex items-center justify-center font-bold text-white text-sm flex-shrink-0 bg-gradient-to-br from-sage to-[#556055] shadow-sm">' +
        escapeHtml(initial) +
      "</div>" +
      '<div class="flex-1 min-w-0">' +
        '<div class="flex flex-wrap items-center justify-between gap-1 mb-1">' +
          '<h4 class="font-bold text-sm text-dark truncate">' + escapeHtml(name) + "</h4>" +
          '<span class="text-[11px] text-sage/70">' + escapeHtml(dateText) + "</span>" +
        "</div>" +
        '<div class="mb-2">' + statusBadge + "</div>" +
        '<p class="text-xs sm:text-sm text-dark/85 leading-relaxed break-words">' + escapeHtml(message) + "</p>" +
        songHtml +
      "</div>" +
    "</div>";

  if (isNew && feed.firstChild) {
    feed.insertBefore(card, feed.firstChild);
  } else {
    feed.appendChild(card);
  }
}

function initRSVPForm() {
  const form = document.getElementById("rsvp-form");
  if (!form) return;

  form.addEventListener("submit", function (e) {
    e.preventDefault();

    const nameInput = document.getElementById("rsvp-name");
    const attendanceInput = form.querySelector('input[name="kehadiran"]:checked');
    const guestsInput = document.getElementById("rsvp-guests");
    const messageInput = document.getElementById("rsvp-message");
    const songInput = document.getElementById("rsvp-song");
    const submitBtn = document.getElementById("rsvp-submit");
    const loadingEl = document.getElementById("rsvp-loading");

    const name = nameInput ? nameInput.value.trim() : "";
    const attendance = attendanceInput ? attendanceInput.value : "Hadir";
    const guests = guestsInput ? parseInt(guestsInput.value, 10) || 1 : 1;
    const message = messageInput ? messageInput.value.trim() : "";
    const songRequest = songInput ? songInput.value.trim() : "";

    if (!name || !message) {
      showToast("Mohon lengkapi nama dan ucapan doa Anda.");
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.style.opacity = "0.7";
    }
    if (loadingEl) {
      loadingEl.classList.remove("hidden");
      loadingEl.style.display = "flex";
    }

    const newWish = {
      name: name,
      attendance: attendance,
      guests: guests,
      message: message,
      songRequest: songRequest,
      date: "Baru saja"
    };

    function finishSubmit(toastMessage) {
      saveWishToStorage(newWish);
      renderWishCard(newWish, true);

      const feed = document.getElementById("wishes-feed");
      if (feed) {
        updateWishesCounter(feed.children.length);
      }

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.style.opacity = "1";
      }
      if (loadingEl) {
        loadingEl.classList.add("hidden");
        loadingEl.style.display = "none";
      }

      form.reset();
      showToast(toastMessage);
    }

    if (!CONFIG.rsvpEndpoint) {
      setTimeout(function () {
        finishSubmit("Terima kasih! Konfirmasi & doa Anda telah tersimpan.");
      }, 600);
      return;
    }

    // Kirim sebagai text/plain agar terhindar dari CORS preflight OPTIONS di Google Apps Script
    fetch(CONFIG.rsvpEndpoint, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(newWish)
    })
      .then(function (res) {
        if (!res.ok) throw new Error("HTTP " + res.status);
        return res.json();
      })
      .then(function (data) {
        if (data && data.ok === false) {
          throw new Error(data.error || "Gagal menyimpan");
        }
        finishSubmit("Terima kasih! Konfirmasi & doa Anda telah tersimpan.");
      })
      .catch(function (err) {
        console.warn("Gagal kirim ke Spreadsheet, disimpan lokal:", err);
        finishSubmit("Ucapan tersimpan secara lokal (periksa koneksi Anda).");
      });
  });
}

function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// ============================================================
// 9. APPLY CONFIG DATA TO DOM
// ============================================================
function applyConfigToDOM() {
  document.querySelectorAll("[data-groom-name]").forEach(function (el) {
    el.textContent = CONFIG.groomName;
  });
  document.querySelectorAll("[data-bride-name]").forEach(function (el) {
    el.textContent = CONFIG.brideName;
  });
  document.querySelectorAll("[data-groom-full]").forEach(function (el) {
    el.textContent = CONFIG.groomFull;
  });
  document.querySelectorAll("[data-bride-full]").forEach(function (el) {
    el.textContent = CONFIG.brideFull;
  });
  document.querySelectorAll("[data-groom-parents]").forEach(function (el) {
    el.textContent = CONFIG.groomParents;
  });
  document.querySelectorAll("[data-bride-parents]").forEach(function (el) {
    el.textContent = CONFIG.brideParents;
  });
  document.querySelectorAll("[data-venue]").forEach(function (el) {
    el.textContent = CONFIG.venue;
  });
  document.querySelectorAll("[data-venue-address]").forEach(function (el) {
    el.textContent = CONFIG.venueAddress;
  });
  document.querySelectorAll("[data-local-directions]").forEach(function (el) {
    el.textContent = CONFIG.localDirections;
  });
  document.querySelectorAll("[data-akad-time]").forEach(function (el) {
    el.textContent = CONFIG.akadTime;
  });
  document.querySelectorAll("[data-resepsi-time]").forEach(function (el) {
    el.textContent = CONFIG.resepsiTime;
  });

  // Format tanggal bahasa Indonesia
  const weddingDateEls = document.querySelectorAll("[data-wedding-date]");
  if (weddingDateEls.length > 0) {
    try {
      const d = new Date(CONFIG.weddingDate);
      const formatted = d.toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
      });
      weddingDateEls.forEach(function (el) {
        el.textContent = formatted;
      });
    } catch (e) {}
  }

  // Link Peta & Google Calendar
  const gcalBtn = document.getElementById("gcal-btn");
  if (gcalBtn) {
    gcalBtn.href = buildGoogleCalendarUrl();
  }
  const mapsBtn = document.getElementById("maps-btn");
  if (mapsBtn) {
    mapsBtn.href = CONFIG.googleMapsUrl;
  }
  const wazeBtn = document.getElementById("waze-btn");
  if (wazeBtn) {
    wazeBtn.href = CONFIG.wazeUrl;
  }
}

// ============================================================
// 10. PARALLAX EFFECTS (COVER DEPTH & SCROLL PARALLAX ENGINE)
// ============================================================
let parallaxInitialized = false;

function prefersReducedMotion() {
  return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function initCoverParallax() {
  if (prefersReducedMotion()) return;
  const cover = document.getElementById("cover");
  if (!cover) return;

  function applyPointerOffset(normX, normY) {
    // Background bergerak berlawanan arah, frame foto bergerak searah (efek kedalaman 3D)
    cover.style.setProperty("--cover-bg-x", (-normX * 14).toFixed(2) + "px");
    cover.style.setProperty("--cover-bg-y", (-normY * 14).toFixed(2) + "px");
    cover.style.setProperty("--cover-fg-x", (normX * 8).toFixed(2) + "px");
    cover.style.setProperty("--cover-fg-y", (normY * 8).toFixed(2) + "px");
  }

  cover.addEventListener("mousemove", function (e) {
    const normX = (e.clientX / window.innerWidth - 0.5) * 2;
    const normY = (e.clientY / window.innerHeight - 0.5) * 2;
    applyPointerOffset(normX, normY);
  }, { passive: true });

  cover.addEventListener("mouseleave", function () {
    applyPointerOffset(0, 0);
  }, { passive: true });
}

function initFloralParallax() {
  if (parallaxInitialized) return;
  parallaxInitialized = true;

  const f1 = document.getElementById("floral-float-1");
  const f2 = document.getElementById("floral-float-2");
  const f3 = document.getElementById("floral-float-3");

  [f1, f2, f3].forEach(function (el) {
    if (el) el.classList.add("visible");
  });

  if (prefersReducedMotion()) return;

  const bannerWrappers = Array.from(document.querySelectorAll(".parallax-banner")).map(function (el) {
    return { wrap: el, img: el.querySelector(".parallax-banner-img") };
  }).filter(function (item) { return item.img; });

  const galleryItems = Array.from(document.querySelectorAll(".gallery-card")).map(function (el) {
    return { wrap: el, img: el.querySelector("img") };
  }).filter(function (item) { return item.img; });

  const timelineItems = Array.from(document.querySelectorAll(".timeline-photo-frame")).map(function (el) {
    return { wrap: el, img: el.querySelector(".timeline-photo") };
  }).filter(function (item) { return item.img; });

  const coupleItems = Array.from(document.querySelectorAll(".couple-photo-frame")).map(function (el) {
    return { wrap: el, img: el.querySelector("img") };
  }).filter(function (item) { return item.img; });

  const floralCorners = Array.from(document.querySelectorAll(".floral-corner"));

  function updateParallax() {
    const vh = window.innerHeight || document.documentElement.clientHeight;
    const scrolled = window.pageYOffset || document.documentElement.scrollTop;

    // 1. Floating Floral Ornaments (Ornamen 1 & 2 — parallax lembut & sway terbatas)
    if (f1) {
      const y1 = Math.sin(scrolled * 0.0022) * 32;
      const r1 = Math.sin(scrolled * 0.0018) * 3;
      f1.style.transform = "translate3d(0, " + y1.toFixed(1) + "px, 0) rotate(" + r1.toFixed(1) + "deg)";
    }
    if (f2) {
      const y2 = -Math.sin(scrolled * 0.002 + 1.2) * 36;
      const r2 = -Math.sin(scrolled * 0.0016 + 0.8) * 3;
      f2.style.transform = "translate3d(0, " + y2.toFixed(1) + "px, 0) rotate(" + r2.toFixed(1) + "deg)";
    }
    if (f3) {
      const y3 = Math.cos(scrolled * 0.0024) * 24;
      const r3 = Math.cos(scrolled * 0.002) * 4;
      f3.style.transform = "translate3d(0, " + y3.toFixed(1) + "px, 0) rotate(" + r3.toFixed(1) + "deg)";
    }

    // Helper: progress -1 (di bawah viewport) sampai +1 (di atas viewport)
    function getViewportProgress(rect) {
      const center = rect.top + rect.height * 0.5;
      return Math.max(-1, Math.min(1, (vh * 0.5 - center) / (vh * 0.5 + rect.height * 0.5)));
    }

    // 2. Parallax Photo Interlude Banner (efek window parallax kuat)
    bannerWrappers.forEach(function (item) {
      const rect = item.wrap.getBoundingClientRect();
      if (rect.bottom < -120 || rect.top > vh + 120) return;
      const progress = getViewportProgress(rect);
      item.img.style.setProperty("--parallax-y", (progress * 55).toFixed(2) + "px");
    });

    // 3. Gallery Photo Inner Parallax
    galleryItems.forEach(function (item) {
      const rect = item.wrap.getBoundingClientRect();
      if (rect.bottom < -80 || rect.top > vh + 80) return;
      const progress = getViewportProgress(rect);
      item.img.style.setProperty("--parallax-y", (progress * 18).toFixed(2) + "px");
    });

    // 4. Timeline Photo Inner Parallax
    timelineItems.forEach(function (item) {
      const rect = item.wrap.getBoundingClientRect();
      if (rect.bottom < -80 || rect.top > vh + 80) return;
      const progress = getViewportProgress(rect);
      item.img.style.setProperty("--parallax-y", (progress * 16).toFixed(2) + "px");
    });

    // 5. Couple Profile Photo Subtle Vertical Shift
    coupleItems.forEach(function (item) {
      const rect = item.wrap.getBoundingClientRect();
      if (rect.bottom < -80 || rect.top > vh + 80) return;
      const progress = getViewportProgress(rect);
      const posY = 34 + progress * 8;
      item.img.style.objectPosition = "center " + posY.toFixed(1) + "%";
    });

    // 6. Corner Floral Ornaments Subtle Drift (arah seragam agar bunga sambungan tidak terpisah)
    floralCorners.forEach(function (corner) {
      const parent = corner.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      if (rect.bottom < -100 || rect.top > vh + 100) return;
      const progress = getViewportProgress(rect);
      corner.style.setProperty("--corner-y", (progress * 6).toFixed(2) + "px");
    });
  }

  let ticking = false;
  function onScrollOrResize() {
    if (!ticking) {
      window.requestAnimationFrame(function () {
        updateParallax();
        ticking = false;
      });
      ticking = true;
    }
  }

  window.addEventListener("scroll", onScrollOrResize, { passive: true });
  window.addEventListener("resize", onScrollOrResize, { passive: true });
  updateParallax();
}

// ============================================================
// 11. BACKGROUND MUSIC PLAYER (BACKSOUND)
// ============================================================
let isMusicPlaying = false;
let userPausedMusic = false;
let musicFadeTimer = null;

function updateMusicButtonUI(playing) {
  const btn = document.getElementById("music-toggle");
  const icon = document.getElementById("music-icon");
  if (!btn || !icon) return;

  btn.classList.toggle("playing", playing);
  btn.classList.toggle("paused", !playing);
  btn.setAttribute("aria-pressed", playing ? "true" : "false");
  icon.className = playing ? "fa-solid fa-compact-disc" : "fa-solid fa-volume-xmark";
}

function playMusic(withFade) {
  const audio = document.getElementById("bg-music");
  if (!audio) return;

  if (musicFadeTimer) {
    clearInterval(musicFadeTimer);
    musicFadeTimer = null;
  }

  const targetVolume = 0.7;
  audio.volume = withFade ? 0.05 : targetVolume;

  const playPromise = audio.play();
  if (playPromise && typeof playPromise.then === "function") {
    playPromise.then(function () {
      isMusicPlaying = true;
      updateMusicButtonUI(true);

      if (withFade) {
        musicFadeTimer = setInterval(function () {
          if (audio.volume + 0.08 >= targetVolume) {
            audio.volume = targetVolume;
            clearInterval(musicFadeTimer);
            musicFadeTimer = null;
          } else {
            audio.volume = +(audio.volume + 0.08).toFixed(2);
          }
        }, 80);
      }
    }).catch(function () {
      isMusicPlaying = false;
      updateMusicButtonUI(false);
    });
  }
}

function pauseMusic() {
  const audio = document.getElementById("bg-music");
  if (!audio) return;

  if (musicFadeTimer) {
    clearInterval(musicFadeTimer);
    musicFadeTimer = null;
  }

  audio.pause();
  isMusicPlaying = false;
  updateMusicButtonUI(false);
}

function toggleMusic() {
  if (isMusicPlaying) {
    userPausedMusic = true;
    pauseMusic();
    showToast("Musik latar dijeda");
  } else {
    userPausedMusic = false;
    playMusic(false);
    showToast("Musik latar dinyalakan");
  }
}

function initMusicPlayer() {
  const btn = document.getElementById("music-toggle");
  if (btn) {
    btn.addEventListener("click", toggleMusic);
  }

  // Jeda otomatis saat tab disembunyikan, lanjutkan lagi saat kembali
  document.addEventListener("visibilitychange", function () {
    const audio = document.getElementById("bg-music");
    if (!audio) return;
    if (document.hidden && isMusicPlaying) {
      audio.pause();
    } else if (!document.hidden && isMusicPlaying && !userPausedMusic) {
      audio.play().catch(function () {});
    }
  });
}

// ============================================================
// 12. GALLERY CAROUSEL WITH PROGRESS SCRUBBER & AUTO-PLAY
// ============================================================
function initGalleryCarousel() {
  const track = document.getElementById("carousel-track");
  const scrubber = document.getElementById("carousel-scrubber");
  const fill = document.getElementById("carousel-scrubber-fill");
  const thumb = document.getElementById("carousel-scrubber-thumb");
  const counter = document.getElementById("carousel-counter");
  const prevBtn = document.getElementById("carousel-prev");
  const nextBtn = document.getElementById("carousel-next");
  const autoBtn = document.getElementById("carousel-autoplay-btn");
  const autoIcon = document.getElementById("carousel-autoplay-icon");

  if (!track || !scrubber || !fill || !thumb) return;

  const slides = Array.from(track.querySelectorAll(".carousel-slide"));
  const total = slides.length;
  if (total === 0) return;

  let currentIndex = 0;
  let isAutoPlay = !prefersReducedMotion();
  let isHovering = false;
  let isScrubbing = false;
  let isPointerDragging = false;
  let autoTimer = null;
  let rafId = null;

  function getMaxScroll() {
    return Math.max(1, track.scrollWidth - track.clientWidth);
  }

  function getSlideCenterLeft(index) {
    const slide = slides[index];
    if (!slide) return 0;
    const raw = slide.offsetLeft - (track.clientWidth - slide.offsetWidth) / 2;
    return Math.max(0, Math.min(getMaxScroll(), raw));
  }

  function findClosestSlideIndex() {
    const viewportCenter = track.scrollLeft + track.clientWidth / 2;
    let bestIdx = 0;
    let bestDist = Infinity;
    slides.forEach(function (slide, idx) {
      const slideCenter = slide.offsetLeft + slide.offsetWidth / 2;
      const dist = Math.abs(viewportCenter - slideCenter);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = idx;
      }
    });
    return bestIdx;
  }

  function updateScrubberUI() {
    const maxScroll = getMaxScroll();
    const progress = Math.max(0, Math.min(1, track.scrollLeft / maxScroll));

    // Update fill & draggable thumb position
    fill.style.transform = "scaleX(" + Math.max(0.02, progress).toFixed(4) + ")";
    const trackWidth = scrubber.clientWidth;
    const thumbWidth = thumb.offsetWidth || 22;
    const thumbX = progress * Math.max(0, trackWidth - thumbWidth);
    thumb.style.left = thumbX.toFixed(1) + "px";

    // Update active slide & counter
    currentIndex = findClosestSlideIndex();
    slides.forEach(function (s, idx) {
      s.classList.toggle("is-active", idx === currentIndex);
    });

    if (counter) {
      counter.textContent = (currentIndex + 1) + " / " + total;
    }
    scrubber.setAttribute("aria-valuenow", String(currentIndex + 1));
  }

  function scheduleUIUpdate() {
    if (rafId) return;
    rafId = window.requestAnimationFrame(function () {
      updateScrubberUI();
      rafId = null;
    });
  }

  function goToSlide(index, smooth) {
    const targetIdx = (index % total + total) % total;
    track.scrollTo({
      left: getSlideCenterLeft(targetIdx),
      behavior: smooth === false ? "auto" : "smooth"
    });
  }

  function updateAutoPlayUI() {
    if (!autoBtn || !autoIcon) return;
    autoBtn.setAttribute("aria-pressed", isAutoPlay ? "true" : "false");
    autoBtn.setAttribute("aria-label", isAutoPlay ? "Jeda slider otomatis" : "Putar slider otomatis");
    autoIcon.className = isAutoPlay ? "fa-solid fa-pause text-[11px]" : "fa-solid fa-play text-[11px]";
  }

  function stopAutoPlayTimer() {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
    }
  }

  function startAutoPlayTimer() {
    stopAutoPlayTimer();
    if (!isAutoPlay) return;
    autoTimer = setInterval(function () {
      const lightbox = document.getElementById("lightbox-modal");
      const lightboxOpen = lightbox && lightbox.classList.contains("active");
      if (isHovering || isScrubbing || isPointerDragging || document.hidden || lightboxOpen) {
        return;
      }
      goToSlide(currentIndex + 1, true);
    }, 3200);
  }

  // Scroll listener
  track.addEventListener("scroll", scheduleUIUpdate, { passive: true });
  window.addEventListener("resize", scheduleUIUpdate, { passive: true });

  // Pause saat hover / sentuh
  track.addEventListener("mouseenter", function () { isHovering = true; });
  track.addEventListener("mouseleave", function () { isHovering = false; });
  track.addEventListener("touchstart", function () { isHovering = true; }, { passive: true });
  track.addEventListener("touchend", function () {
    setTimeout(function () { isHovering = false; }, 1200);
  }, { passive: true });

  // Desktop drag-to-scroll (dengan guard agar drag tidak memicu lightbox)
  let dragStartX = 0;
  let dragStartScroll = 0;
  let hasDragged = false;

  track.addEventListener("mousedown", function (e) {
    if (e.button !== 0) return;
    isPointerDragging = true;
    hasDragged = false;
    dragStartX = e.clientX;
    dragStartScroll = track.scrollLeft;
    track.classList.add("is-dragging");
  });

  window.addEventListener("mousemove", function (e) {
    if (!isPointerDragging) return;
    const dx = e.clientX - dragStartX;
    if (Math.abs(dx) > 6) hasDragged = true;
    track.scrollLeft = dragStartScroll - dx;
  });

  window.addEventListener("mouseup", function () {
    if (!isPointerDragging) return;
    isPointerDragging = false;
    track.classList.remove("is-dragging");
    if (hasDragged) {
      goToSlide(findClosestSlideIndex(), true);
      setTimeout(function () { hasDragged = false; }, 60);
    }
  });

  track.addEventListener("click", function (e) {
    if (hasDragged) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  // Interactive Progress Scrubber (klik & geser jari/mouse)
  function scrubFromClientX(clientX) {
    const rect = scrubber.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
    track.scrollLeft = ratio * getMaxScroll();
    updateScrubberUI();
  }

  scrubber.addEventListener("pointerdown", function (e) {
    isScrubbing = true;
    track.classList.add("is-scrubbing");
    scrubber.classList.add("is-scrubbing");
    if (scrubber.setPointerCapture) {
      scrubber.setPointerCapture(e.pointerId);
    }
    scrubFromClientX(e.clientX);
  });

  scrubber.addEventListener("pointermove", function (e) {
    if (!isScrubbing) return;
    scrubFromClientX(e.clientX);
  });

  function endScrub() {
    if (!isScrubbing) return;
    isScrubbing = false;
    track.classList.remove("is-scrubbing");
    scrubber.classList.remove("is-scrubbing");
    goToSlide(findClosestSlideIndex(), true);
  }

  scrubber.addEventListener("pointerup", endScrub);
  scrubber.addEventListener("pointercancel", endScrub);

  scrubber.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      goToSlide(currentIndex + 1, true);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      goToSlide(currentIndex - 1, true);
    }
  });

  // Tombol Prev, Next & Auto-Play Toggle
  if (prevBtn) {
    prevBtn.addEventListener("click", function () {
      goToSlide(currentIndex - 1, true);
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener("click", function () {
      goToSlide(currentIndex + 1, true);
    });
  }
  if (autoBtn) {
    autoBtn.addEventListener("click", function () {
      isAutoPlay = !isAutoPlay;
      updateAutoPlayUI();
      if (isAutoPlay) {
        startAutoPlayTimer();
      } else {
        stopAutoPlayTimer();
      }
    });
  }

  updateAutoPlayUI();
  updateScrubberUI();
  startAutoPlayTimer();
}

// ============================================================
// 13. INITIALIZATION ON DOM READY
// ============================================================
document.addEventListener("DOMContentLoaded", function () {
  applyConfigToDOM();

  // Set nama tamu dari URL ?to=Nama+Tamu
  const guestName = getGuestName();
  const guestNameEl = document.getElementById("guest-name");
  if (guestNameEl) {
    guestNameEl.textContent = guestName;
    // Pre-fill nama di form RSVP jika bukan default
    const rsvpNameInput = document.getElementById("rsvp-name");
    if (rsvpNameInput && guestName !== "Tamu Undangan") {
      rsvpNameInput.value = guestName;
    }
  }

  // Tombol Buka Undangan
  const openBtn = document.getElementById("open-btn");
  if (openBtn) {
    openBtn.addEventListener("click", openInvitation);
  }

  // Inisialisasi Countdown, RSVP, dan Ucapan
  initCountdown();
  loadWishes();
  initRSVPForm();
  trackInvitationVisit();

  // Inisialisasi Lightbox pool & swipe gesture
  collectLightboxImages();
  initLightboxSwipe();

  // Inisialisasi Cover Depth Parallax
  initCoverParallax();

  // Inisialisasi Kontrol Musik Latar
  initMusicPlayer();

  // Inisialisasi Galeri Carousel + Progress Scrubber
  initGalleryCarousel();

  // Inisialisasi AOS (Animate On Scroll — aktif saat scroll ke bawah & ke atas)
  if (typeof AOS !== "undefined") {
    AOS.init({
      duration: 750,
      easing: "ease-out-cubic",
      once: false,
      mirror: true,
      offset: 40
    });
  }
});
