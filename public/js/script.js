(() => {
  "use strict";

  // ── Bootstrap form validation ─────────────────────────────────────────────
  const forms = document.querySelectorAll(".needs-validation");
  Array.from(forms).forEach((form) => {
    form.addEventListener(
      "submit",
      (event) => {
        if (!form.checkValidity()) {
          event.preventDefault();
          event.stopPropagation();
        }
        form.classList.add("was-validated");
      },
      false
    );
  });

  // ── Wishlist toggle without page reload (progressive enhancement) ─────────
  const wishlistForms = document.querySelectorAll(".wishlist-form");
  const navWishlistCount = document.getElementById("navbar-wishlist-count");

  wishlistForms.forEach((form) => {
    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      const listingId = form.dataset.listingId;
      const isCurrentlyWishlisted = form.dataset.wishlisted === "true";
      const method = isCurrentlyWishlisted ? "DELETE" : "POST";
      const button = form.querySelector("button");
      if (!listingId || !button) return;

      button.disabled = true;

      try {
        const res = await fetch(`/wishlist/${listingId}`, {
          method,
          headers: {
            Accept: "application/json",
            "X-Requested-With": "XMLHttpRequest",
          },
        });

        const data = await res.json().catch(() => ({}));

        if (res.status === 401 && data.redirectUrl) {
          window.location.href = data.redirectUrl;
          return;
        }

        if (!res.ok || !data.success) {
          // Fallback to normal form submission if something unexpected happens
          form.submit();
          return;
        }

        const nowWishlisted = Boolean(data.wishlisted);
        form.dataset.wishlisted = nowWishlisted ? "true" : "false";
        form.action = `/wishlist/${listingId}${nowWishlisted ? "?_method=DELETE" : ""}`;

        // Update icon/button state for both card hearts and show-page button
        const icon = button.querySelector("i");
        if (button.classList.contains("wishlist-detail-btn")) {
          button.classList.toggle("btn-danger", nowWishlisted);
          button.classList.toggle("btn-outline-danger", !nowWishlisted);
          const labelSpan = button.querySelector("span");
          if (labelSpan) {
            labelSpan.textContent = nowWishlisted ? "Saved in Wishlist" : "Save to Wishlist";
          }
        } else {
          button.classList.toggle("is-wishlisted", nowWishlisted);
          button.title = nowWishlisted ? "Remove from Wishlist" : "Save to Wishlist";
          button.setAttribute("aria-label", button.title);
        }

        if (icon) {
          icon.classList.toggle("fa-solid", nowWishlisted);
          icon.classList.toggle("fa-regular", !nowWishlisted);
        }

        if (navWishlistCount && typeof data.count === "number") {
          navWishlistCount.textContent = data.count;
        }
      } catch (err) {
        form.submit();
      } finally {
        button.disabled = false;
      }
    });
  });

  // ── Booking form calculation & client-side validation ─────────────────────
  const bookingCard = document.getElementById("booking-form-card");
  const bookingForm = document.getElementById("booking-form");
  const checkInInput = document.getElementById("booking-checkin");
  const checkOutInput = document.getElementById("booking-checkout");
  const guestsInput = document.getElementById("booking-guests");
  const summaryNights = document.getElementById("summary-nights");
  const summaryTotal = document.getElementById("summary-total");
  const bookingErrorBox = document.getElementById("booking-client-error");
  const bookingCollapseEl = document.getElementById("bookingFormCollapse");

  if (bookingCollapseEl) {
    bookingCollapseEl.addEventListener("shown.bs.collapse", () => {
      bookingCollapseEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }

  if (bookingCard && bookingForm && checkInInput && checkOutInput && guestsInput) {
    const pricePerNight = Number(bookingCard.dataset.pricePerNight) || 0;
    const MS_PER_DAY = 1000 * 60 * 60 * 24;

    const getLocalTodayStr = () => {
      const now = new Date();
      return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
        now.getDate()
      ).padStart(2, "0")}`;
    };

    const parseDateUtc = (val) => {
      const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(val || "");
      if (!match) return null;
      return Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    };

    const showBookingError = (msg) => {
      if (!bookingErrorBox) return;
      if (msg) {
        bookingErrorBox.textContent = msg;
        bookingErrorBox.classList.remove("d-none");
      } else {
        bookingErrorBox.textContent = "";
        bookingErrorBox.classList.add("d-none");
      }
    };

    const updateBookingSummary = () => {
      const inVal = checkInInput.value;
      const outVal = checkOutInput.value;
      const todayStr = getLocalTodayStr();

      if (inVal) {
        // Minimum checkout is next day after check-in
        const inMs = parseDateUtc(inVal);
        if (inMs !== null) {
          const nextDay = new Date(inMs + MS_PER_DAY);
          const nextDayStr = `${nextDay.getUTCFullYear()}-${String(
            nextDay.getUTCMonth() + 1
          ).padStart(2, "0")}-${String(nextDay.getUTCDate()).padStart(2, "0")}`;
          checkOutInput.min = nextDayStr;
        }
      } else {
        checkOutInput.min = todayStr;
      }

      const inMs = parseDateUtc(inVal);
      const outMs = parseDateUtc(outVal);
      const todayMs = parseDateUtc(todayStr);

      if (inMs === null || outMs === null) {
        summaryNights.textContent = "Select dates";
        summaryTotal.textContent = "₹ 0";
        showBookingError("");
        return;
      }

      if (inMs < todayMs) {
        summaryNights.textContent = "Invalid dates";
        summaryTotal.textContent = "₹ 0";
        showBookingError("Check-in date cannot be in the past.");
        return;
      }

      const nights = Math.round((outMs - inMs) / MS_PER_DAY);
      if (nights <= 0) {
        summaryNights.textContent = "Invalid dates";
        summaryTotal.textContent = "₹ 0";
        showBookingError("Check-out date must be after check-in date.");
        return;
      }

      showBookingError("");
      const total = nights * pricePerNight;
      summaryNights.textContent = `${nights} night${nights === 1 ? "" : "s"}`;
      summaryTotal.textContent = `₹ ${total.toLocaleString("en-IN")}`;
    };

    checkInInput.addEventListener("change", updateBookingSummary);
    checkOutInput.addEventListener("change", updateBookingSummary);
    guestsInput.addEventListener("input", () => {
      if (Number(guestsInput.value) >= 1) showBookingError("");
    });

    bookingForm.addEventListener("submit", (event) => {
      const todayMs = parseDateUtc(getLocalTodayStr());
      const inMs = parseDateUtc(checkInInput.value);
      const outMs = parseDateUtc(checkOutInput.value);
      const guests = parseInt(guestsInput.value, 10);

      if (inMs === null || outMs === null || isNaN(guests)) {
        event.preventDefault();
        event.stopPropagation();
        showBookingError("Please complete all booking fields.");
        return;
      }

      if (inMs < todayMs) {
        event.preventDefault();
        event.stopPropagation();
        showBookingError("Check-in date cannot be in the past.");
        return;
      }

      if (outMs <= inMs) {
        event.preventDefault();
        event.stopPropagation();
        showBookingError("Check-out date must be after check-in date.");
        return;
      }

      if (guests < 1) {
        event.preventDefault();
        event.stopPropagation();
        showBookingError("Number of guests must be at least 1.");
        return;
      }

      showBookingError("");
    });
  }
})();
