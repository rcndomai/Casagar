(() => {
  const app = window.Casagar;

  app.renderBooking = (room) => {
    const earliestDate = new Date();
    earliestDate.setDate(earliestDate.getDate() + 1);
    const toDateInputValue = (date) => date.toISOString().slice(0, 10);
    const minimumDate = toDateInputValue(earliestDate);

    app.root.innerHTML = `
      ${app.renderHeader()}
      <section class="detail-wrap booking-page">
        <div class="detail-top">
          <a class="back-link" href="${room.id}.html"><span class="back-icon">‹</span>Back</a>
        </div>
        <article class="booking-card">
          <div class="booking-room">
            <div class="booking-cover" style="background-image:url('${room.image}')"></div>
            <div class="booking-room-copy">
              <h1>${room.name}</h1>
              <p>${room.description}</p>
            </div>
            <ul class="booking-amenities">
              ${room.amenities
                .map(
                  (amenity) => `
                    <li><span class="amenity-check" aria-hidden="true">✓</span>${amenity}</li>
                  `,
                )
                .join("")}
            </ul>
          </div>
          <form id="bookingChoices" class="booking-choices">
            <label class="date-choice">
              <span>Check In Date</span>
              <span class="date-box">
                <input type="date" id="checkin" min="${minimumDate}" required>
                <strong id="checkinLabel">Select a date</strong>
              </span>
            </label>
            <label class="date-choice">
              <span>Check Out Date</span>
              <span class="date-box">
                <input type="date" id="checkout" min="${minimumDate}" required>
                <strong id="checkoutLabel">Select a date</strong>
              </span>
            </label>
            <section class="booking-total">
              <div class="price-hint">PHP ${room.price.toLocaleString()} × <span id="nightCount">0 nights</span></div>
              <p>TOTAL: PHP <strong id="totalPrice">${room.price.toLocaleString()}</strong></p>
              <button class="btn book" id="confirmBooking" disabled>BOOK NOW</button>
            </section>
          </form>
        </article>
      </section>
    `;

    app.bindNavigation();

    const checkIn = document.querySelector("#checkin");
    const checkOut = document.querySelector("#checkout");
    const checkInLabel = document.querySelector("#checkinLabel");
    const checkOutLabel = document.querySelector("#checkoutLabel");
    const confirmButton = document.querySelector("#confirmBooking");
    const formatDate = (value) =>
      new Date(`${value}T00:00:00`).toLocaleDateString("en-PH", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });

    document.querySelectorAll(".date-box").forEach((dateBox) => {
      dateBox.addEventListener("click", () => {
        const input = dateBox.querySelector("input");
        if (input.showPicker) input.showPicker();
      });
    });

    const updatePrice = () => {
      if (checkIn.value) checkInLabel.textContent = formatDate(checkIn.value);
      if (checkOut.value) checkOutLabel.textContent = formatDate(checkOut.value);

      if (checkIn.value) {
        const minimumCheckOut = new Date(`${checkIn.value}T00:00:00`);
        minimumCheckOut.setDate(minimumCheckOut.getDate() + 1);
        checkOut.min = toDateInputValue(minimumCheckOut);

        if (checkOut.value && checkOut.value <= checkIn.value) {
          checkOut.value = "";
          checkOutLabel.textContent = "Select a date";
        }
      }

      const nights =
        checkIn.value && checkOut.value
          ? Math.ceil((new Date(checkOut.value) - new Date(checkIn.value)) / 86400000)
          : 0;

      document.querySelector("#nightCount").textContent =
        `${nights} night${nights === 1 ? "" : "s"}`;
      document.querySelector("#totalPrice").textContent =
        (nights * room.price).toLocaleString();
      confirmButton.disabled = nights === 0;
    };

    checkIn.addEventListener("change", updatePrice);
    checkOut.addEventListener("change", updatePrice);

    document.querySelector("#bookingChoices").addEventListener("submit", (event) => {
      event.preventDefault();
      if (confirmButton.disabled) return;

      const booking = {
        id: Date.now(),
        email: app.getUser()?.email || null,
        room: room.name,
        roomId: room.id,
        price: Number(document.querySelector("#totalPrice").textContent.replaceAll(",", "")),
        checkin: checkIn.value,
        checkout: checkOut.value,
        status: "Confirmed",
      };

      fetch("http://localhost:3000/booking", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(booking)
      })
      .then(response => response.json())
      .then(data => {
        console.log("Booking saved:", data);
        app.renderReceipt(booking, formatDate);
      })
      .catch(error => {
        console.error(error);
        alert("Failed to save booking");
      });
    });
  };

  app.renderReceipt = (booking, formatDate) => {
    const nights = Math.ceil(
      (new Date(booking.checkout) - new Date(booking.checkin)) / 86400000,
    );

    app.root.innerHTML = `
      ${app.renderHeader()}
      <section class="booking-receipt-page">
        <article class="booking-receipt">
          <span class="receipt-check">✓</span>
          <div class="eyebrow">Reservation complete</div>
          <h1>You’re booked at ${booking.room}.</h1>
          <p>Your stay is confirmed. Here are your reservation details:</p>
          <div class="receipt-row"><span>Check-in</span><strong>${formatDate(booking.checkin)}</strong></div>
          <div class="receipt-row"><span>Check-out</span><strong>${formatDate(booking.checkout)}</strong></div>
          <div class="receipt-row"><span>Number of nights</span><strong>${nights}</strong></div>
          <div class="receipt-row"><span>Total</span><strong>PHP ${booking.price.toLocaleString()}</strong></div>
          <a class="btn receipt-back" href="rooms.html">Back to rooms</a>
        </article>
      </section>
    `;
  };
})();
