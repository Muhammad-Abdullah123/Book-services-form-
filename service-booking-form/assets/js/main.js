/**
 * Connects DOM events, CSV service loading, live validation, and safe text rendering.
 */
(function () {
  const form = document.getElementById('booking-form');
  const serviceSelect = document.getElementById('serviceId');
  const slotSelect = document.getElementById('slotLabel');
  const durationOut = document.getElementById('serviceDuration');
  const priceOut = document.getElementById('servicePrice');
  const confirmation = document.getElementById('confirmation');
  const servicesTbody = document.getElementById('services-tbody');
  let services = [];

  function setError(id, msg) {
    const field = document.getElementById(id);
    const err = document.getElementById(id + '-error');
    if (err) err.textContent = msg || '';
    if (field) field.setAttribute('aria-invalid', msg ? 'true' : 'false');
  }

  function updateSummary() {
    const svc = services.find(function (s) { return s.service_id === serviceSelect.value; });
    document.getElementById('sum-service').textContent = svc ? svc.name : 'Not selected';
    document.getElementById('sum-duration').textContent = svc ? svc.duration_min + ' min' : '—';
    document.getElementById('sum-price').textContent = svc ? SwynexBooking.formatPrice(svc.price) : '—';
    document.getElementById('sum-slot').textContent = slotSelect.value || 'Not selected';
    durationOut.textContent = svc ? svc.duration_min + ' min' : '—';
    priceOut.textContent = svc ? SwynexBooking.formatPrice(svc.price) : '—';
  }

  function populateSlots() {
    slotSelect.innerHTML = '';
    const svc = services.find(function (s) { return s.service_id === serviceSelect.value; });
    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = svc ? 'Choose a booking slot...' : 'Select a service first...';
    slotSelect.appendChild(placeholder);
    if (svc) {
      const opt = document.createElement('option');
      opt.value = svc.available_slot;
      opt.textContent = svc.available_slot;
      slotSelect.appendChild(opt);
    }
    updateSummary();
  }

  function readValues() {
    return {
      fullName: document.getElementById('fullName').value,
      email: document.getElementById('email').value,
      phone: document.getElementById('phone').value,
      serviceId: serviceSelect.value,
      slotLabel: slotSelect.value,
    };
  }

  function renderServices(list) {
    services = list;
    servicesTbody.innerHTML = '';
    list.forEach(function (svc) {
      const opt = document.createElement('option');
      opt.value = svc.service_id;
      opt.textContent = svc.name + ' (' + SwynexBooking.formatPrice(svc.price) + ')';
      serviceSelect.appendChild(opt);

      const tr = document.createElement('tr');
      [svc.service_id, svc.name, svc.duration_min + ' min', SwynexBooking.formatPrice(svc.price), svc.available_slot].forEach(function (val) {
        const td = document.createElement('td');
        td.textContent = val;
        tr.appendChild(td);
      });
      servicesTbody.appendChild(tr);
    });
  }

  fetch('data/working/services-working.csv')
    .then(function (r) { return r.text(); })
    .then(function (csv) { renderServices(SwynexBooking.parseCsv(csv)); })
    .catch(function () {
      setError('serviceId', 'Could not load services CSV. Serve this folder over HTTP.');
    });

  serviceSelect.addEventListener('change', function () {
    populateSlots();
    setError('serviceId', '');
    setError('slotLabel', '');
  });

  ['fullName', 'email', 'phone', 'slotLabel'].forEach(function (id) {
    document.getElementById(id).addEventListener('input', function () {
      const res = SwynexValidation.validateForm(readValues(), services);
      setError(id, res.errors[id] || '');
      updateSummary();
    });
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    const res = SwynexValidation.validateForm(readValues(), services);
    ['fullName', 'email', 'phone', 'serviceId', 'slotLabel'].forEach(function (id) {
      setError(id, res.errors[id] || '');
    });
    if (!res.isValid) {
      const firstKey = Object.keys(res.errors)[0];
      if (firstKey) document.getElementById(firstKey).focus();
      return;
    }
    const svc = services.find(function (s) { return s.service_id === res.sanitized.serviceId; });
    const ref = SwynexBooking.makeReference();
    document.getElementById('conf-ref').textContent = ref;
    const dl = document.getElementById('conf-details');
    dl.innerHTML = '';
    [
      ['Customer', res.sanitized.fullName],
      ['Email', res.sanitized.email],
      ['Phone', res.sanitized.phone],
      ['Service', svc.name + ' (' + svc.service_id + ')'],
      ['Slot', res.sanitized.slotLabel],
      ['Price', SwynexBooking.formatPrice(svc.price)],
    ].forEach(function (pair) {
      const wrap = document.createElement('div');
      const dt = document.createElement('dt');
      const dd = document.createElement('dd');
      dt.textContent = pair[0];
      dd.textContent = pair[1];
      wrap.appendChild(dt);
      wrap.appendChild(dd);
      dl.appendChild(wrap);
    });
    confirmation.hidden = false;
    confirmation.scrollIntoView({ behavior: 'smooth' });
  });

  document.getElementById('reset-btn').addEventListener('click', function () {
    form.reset();
    populateSlots();
    ['fullName', 'email', 'phone', 'serviceId', 'slotLabel'].forEach(function (id) { setError(id, ''); });
    confirmation.hidden = true;
  });

  document.getElementById('new-booking-btn').addEventListener('click', function () {
    confirmation.hidden = true;
    form.reset();
    populateSlots();
    document.getElementById('fullName').focus();
  });
})();
