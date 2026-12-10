(() => {
  const form = document.querySelector('[data-feedback-form]');
  const endpoint = document.querySelector('[data-feedback-endpoint]')?.href;
  if (!form || !endpoint || !globalThis.crypto?.randomUUID) return;

  const fields = form.querySelector('.feedback-fields');
  const message = form.elements.message;
  const submit = form.querySelector('button[type="submit"]');
  const status = form.querySelector('[data-feedback-status]');
  const referencePattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  let pending = false;
  let retry;

  function announce(text, state) {
    status.textContent = text;
    status.dataset.state = state;
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (pending) return;

    if (!message.value.trim() || message.value.length > message.maxLength) {
      announce('Enter feedback of up to 2,000 characters.', 'error');
      message.focus();
      return;
    }

    const body = new URLSearchParams(new FormData(form));
    body.set('message', message.value.trim());
    const content = body.toString();
    if (retry?.content !== content) retry = { content, id: crypto.randomUUID() };
    body.set('submission_id', retry.id);

    pending = true;
    fields.disabled = true;
    submit.disabled = true;
    announce('Sending feedback…', 'pending');

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        body,
        headers: { Accept: 'application/json' },
        credentials: 'omit',
        redirect: 'error',
        signal: AbortSignal.timeout(12000)
      });
      if (!response.ok) {
        if (response.status === 429) {
          announce('Too many submissions. Wait a moment and try again.', 'error');
        } else if (response.status === 400 || response.status === 413) {
          announce('Check the category, product and message before trying again.', 'error');
        } else if (response.status === 409) {
          announce('This submission reference is already in use. Change your feedback and try again.', 'error');
        } else {
          announce('Feedback could not be confirmed. Your message is still here. Try again.', 'error');
        }
        return;
      }
      const receipt = await response.json();
      if (receipt?.received !== true || typeof receipt.reference !== 'string' ||
          !referencePattern.test(receipt.reference)) throw new Error('invalid_receipt');

      form.reset();
      retry = undefined;
      announce('Feedback received. Your reference is ' + receipt.reference + '.', 'success');
    } catch {
      announce('Feedback could not be confirmed. Your message is still here. Try again.', 'error');
    } finally {
      pending = false;
      fields.disabled = false;
      submit.disabled = false;
      status.focus();
    }
  });

  submit.disabled = false;
})();
