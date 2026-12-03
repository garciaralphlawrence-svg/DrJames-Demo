(() => {

  const D = window.DJ_DATA;
  const sheet = document.querySelector('#booking-sheet');
  const backdrop = document.querySelector('#sheet-backdrop');
  const toastEl = document.querySelector('#toast');

  let step = 1;
  let state = {
    branchId: '',
    serviceId: '',
    date: '',
    time: '',
    name: '',
    phone: '',
    email: '',
    notes: '',
    ref: ''
  };
  let trigger = null;
  let filter = '';
  let region = 'All';
  let hasInteracted = false;

  const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[char]));
  const branch = (id) => D.branches.find((item) => item.id === id);
  const service = (id) => D.services.find((item) => item.id === id);

  function hashSet(hash) {
    if (location.hash !== hash) history.pushState({ dj: true }, '', hash);
  }

  function toast(message) {
    toastEl.textContent = message;
    toastEl.classList.add('show');
    setTimeout(() => {
      toastEl.classList.remove('show');
      toastEl.textContent = '';
    }, 2600);
  }

  function savePrefillUrl() {
    const query = new URLSearchParams(location.search);
    if (state.branchId) query.set('branch', state.branchId);
    else query.delete('branch');
    if (state.serviceId) query.set('service', state.serviceId);
    else query.delete('service');

    const search = query.toString();
    const suffix = search ? `?${search}` : '';
    history.replaceState(history.state, '', `${location.pathname}${suffix}${location.hash}`);
  }

  function imgset(id) {
    const widths = D.imgWidths[id] || D.imgWidths.default;
    return widths.map((width) => `assets/img/${id}-${width}.webp ${width}w`).join(', ');
  }

  function renderServices() {
    const list = document.querySelector('#service-list');
    list.innerHTML = D.services.map((item) => `
      <article class="service-card">
        <div class="service-photo"><img src="assets/img/${item.image}-480.webp" alt="" loading="lazy" data-pos="${esc(item.objectPosition || '50% 50%')}"></div>
        <div class="service-copy">
          <h3>${esc(item.name)}</h3>
          <p>${esc(item.text)}</p>
          <button class="button button-outline" data-book-service="${item.id}">Request this</button>
        </div>
      </article>
    `).join('');
    list.querySelectorAll('img[data-pos]').forEach((img) => { img.style.objectPosition = img.dataset.pos; });
  }

  function renderFilters() {
    const filters = document.querySelector('#region-filter');
    filters.innerHTML = ['All', ...D.regions].map((item) => `
      <button type="button" aria-pressed="${item === region}" data-region="${esc(item)}">${esc(item)} <span class="count">${item === 'All' ? D.branches.length : D.branches.filter((b) => b.region === item).length}</span></button>
    `).join('');
  }

  function renderBranches() {
    const branches = D.branches.filter((item) => region === 'All' || item.region === region);
    const list = document.querySelector('#branch-list');

    list.innerHTML = branches.map((item) => {
      const hours = (D.hours[item.id] || D.hours.default).label;
      const mapQuery = encodeURIComponent(`Dr. James Dental Clinic, ${item.address}`);

      return `
        <article class="branch-card">
          <div class="branch-photo">
            <img loading="lazy" src="assets/img/${item.id}-480.webp" srcset="${imgset(item.id)}"
              sizes="(max-width: 700px) 92vw, (max-width: 1100px) 45vw, 30vw" alt="${esc(item.name)} storefront">
            <span class="branch-region">${esc(item.region)}</span>
          </div>
          <div class="branch-body">
            <h3>${esc(item.name)}</h3>
            <p class="branch-address">${esc(item.address)}</p>
            <p class="branch-hours">${hours}</p>
          </div>
          <div class="branch-actions">
            <button class="button button-light" data-book-branch="${item.id}">Request here</button>
            <a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&amp;query=${mapQuery}">Maps <span aria-hidden="true">↗</span></a>
            <a href="tel:${D.contacts.phone}" aria-label="Call the main line">Call</a>
          </div>
        </article>
      `;
    }).join('');
  }
  renderServices();renderFilters();renderBranches();
  // Pretty Manila date for people; the stored value stays ISO.
  function niceDate(day) {
    if (!day) return '';
    return new Intl.DateTimeFormat('en-PH', { timeZone: 'Asia/Manila', weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(`${day}T12:00:00+08:00`));
  }
  function niceTime(time) {
    if (!time) return '';
    const [h, m] = time.split(':').map(Number);
    return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
  }
  document.addEventListener('click',e=>{
    const book=e.target.closest('[data-book]'), bs=e.target.closest('[data-book-service]'), bb=e.target.closest('[data-book-branch]'), ap=e.target.closest('[data-appointments]');
    if(book){openBook();mobileMenu.hidden=true;menu.setAttribute('aria-expanded','false');return} if(bs){openBook({serviceId:bs.dataset.bookService});return}if(bb){openBook({branchId:bb.dataset.bookBranch});return}if(ap){openAppointments();mobileMenu.hidden=true;menu.setAttribute('aria-expanded','false');return}
    const rb=e.target.closest('[data-region]');if(rb){region=rb.dataset.region;renderFilters();renderBranches();document.dispatchEvent(new CustomEvent('dj:branches'));return}
    if(e.target.closest('[data-close-sheet]'))closeSheet();
    const action=e.target.closest('[data-action]');if(action)handleAction(action.dataset.action,action.dataset.value);
  });
  const menu=document.querySelector('.menu-toggle'),mobileMenu=document.querySelector('.mobile-menu');menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));mobileMenu.hidden=!open});mobileMenu.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{menu.setAttribute('aria-expanded','false');mobileMenu.hidden=true}));
  function openBook(prefill = {}) {
    trigger = document.activeElement;
    const query = new URLSearchParams(location.search);
    const branchId = prefill.branchId || query.get('branch') || '';
    const serviceId = prefill.serviceId || query.get('service') || '';
    const freshRequest = step === 6 || (!state.branchId && !state.serviceId);
    const hasPrefill = Boolean(branchId || serviceId);
    const reset = freshRequest || Object.keys(prefill).length > 0 || (hasPrefill && !hasInteracted);

    if (reset) {
      state = { branchId: '', serviceId: '', date: '', time: '', name: '', phone: '', email: '', notes: '', ref: '', ...prefill };
    }

    const invalid = (branchId && !branch(branchId)) || (serviceId && !service(serviceId));
    if (branchId || serviceId) {
      state.branchId = branch(branchId) ? branchId : '';
      state.serviceId = service(serviceId) ? serviceId : '';
    }

    const hashStep = location.hash.match(/^#book\/(\d)$/);
    step = hashStep ? Math.max(1, Math.min(5, Number(hashStep[1]))) : reset ? 1 : step;
    sheet.hidden = false;
    backdrop.hidden = false;
    document.body.classList.add('sheet-open');
    hashSet(`#book/${step}`);
    renderStep(invalid ? 'That branch/service link isn’t recognised — please choose one.' : '');
    setTimeout(() => sheet.querySelector('button, input')?.focus(), 20);
  }

  function closeSheet() {
    sheet.hidden = true;
    backdrop.hidden = true;
    document.body.classList.remove('sheet-open');
    if (location.hash.startsWith('#book')) {
      history.pushState({}, '', location.pathname + location.search);
    }
    if (trigger?.focus) {
      if (trigger.offsetParent !== null) trigger.focus();
      else menu.focus();
    }
  }

  backdrop.addEventListener('click', closeSheet);
  document.addEventListener('keydown', (event) => {
    if (sheet.hidden) return;
    if (event.key === 'Escape') {
      closeSheet();
      return;
    }
    if (event.key !== 'Tab') return;

    const focusable = [...sheet.querySelectorAll('button:not(:disabled), a[href], input, textarea, [tabindex="0"]')]
      .filter((element) => element.offsetParent !== null);
    if (!focusable.length) return;

    const first = focusable[0];
    const last = focusable.at(-1);
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });
  function renderStep(note = '', focusHeading = true) {
    hashSet(`#book/${step}`);
    const titles = ['Branch', 'Service', 'Preferred date & time', 'Your details', 'Review'];
    const title = titles[step - 1];
    let content = '';

    if (step === 1) {
      const groups = D.regions.map((regionName) => {
        const matches = D.branches.filter((item) => {
          const searchText = `${item.name} ${item.address}`.toLowerCase();
          return item.region === regionName && searchText.includes(filter);
        });
        if (!matches.length) return '';

        const choices = matches.map((item) => `
          <button class="choice ${state.branchId === item.id ? 'selected' : ''}"
            data-action="branch" data-value="${item.id}">${esc(item.name)}</button>
        `).join('');
        return `<p class="branch-group-label">${esc(regionName)}</p>${choices}`;
      }).join('');

      content = `
        <label class="field">Find a branch
          <input class="branch-search" id="branch-filter" value="${esc(filter)}" autocomplete="off">
        </label>
        <button class="choice" data-action="nearest">Find nearest (optional)</button>
        <p class="inline-note">${esc(note)}</p>
        <div class="choice-list">${groups}</div>
      `;
    }

    if (step === 2) {
      const services = D.services.map((item) => `
        <button class="choice ${state.serviceId === item.id ? 'selected' : ''}"
          data-action="service" data-value="${item.id}">
          <strong>${esc(item.name)}</strong><br>${esc(item.text)}
        </button>
      `).join('');
      const consultationClass = state.serviceId === 'consult' ? 'selected' : '';
      content = `
        <div class="choice-list">
          ${services}
          <button class="choice ${consultationClass}" data-action="service" data-value="consult">Consultation / Not sure yet</button>
        </div>
        <p class="inline-note">${esc(note)}</p>
      `;
    }

    if (step === 3) {
      const calendar = dateMarkup();
      const available = slots();
      if (!available.includes(state.time)) state.time = '';
      const selectedBranch = branch(state.branchId);
      const hours = D.hours[selectedBranch?.id] || D.hours.default;
      const hoursLabel = hours.suggested || hours.label;
      const timeSlots = slots().map((time) => `
        <button role="radio" aria-checked="${state.time === time}"
          class="${state.time === time ? 'selected' : ''}"
          data-action="time" data-value="${time}">${time}</button>
      `).join('');

      content = `
        <p>${hoursLabel}</p>
        ${calendar}
        <div class="slot-list" role="radiogroup" aria-label="Preferred time">${timeSlots}</div>
        <p class="slot-note">This is a preferred time. The branch confirms the final time with you.</p>
        <p class="inline-note">${esc(note)}</p>
      `;
    }

    if (step === 4) {
      content = `
        <div class="field">
          <label for="name">Name</label>
          <input id="name" name="name" value="${esc(state.name)}" autocomplete="name" required>
        </div>
        <div class="field">
          <label for="phone">Mobile number</label>
          <input id="phone" name="phone" type="tel" value="${esc(state.phone)}" autocomplete="tel" required>
        </div>
        <div class="field">
          <label for="email">Email</label>
          <input id="email" name="email" type="email" value="${esc(state.email)}" autocomplete="email">
        </div>
        <div class="field">
          <label for="notes">Notes</label>
          <textarea id="notes" maxlength="300">${esc(state.notes)}</textarea>
        </div>
        <p class="privacy-note">Nothing is uploaded. Your details stay on this page, even if you close and reopen this form, until you refresh and go into the message you copy. Copying puts them on your clipboard. They reach the clinic only when you send it yourself.</p>
        <p class="inline-note">${esc(note)}</p>
      `;
    }

    if (step === 5) {
      content = `${summaryMarkup()}<p class="inline-note">${esc(note)}</p>`;
    }

    const nextLabel = {
      1: 'Service',
      2: 'Preferred date & time',
      3: 'Your details',
      4: 'Review'
    }[step];
    const progress = step <= 5
      ? `<div class="progress" role="progressbar" aria-valuemin="1" aria-valuemax="5" aria-valuenow="${step}" aria-label="Step ${step} of 5">${[1, 2, 3, 4, 5].map((number) => `<span class="${number <= step ? 'active' : ''}"></span>`).join('')}</div>`
      : '';
    const heading = step === 6 ? `Request no. ${esc(state.ref)}` : title;
    const nextButton = step < 5
      ? `<button class="button" data-action="next">${nextLabel}</button>`
      : step === 5
        ? '<button class="button" data-action="confirm">Confirm request</button>'
        : '';
    const backButton = step > 1 && step < 6
      ? '<button class="button button-outline" data-action="back">Back</button>'
      : '';

    sheet.innerHTML = `
      <div class="sheet-head">
        <p class="sheet-ribbon">Concept demo — requests are sent by you via Messenger</p>
        <div class="sheet-top">
          <h2 id="sheet-title">${step === 6 ? 'Request ready' : 'Appointment request'}</h2>
          <button class="close-sheet" data-close-sheet aria-label="Close ×">×</button>
        </div>
        ${progress}
      </div>
      <div class="step-content" aria-live="polite">
        <h3 tabindex="-1">${heading}</h3>
        ${content}
        ${step === 6 ? confirmationMarkup() : ''}
        <div class="step-nav">${backButton}${nextButton}</div>
      </div>
    `;

    if (step === 1) {
      sheet.querySelector('#branch-filter').addEventListener('input', (event) => {
        filter = event.target.value;
        renderStep('', false);
        const input = sheet.querySelector('#branch-filter');
        input.focus();
        input.setSelectionRange(filter.length, filter.length);
      });
    }

    if (step === 3) {
      sheet.querySelectorAll('[data-day]').forEach((button) => {
        button.addEventListener('click', () => {
          state.date = button.dataset.day;
          if (!slots(state.date).includes(state.time)) state.time = '';
          renderStep();
        });
      });
      sheet.querySelector('.calendar-grid')?.addEventListener('keydown', calendarKeys);
    }

    if (focusHeading) setTimeout(() => sheet.querySelector('.step-content h3')?.focus(), 0);
  }
  // Use Intl in the Manila timezone so the calendar follows the clinic, not the device.
  function todayManila() {
    const options = {
      timeZone: 'Asia/Manila',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    };
    return new Intl.DateTimeFormat('en-CA', options).format(new Date());
  }
  function dateMarkup() {
    const today = todayManila();
    const start = new Date(`${today}T12:00:00+08:00`);
    const days = Array.from({ length: 31 }, (_, offset) => {
      const date = new Date(start.getTime() + offset * 86400000);
      return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila' }).format(date);
    });
    if (!state.date || !days.includes(state.date) || !slots(state.date).length) {
      state.date = days.find((day) => slots(day).length) || '';
      state.time = '';
    }

    const firstWeekday = new Date(`${days[0]}T12:00:00+08:00`).getUTCDay();
    const headings = ['S', 'M', 'T', 'W', 'T', 'F', 'S']
      .map((day) => `<span class="weekday" role="columnheader">${day}</span>`)
      .join('');
    const emptyCells = Array(firstWeekday)
      .fill('<span role="gridcell" aria-hidden="true"></span>');
    const dateCells = days.map((day) => {
      const date = new Date(`${day}T12:00:00+08:00`);
      const label = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Asia/Manila',
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric'
      }).format(date);
      const disabled = !slots(day).length;
      const selected = day === state.date ? 'selected' : '';

      return `<button role="gridcell" aria-label="${label}" data-day="${day}" class="${selected}" ${disabled ? 'disabled' : ''}>${date.getUTCDate()}</button>`;
    });
    const cells = [...emptyCells, ...dateCells];
    const rows = [];

    for (let index = 0; index < cells.length; index += 7) {
      rows.push(`<div role="row">${cells.slice(index, index + 7).join('')}</div>`);
    }

    return `<p>Preferred date &amp; time</p><div class="calendar-grid" role="grid" aria-label="Preferred date"><div role="row">${headings}</div>${rows.join('')}</div>`;
  }
  // Slots are 30 minutes, with a one-hour buffer before closing and a two-hour same-day lead.
  function slots(day = state.date) {
    const selectedBranch = branch(state.branchId);
    const hours = D.hours[selectedBranch?.id] || D.hours.default;
    const lastStartHour = hours.close - 1;
    const now = new Date();
    const timeParts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Manila',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23'
    }).formatToParts(now);
    const hour = Number(timeParts.find((part) => part.type === 'hour').value);
    const minute = Number(timeParts.find((part) => part.type === 'minute').value);
    const currentDay = todayManila();
    const earliestMinutes = day === currentDay ? hour * 60 + minute + 120 : -1;
    const available = [];

    for (let value = hours.open * 60; value <= lastStartHour * 60; value += 30) {
      if (value < earliestMinutes) continue;
      const slotHour = String(Math.floor(value / 60)).padStart(2, '0');
      const slotMinute = String(value % 60).padStart(2, '0');
      available.push(`${slotHour}:${slotMinute}`);
    }
    return available;
  }

  function calendarKeys(event) {
    const arrows = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
    if (!arrows.includes(event.key)) return;

    const days = [...sheet.querySelectorAll('[data-day]:not(:disabled)')];
    const currentIndex = days.indexOf(document.activeElement);
    if (currentIndex < 0) return;
    event.preventDefault();

    const movement = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
      ArrowDown: 7
    }[event.key];
    const nextIndex = Math.max(0, Math.min(days.length - 1, currentIndex + movement));
    days[nextIndex].focus();
  }
  function summaryMarkup(editable = true) {
    const b = branch(state.branchId);
    const s = state.serviceId === 'consult' ? 'Consultation / Not sure yet' : service(state.serviceId)?.name;
    const edit = (n, what) => editable ? `<button data-action="edit" data-value="${n}" aria-label="Edit ${what}">Edit</button>` : '';
    return `<div class="summary-row">${edit(1, 'branch')}<strong>Branch</strong>${esc(b?.name)}<br><small>${esc(b?.address)}</small></div>`
      + `<div class="summary-row">${edit(2, 'service')}<strong>Service</strong>${esc(s)}</div>`
      + `<div class="summary-row">${edit(3, 'date and time')}<strong>Preferred date &amp; time</strong>${esc(niceDate(state.date))} · ${esc(niceTime(state.time))}</div>`
      + `<div class="summary-row">${edit(4, 'your details')}<strong>Your details</strong>${esc(state.name)} · ${esc(state.phone)}</div>`;
  }
  function handleAction(action, value) {
    if (action === 'branch') {
      hasInteracted = true;
      state.branchId = value;
      state.date = '';
      savePrefillUrl();
      step = 2;
      renderStep();
      return;
    }
    if (action === 'service') {
      hasInteracted = true;
      state.serviceId = value;
      savePrefillUrl();
      step = 3;
      renderStep();
      return;
    }
    if (action === 'time') {
      state.time = value;
      renderStep();
      return;
    }
    if (action === 'back') {
      step -= 1;
      renderStep();
      return;
    }
    if (action === 'next') {
      if (step === 1 && !state.branchId) return toast('Branch');
      if (step === 2 && !state.serviceId) return toast('Service');
      if (step === 3 && !state.date) return showErrors(['Choose a preferred date']);
      if (step === 3 && !state.time) return showErrors(['Choose a preferred time']);
      if (step === 4) {
        readFields();
        const errors = validate();
        if (errors.length) return showErrors(errors);
        step = 5;
        renderStep();
        return;
      }
      step += 1;
      renderStep();
      return;
    }
    if (action === 'edit') {
      step = Number(value);
      renderStep();
      return;
    }
    if (action === 'nearest') nearestBranches();
    if (action === 'confirm') confirmRequest();
  }  function readFields() {
    state.name = sheet.querySelector('#name')?.value.trim() || '';
    state.phone = sheet.querySelector('#phone')?.value.trim() || '';
    state.email = sheet.querySelector('#email')?.value.trim() || '';
    state.notes = sheet.querySelector('#notes')?.value.trim() || '';
  }

  function validate() {
    const errors = [];
    const validPhone = /^((09\d{9})|(\+639\d{9})|(09(?:[ -]?\d){9})|(\+639(?:[ -]?\d){9}))$/.test(state.phone);
    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(state.email);

    if (!state.name) errors.push('Name');
    if (!validPhone) errors.push('Mobile number');
    if (state.email && !validEmail) errors.push('Email');
    return errors;
  }

  function showErrors(errors) {
    sheet.querySelectorAll('.error-summary').forEach((old) => old.remove());
    const summary = document.createElement('p');
    summary.className = 'error-summary';
    summary.setAttribute('tabindex', '-1');
    summary.setAttribute('role', 'alert');
    summary.textContent = `Please check: ${errors.join(' · ')}`;
    sheet.querySelector('.step-content').prepend(summary);
    summary.focus();
  }

  function normalizePhone() {
    let phone = state.phone.replace(/[ -]/g, '');
    if (phone.startsWith('+63')) phone = `0${phone.slice(3)}`;
    if (phone.length !== 11) return phone;
    return `${phone.slice(0, 4)} ${phone.slice(4, 7)} ${phone.slice(7)}`;
  }

  function confirmRequest() {
    if (!state.ref) {
      const characters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      state.ref = 'DJ-';
      for (let index = 0; index < 6; index += 1) {
        state.ref += characters[Math.floor(Math.random() * characters.length)];
      }
    }

    state.phone = normalizePhone();
    saveRequest();
    step = 6;
    renderStep();
    if (sheet.dataset.saveFailed === 'true') {
      sheet.querySelector('#save-note').textContent = 'Couldn’t save on this device.';
    }
  }
  function message() {
    const selectedBranch = branch(state.branchId);
    const selectedService = state.serviceId === 'consult'
      ? 'Consultation / Not sure yet'
      : service(state.serviceId)?.name;
    const lines = [
      `Request no. ${state.ref}`,
      selectedBranch?.name,
      selectedBranch?.address,
      `${niceDate(state.date)} · ${niceTime(state.time)} (Manila time)`,
      selectedService,
      state.name,
      state.phone
    ];

    if (state.email) lines.push(state.email);
    if (state.notes) lines.push(state.notes);
    return lines.join('\n');
  }

  function confirmationMarkup() {
    const calendarUrl = URL.createObjectURL(new Blob([ics()], { type: 'text/calendar' }));
    return `
      <div class="confirm-box">
        ${summaryMarkup(false)}
        <p class="confirm-hint">Last step: copy the message and send it on Messenger. Your request reaches the clinic once you send it.</p>
      </div>
      <textarea class="confirm-text" readonly aria-label="Prepared message">${esc(message())}</textarea>
      <div class="sheet-actions">
        <button class="button" data-action="copy">Copy message</button>
        <a class="button button-outline" target="_blank" rel="noopener" href="${D.contacts.messenger}">Open Messenger</a>
        <a class="button button-outline" href="tel:${D.contacts.phone}">Call (main line)</a>
        <a class="button button-outline" download="${state.ref}.ics" href="${calendarUrl}">Add to calendar</a>
      </div>
      <p class="inline-note" id="save-note"></p>
    `;
  }

  // Calendar timestamps are UTC; +08:00 converts the selected Manila time.
  function ics() {
    const hour = Number(state.time.slice(0, 2));
    const minute = Number(state.time.slice(3));
    const localTime = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
    const start = new Date(`${state.date}T${localTime}:00+08:00`);
    const end = new Date(start.getTime() + 30 * 60 * 1000);
    const selectedBranch = branch(state.branchId);
    const stamp = (date) => date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Likha Studio//Dr James Dental Clinic//EN',
      'BEGIN:VEVENT',
      `UID:${state.ref}@likha-studio.concept`,
      `DTSTAMP:${stamp(new Date())}`,
      `DTSTART:${stamp(start)}`,
      `DTEND:${stamp(end)}`,
      `SUMMARY:Dental appointment request — Dr. James (${selectedBranch.name})`,
      `LOCATION:${selectedBranch.address.replaceAll(',', '\\,')}`,
      'DESCRIPTION:Appointment request awaiting confirmation.',
      'END:VEVENT',
      'END:VCALENDAR',
      ''
    ];
    return lines.join('\r\n');
  }
  function storageRead() {
    try {
      return JSON.parse(localStorage.getItem('djdc.requests.v1') || '[]');
    } catch {
      return null;
    }
  }

  function storageWrite(items) {
    try {
      localStorage.setItem('djdc.requests.v1', JSON.stringify(items));
      return true;
    } catch {
      return false;
    }
  }

  function oldestKeptDate() {
    const date = new Date(`${todayManila()}T12:00:00+08:00`);
    date.setTime(date.getTime() - 86400000);
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila' }).format(date);
  }

  function cleanItems(items) {
    const clean = items.filter((item) => item.date >= oldestKeptDate());
    if (clean.length !== items.length && !storageWrite(clean)) {
      sheet.dataset.saveFailed = 'true';
    }
    return clean;
  }

  function saveRequest() {
    let items = storageRead();
    if (items === null) {
      sheet.dataset.saveFailed = 'true';
      return;
    }

    items = cleanItems(items).filter((item) => item.ref !== state.ref);
    items.push({
      ref: state.ref,
      branchId: state.branchId,
      serviceId: state.serviceId,
      date: state.date,
      time: state.time,
      createdAt: new Date().toISOString()
    });
    if (!storageWrite(items)) sheet.dataset.saveFailed = 'true';
  }

  function openAppointments() {
    trigger = document.activeElement;
    sheet.hidden = false;
    backdrop.hidden = false;
    document.body.classList.add('sheet-open');
    step = 6;

    let items = storageRead();
    if (items !== null) items = cleanItems(items);
    const savedMarkup = items === null
      ? '<p>Couldn’t save on this device.</p>'
      : items.map((item) => `
        <div class="saved-item">
          <strong>${esc(item.ref)}</strong><br>
          ${esc(branch(item.branchId)?.name)} · ${esc(niceDate(item.date))} · ${esc(niceTime(item.time))}<br>
          <button class="button button-outline" data-action="reschedule" data-value="${esc(item.ref)}">Reschedule</button>
          <button class="button button-outline" data-action="cancel" data-value="${esc(item.ref)}">Cancel</button>
        </div>
      `).join('');

    sheet.innerHTML = `
      <div class="sheet-head">
        <p class="sheet-ribbon">Concept demo — requests are sent by you via Messenger</p>
        <div class="sheet-top">
          <h2 id="sheet-title">My appointments</h2>
          <button class="close-sheet" data-close-sheet aria-label="Close ×">×</button>
        </div>
      </div>
      <div class="step-content">
        <h3 tabindex="-1">My appointments</h3>
        <p>Saved only on this device</p>
        ${savedMarkup}
        <button class="button button-outline" data-action="clear">Clear all</button>
        <p class="inline-note"></p>
      </div>
    `;
    sheet.querySelector('h3').focus();
  }
  function nearestBranches() {
    if (!navigator.geolocation) {
      renderStep('Find nearest (optional)');
      return;
    }

    navigator.geolocation.getCurrentPosition((position) => {
      const { latitude, longitude } = position.coords;
      D.branches.sort((left, right) => distance(left, latitude, longitude) - distance(right, latitude, longitude));
      filter = '';
      renderStep();
    }, () => renderStep('Find nearest (optional)'));
  }

  function distance(item, latitude, longitude) {
    return (item.lat - latitude) ** 2 + (item.lng - longitude) ** 2;
  }

  function copyMessage() {
    const textArea = sheet.querySelector('.confirm-text');
    if (!navigator.clipboard?.writeText) {
      textArea.select();
      toast('Press and hold to copy');
      return;
    }

    navigator.clipboard.writeText(message())
      .then(() => toast('Your request reaches the clinic once you send this message.'))
      .catch(() => {
        textArea.select();
        toast('Press and hold to copy');
      });
  }

  function rescheduleRequest(reference) {
    const item = storageRead()?.find((saved) => saved.ref === reference);
    if (!item) return;
    state = { ...state, ...item };
    step = 3;
    renderStep();
  }

  function cancelRequest(reference) {
    if (!confirm('This removes it from this device only. It doesn’t notify the clinic.')) return;
    const remaining = (storageRead() || []).filter((item) => item.ref !== reference);
    storageWrite(remaining);
    openAppointments();
  }

  function clearRequests() {
    if (!confirm('This removes it from this device only. It doesn’t notify the clinic.')) return;
    storageWrite([]);
    openAppointments();
  }

  document.addEventListener('click', (event) => {
    const action = event.target.closest('[data-action]');
    if (!action) return;

    if (action.dataset.action === 'copy') copyMessage();
    if (action.dataset.action === 'reschedule') rescheduleRequest(action.dataset.value);
    if (action.dataset.action === 'cancel') cancelRequest(action.dataset.value);
    if (action.dataset.action === 'clear') clearRequests();
  });

  window.addEventListener('popstate', () => {
    if (!sheet.hidden && location.hash.startsWith('#book/')) {
      const previousStep = Number(location.hash.split('/')[1]);
      if (previousStep >= 1 && previousStep <= 5) {
        step = previousStep;
        renderStep();
      }
    } else if (!sheet.hidden && !location.hash.startsWith('#book')) {
      closeSheet();
    }
  });  if(location.hash==='#book'||location.hash.startsWith('#book/'))openBook();
})();
