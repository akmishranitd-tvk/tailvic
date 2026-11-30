/* Customer account and booking flow. Security is enforced by Supabase Auth and RLS. */
(() => {
  'use strict';
  const config = window.TAILVIC_SUPABASE;
  const sdk = window.supabase;
  const account = document.querySelector('[data-account-page]');
  const dashboard = document.querySelector('[data-customer-dashboard]');
  const booking = document.querySelector('[data-booking-form]');
  if (!config || !sdk || (!account && !dashboard && !booking)) return;

  const client = sdk.createClient(config.url, config.publishableKey);
  const packages = {
    dog: [
      ['bath-brush', 'Bath & Brush'],
      ['hygiene-groom', 'Hygiene Groom'],
      ['full-groom', 'Full Style Groom'],
      ['signature-coat-spa', 'Signature Coat Spa']
    ],
    cat: [
      ['cat-coat-refresh', 'Coat Refresh'],
      ['cat-hygiene-groom', 'Hygiene Groom'],
      ['cat-full-coat-groom', 'Full Coat Groom']
    ]
  };
  const byId = id => document.getElementById(id);
  const message = (node, text, error) => {
    if (!node) return;
    node.textContent = text || '';
    node.hidden = !text;
    node.classList.toggle('error-box', Boolean(error));
    node.classList.toggle('notice', Boolean(text) && !error);
  };
  const clean = value => String(value || '').trim();
  const option = (select, value, label) => {
    const item = document.createElement('option');
    item.value = value;
    item.textContent = label;
    select.append(item);
  };
  const fmt = paise => '₹' + (Number(paise) / 100).toLocaleString('en-IN', { maximumFractionDigits: 0 });
  const nextPath = () => {
    const query = new URLSearchParams(location.search).get('next');
    let stored = '';
    try { stored = sessionStorage.getItem('tailvic-account-next') || ''; } catch {}
    const candidate = query || stored || '/account/dashboard/';
    return candidate.startsWith('/') && !candidate.startsWith('//') ? candidate : '/account/dashboard/';
  };
  const show = (node, value) => { if (node) node.hidden = !value; };
  const dbError = error => {
    if (error && (error.code === '23505' || /duplicate key/i.test(error.message || ''))) return 'This entry already exists. Refresh and try again.';
    return (error && error.message) || 'We could not save that just now. Please try again.';
  };
  const signedIn = async () => {
    const { data, error } = await client.auth.getSession();
    if (error) throw error;
    return data.session;
  };

  if (account) {
    const form = account.querySelector('[data-auth-form]');
    const note = account.querySelector('[data-auth-message]');
    const session = signedIn().catch(() => null);
    session.then(value => {
      if (value) {
        const next = nextPath();
        try { sessionStorage.removeItem('tailvic-account-next'); } catch {}
        location.replace('/account/dashboard/?next=' + encodeURIComponent(next));
      }
    });
    if (form) form.addEventListener('submit', async event => {
      event.preventDefault();
      const button = form.querySelector('button[type=submit]');
      button.disabled = true;
      message(note, 'Sending your secure sign-in link…');
      const name = clean(byId('auth-name').value);
      const phone = clean(byId('auth-phone').value);
      const email = clean(byId('auth-email').value).toLowerCase();
      try { sessionStorage.setItem('tailvic-account-next', nextPath()); } catch {}
      try {
        const { error } = await client.auth.signInWithOtp({
          email,
          options: {
            emailRedirectTo: location.origin + '/account/',
            shouldCreateUser: true,
            data: { full_name: name, phone }
          }
        });
        if (error) throw error;
        message(note, 'Check your inbox for a secure sign-in link. If this is your first visit, your account will be created when you open it.');
      } catch (error) {
        message(note, dbError(error), true);
      } finally {
        button.disabled = false;
      }
    });
  }

  if (dashboard) {
    const note = dashboard.querySelector('[data-dashboard-message]');
    const profileForm = dashboard.querySelector('[data-profile-form]');
    const petForm = dashboard.querySelector('[data-pet-form]');
    const addressForm = dashboard.querySelector('[data-address-form]');
    const petsNode = dashboard.querySelector('[data-pet-list]');
    const addressesNode = dashboard.querySelector('[data-address-list]');
    const bookingsNode = dashboard.querySelector('[data-booking-list]');
    const authRequired = dashboard.querySelector('[data-dashboard-auth-required]');
    const protectedContent = dashboard.querySelector('[data-dashboard-protected]');
    const signout = dashboard.querySelector('[data-signout]');
    let user = null;
    let addresses = [];

    const renderPets = async pets => {
      petsNode.replaceChildren();
      if (!pets.length) { petsNode.textContent = 'No companions saved yet. Add your pet below.'; return; }
      for (const pet of pets) {
        const card = document.createElement('article');
        card.className = 'booking-card';
        const title = document.createElement('h3');
        title.textContent = pet.name;
        const details = document.createElement('p');
        details.textContent = [pet.species === 'dog' ? 'Dog' : 'Cat', pet.breed, pet.coat_type && pet.coat_type.replace('_', ' ')].filter(Boolean).join(' · ');
        card.append(title, details);
        if (pet.photo_path) {
          const { data } = await client.storage.from('pet-photos').createSignedUrl(pet.photo_path, 300);
          if (data && data.signedUrl) {
            const image = document.createElement('img');
            image.src = data.signedUrl;
            image.alt = 'Photo of ' + pet.name;
            image.loading = 'lazy';
            image.width = 120;
            image.height = 120;
            card.prepend(image);
          }
        }
        petsNode.append(card);
      }
    };
    const renderAddresses = rows => {
      addressesNode.replaceChildren();
      if (!rows.length) { addressesNode.textContent = 'No saved addresses yet.'; return; }
      rows.forEach(row => {
        const card = document.createElement('article');
        card.className = 'booking-card';
        const title = document.createElement('h3');
        title.textContent = row.label + (row.is_default ? ' · Default' : '');
        const details = document.createElement('p');
        details.textContent = [row.address_line1, row.address_line2, 'Sector ' + row.sector, row.postal_code].filter(Boolean).join(', ');
        card.append(title, details);
        addressesNode.append(card);
      });
    };
    const renderBookings = rows => {
      bookingsNode.replaceChildren();
      if (!rows.length) { bookingsNode.textContent = 'No appointment requests yet.'; return; }
      rows.forEach(row => {
        const card = document.createElement('article');
        card.className = 'booking-card';
        const status = document.createElement('span');
        status.className = 'status';
        status.textContent = row.status === 'pending' ? 'Request sent · awaiting Tailvic' : row.status;
        const title = document.createElement('h3');
        const serviceName = row.service_slug === 'express-care' ? 'Express Care' : (((packages[row.species] || []).find(item => item[0] === row.service_slug) || [null, 'Grooming request'])[1]);
        title.textContent = row.pet_name_snapshot + ' · ' + serviceName;
        const time = document.createElement('p');
        time.textContent = row.preferred_at ? new Date(row.preferred_at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : 'Time to be arranged';
        const ref = document.createElement('p');
        ref.textContent = 'Request ' + row.reference_code;
        card.append(status, title, time, ref);
        if (row.starting_price_paise) {
          const price = document.createElement('p');
          price.textContent = 'Starting tariff: ' + fmt(row.starting_price_paise) + '. Tailvic will confirm your complete quote.';
          card.append(price);
        } else {
          const price = document.createElement('p');
          price.textContent = 'Complete quote to be confirmed by Tailvic.';
          card.append(price);
        }
        bookingsNode.append(card);
      });
    };
    const loadDashboard = async () => {
      const session = await signedIn();
      if (!session) {
        show(authRequired, true);
        show(protectedContent, false);
        return;
      }
      user = session.user;
      show(authRequired, false);
      show(protectedContent, true);
      const [profileResult, petResult, addressResult, bookingResult] = await Promise.all([
        client.from('profiles').select('full_name,phone').eq('id', user.id).maybeSingle(),
        client.from('pets').select('id,name,species,breed,gender,date_of_birth,approximate_age,weight_kg,coat_type,photo_path,grooming_instructions,behavioural_notes,sensitivities').eq('owner_id', user.id).eq('is_active', true).order('created_at'),
        client.from('addresses').select('id,label,address_line1,address_line2,sector,postal_code,is_default').eq('owner_id', user.id).order('is_default', { ascending: false }),
        client.from('bookings').select('id,reference_code,service_slug,species,pet_name_snapshot,preferred_at,status,starting_price_paise,created_at').eq('owner_id', user.id).order('created_at', { ascending: false })
      ]);
      const failed = [profileResult, petResult, addressResult, bookingResult].find(result => result.error);
      if (failed) throw failed.error;
      const profile = profileResult.data || {};
      byId('profile-name').value = profile.full_name || session.user.user_metadata?.full_name || '';
      byId('profile-phone').value = profile.phone || session.user.user_metadata?.phone || '';
      addresses = addressResult.data || [];
      await renderPets(petResult.data || []);
      renderAddresses(addresses);
      renderBookings(bookingResult.data || []);
      if (new URLSearchParams(location.search).get('next') === '/book/') {
        location.replace('/book/');
      }
    };
    loadDashboard().catch(error => message(note, dbError(error), true));
    if (profileForm) profileForm.addEventListener('submit', async event => {
      event.preventDefault();
      if (!user) return;
      const { error } = await client.from('profiles').update({
        full_name: clean(byId('profile-name').value),
        phone: clean(byId('profile-phone').value)
      }).eq('id', user.id);
      message(note, error ? dbError(error) : 'Your details have been saved.', Boolean(error));
    });
    if (petForm) petForm.addEventListener('submit', async event => {
      event.preventDefault();
      if (!user) return;
      const submit = petForm.querySelector('button[type=submit]');
      submit.disabled = true;
      const { data: pet, error } = await client.from('pets').insert({
        owner_id: user.id,
        name: clean(byId('pet-name').value),
        species: byId('pet-species').value,
        breed: clean(byId('pet-breed').value),
        gender: byId('pet-gender').value || null,
        date_of_birth: byId('pet-date').value || null,
        approximate_age: clean(byId('pet-age').value) || null,
        weight_kg: byId('pet-weight').value ? Number(byId('pet-weight').value) : null,
        coat_type: byId('pet-coat').value || null,
        grooming_instructions: clean(byId('pet-instructions').value),
        behavioural_notes: clean(byId('pet-behaviour').value),
        sensitivities: clean(byId('pet-sensitivities').value)
      }).select('id').single();
      if (error) {
        message(note, dbError(error), true);
        submit.disabled = false;
        return;
      }
      const file = byId('pet-photo').files[0];
      if (file) {
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
          message(note, 'Choose a JPG, PNG or WebP image up to 5 MB. Your pet details were saved; you can add a photo next time.', true);
        } else {
          const path = user.id + '/' + pet.id + '/' + crypto.randomUUID();
          const upload = await client.storage.from('pet-photos').upload(path, file, { contentType: file.type, upsert: false });
          if (!upload.error) await client.from('pets').update({ photo_path: path }).eq('id', pet.id);
          else message(note, dbError(upload.error), true);
        }
      }
      petForm.reset();
      await loadDashboard();
      submit.disabled = false;
      if (!note.textContent) message(note, 'Your companion has been added.');
    });
    if (addressForm) addressForm.addEventListener('submit', async event => {
      event.preventDefault();
      if (!user) return;
      const { error } = await client.from('addresses').insert({
        owner_id: user.id,
        label: clean(byId('address-label').value) || 'Home',
        address_line1: clean(byId('address-line1').value),
        address_line2: clean(byId('address-line2').value),
        sector: byId('address-sector').value,
        postal_code: clean(byId('address-pin').value),
        is_default: addresses.length === 0
      });
      if (error) message(note, dbError(error), true);
      else {
        addressForm.reset();
        await loadDashboard();
        message(note, 'Your address has been saved.');
      }
    });
    if (signout) signout.addEventListener('click', async () => {
      signout.disabled = true;
      await client.auth.signOut();
      location.assign('/account/');
    });
  }

  if (booking) {
    const form = booking.querySelector('form');
    const note = booking.querySelector('[data-book-message]');
    const authNotice = booking.querySelector('[data-book-auth-required]');
    const fields = booking.querySelector('[data-book-fields]');
    const petSelect = byId('booking-pet');
    const addressSelect = byId('booking-address');
    const serviceSelect = byId('booking-service');
    const speciesSelect = byId('booking-species');
    const sizeSelect = byId('booking-size');
    const coatSelect = byId('booking-coat');
    const dateInput = byId('booking-time');
    const estimate = byId('booking-estimate');
    let tariffs = [];
    let pets = [];
    let addresses = [];
    let user = null;
    const load = async () => {
      const session = await signedIn();
      if (!session) {
        show(authNotice, true);
        show(fields, false);
        return;
      }
      user = session.user;
      show(authNotice, false);
      show(fields, true);
      const results = await Promise.all([
        client.from('pets').select('id,name,species,coat_type').eq('owner_id', user.id).eq('is_active', true).order('created_at'),
        client.from('addresses').select('id,label,address_line1,address_line2,sector,postal_code,is_default').eq('owner_id', user.id).order('is_default', { ascending: false }),
        client.from('package_tariffs').select('package_slug,species,size_key,coat_key,amount_paise')
      ]);
      const failed = results.find(result => result.error);
      if (failed) throw failed.error;
      pets = results[0].data || [];
      addresses = results[1].data || [];
      tariffs = results[2].data || [];
      petSelect.replaceChildren();
      pets.forEach(pet => option(petSelect, pet.id, pet.name + ' · ' + pet.species));
      addressSelect.replaceChildren();
      addresses.forEach(address => option(addressSelect, address.id, address.label + ' · Sector ' + address.sector + (address.is_default ? ' · Default' : '')));
      if (!pets.length || !addresses.length) {
        const help = booking.querySelector('[data-book-prerequisite]');
        help.textContent = !pets.length ? 'Add a pet in your care corner first.' : 'Save a visit address in your care corner first.';
        show(help, true);
        show(form, false);
        return;
      }
      const minimumLocalTime = new Date(Date.now() + 60000 - new Date().getTimezoneOffset() * 60000);
      dateInput.min = minimumLocalTime.toISOString().slice(0, 16);
      refreshPet();
    };
    const refreshPet = () => {
      const pet = pets.find(row => row.id === petSelect.value) || pets[0];
      if (!pet) return;
      speciesSelect.value = pet.species;
      const previous = serviceSelect.value;
      serviceSelect.replaceChildren();
      (packages[pet.species] || []).forEach(([slug, title]) => option(serviceSelect, slug, title));
      option(serviceSelect, 'express-care', 'Express Care · quote on request');
      if ([...serviceSelect.options].some(item => item.value === previous)) serviceSelect.value = previous;
      sizeSelect.hidden = pet.species !== 'dog';
      coatSelect.hidden = pet.species !== 'cat';
      if (pet.species === 'cat' && ['short', 'long'].includes(pet.coat_type)) coatSelect.value = pet.coat_type;
      refreshPrice();
    };
    const refreshPrice = () => {
      const pet = pets.find(row => row.id === petSelect.value) || pets[0];
      if (!pet) return;
      const slug = serviceSelect.value;
      if (slug === 'express-care') {
        estimate.textContent = 'Quote on request';
        return;
      }
      const size = pet.species === 'dog' ? sizeSelect.value : '';
      const coat = pet.species === 'cat' ? coatSelect.value : '';
      const row = tariffs.find(item => item.package_slug === slug && item.species === pet.species && item.size_key === size && item.coat_key === coat);
      estimate.textContent = row ? fmt(row.amount_paise) + ' starting tariff' : 'Price unavailable — ask Tailvic';
    };
    load().catch(error => message(note, dbError(error), true));
    petSelect.addEventListener('change', refreshPet);
    serviceSelect.addEventListener('change', refreshPrice);
    sizeSelect.addEventListener('change', refreshPrice);
    coatSelect.addEventListener('change', refreshPrice);
    if (form) form.addEventListener('submit', async event => {
      event.preventDefault();
      const submit = form.querySelector('button[type=submit]');
      submit.disabled = true;
      const pet = pets.find(row => row.id === petSelect.value);
      const address = addresses.find(row => row.id === addressSelect.value);
      if (!pet || !address) {
        message(note, 'Choose a saved pet and address first.', true);
        submit.disabled = false;
        return;
      }
      const service = serviceSelect.value;
      const insert = {
        owner_id: user.id,
        pet_id: pet.id,
        idempotency_key: crypto.randomUUID(),
        service_slug: service,
        species: pet.species,
        size_key: pet.species === 'dog' ? sizeSelect.value : null,
        coat_key: pet.species === 'cat' ? coatSelect.value : (pet.coat_type || 'short'),
        preferred_at: new Date(dateInput.value).toISOString(),
        address_line1_snapshot: address.address_line1,
        address_line2_snapshot: address.address_line2 || '',
        sector_snapshot: address.sector,
        postal_code_snapshot: address.postal_code,
        care_notes: clean(byId('booking-notes').value)
      };
      const { data, error } = await client.from('bookings').insert(insert).select('id,reference_code,status,starting_price_paise').single();
      if (error) {
        message(note, dbError(error), true);
        submit.disabled = false;
        return;
      }
      form.hidden = true;
      const starting = data.starting_price_paise ? ' Starting tariff: ' + fmt(data.starting_price_paise) + '.' : ' The team will provide a quote.';
      message(note, 'Your request ' + data.reference_code + ' was sent and is pending Tailvic confirmation.' + starting + ' No appointment is confirmed and no payment was taken.');
    });
  }
})();