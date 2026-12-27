(() => {
  // Optional one-line upgrades once configured:
  // Set FORM_ENDPOINT to a Formspree/Tally/Brevo endpoint for silent POST submit,
  // or CALCOM_URL to your hosted Cal.com scheduling link.
  const CONFIG = {
    email: 'hello@neurocrafts.online',
    formEndpoint: '',
    calcomUrl: ''
  };

  document.querySelectorAll('[data-intake-form]').forEach((form) => {
    const track = form.dataset.intakeForm || 'workflow';
    const chips = form.querySelectorAll('.chip');
    const topicInput = form.querySelector('input[name="topic"]');
    const statusBox = form.querySelector('[data-intake-status]');
    const copyBtn = form.querySelector('[data-copy-brief]');
    const calLink = document.querySelector('[data-calcom-slot]');

    if (calLink && CONFIG.calcomUrl) {
      calLink.href = CONFIG.calcomUrl;
      calLink.hidden = false;
    }

    chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        chips.forEach((c) => c.setAttribute('aria-pressed', 'false'));
        chip.setAttribute('aria-pressed', 'true');
        if (topicInput) topicInput.value = chip.dataset.topic || chip.textContent.trim();
      });
    });

    function buildBrief() {
      const fd = new FormData(form);
      const topic = (fd.get('topic') || 'Workflow Review').toString().trim();
      const workflow = (fd.get('workflow') || '').toString().trim();
      const systems = (fd.get('systems') || '').toString().trim();
      const signoff = (fd.get('signoff') || '').toString().trim();
      const email = (fd.get('email') || '').toString().trim();
      const wantsCall = fd.get('walkthrough') === 'on';

      if (track === 'community') {
        const org = (fd.get('org') || '').toString().trim();
        const subject = `Community Pro Bono Track — ${org || topic}`;
        const lines = [
          'NeuroCrafts — Community / Pro Bono Request',
          '',
          `Organization / Project: ${org || '(not specified)'}`,
          `Focus Area: ${topic}`,
          `Workflow / Challenge: ${workflow || '(not specified)'}`,
          `Contact Email: ${email || '(reply to sender)'}`
        ];
        return { subject, body: lines.join('\n') };
      }

      const subject = `1-Page Workflow Teardown — ${topic}`;
      const lines = [
        'NeuroCrafts — 1-Page Workflow Teardown Brief',
        '',
        `Focus Area: ${topic}`,
        `Workflow: ${workflow || '(not specified)'}`,
        `Systems Touched: ${systems || '(not specified)'}`,
        `Sign-off & Cost of a Mistake: ${signoff || '(not specified)'}`,
        `Delivery Preference: ${wantsCall ? '1-page async teardown + optional 20-min live walkthrough' : '1-page async teardown (no call needed)'}`,
        `Work Email: ${email || '(reply to sender)'}`
      ];
      return { subject, body: lines.join('\n') };
    }

    function showStatus(html) {
      if (!statusBox) return;
      statusBox.innerHTML = html;
      statusBox.hidden = false;
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const brief = buildBrief();

      if (CONFIG.formEndpoint) {
        try {
          const res = await fetch(CONFIG.formEndpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify({ track, subject: brief.subject, brief: brief.body })
          });
          if (res.ok) {
            showStatus('<strong>Brief received.</strong> Expect your 1-page teardown within 3 business days (or an honest note within 1 business day if it is not a fit).');
            form.reset();
            return;
          }
        } catch (_) {
          // Fall through cleanly to pre-filled mailto
        }
      }

      const mailto = `mailto:${CONFIG.email}?subject=${encodeURIComponent(brief.subject)}&body=${encodeURIComponent(brief.body)}`;
      window.location.href = mailto;
      showStatus(
        `<strong>Brief ready to send.</strong> Your mail client opened a pre-filled draft to <code>${CONFIG.email}</code>. Prefer webmail? Click <em>Copy brief</em> to paste it in one step.`
      );
    });

    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        const brief = buildBrief();
        const full = `To: ${CONFIG.email}\nSubject: ${brief.subject}\n\n${brief.body}`;
        try {
          await navigator.clipboard.writeText(full);
          const prev = copyBtn.textContent;
          copyBtn.textContent = 'Copied ✓';
          showStatus(`<strong>Copied to clipboard.</strong> Paste directly into any email to <code>${CONFIG.email}</code>.`);
          setTimeout(() => { copyBtn.textContent = prev; }, 2200);
        } catch (_) {
          showStatus(`Send directly to <code>${CONFIG.email}</code> with subject <strong>${brief.subject}</strong>.`);
        }
      });
    }
  });
})();
