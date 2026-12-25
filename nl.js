// "The week ahead" email sign-up. Fills any <div data-nl="where"> on the page.
// Saves to Supabase through newsletter_subscribe() (see _build/newsletter.sql): visitors can add an email, nobody can read the list.
(function () {
  var spots = document.querySelectorAll("[data-nl]"); if (!spots.length) return;
  var U = "https://slodbtbaxiibgvtggasj.supabase.co", K = "sb_publishable_Uh1EFWACwfNcZf9eVfhkZA_umjcXy_r", DONE = "bxt-nl-v1";
  // Kit (kit.com) sends the welcome email and the Sunday emails. Paste the number of your Kit form here
  // (Kit > Grow > Landing Pages & Forms > your form > the number in its web address). Leave "" to switch it off.
  var KIT_FORM = "";
  // The thank-you: every cheat sheet in one PDF (made by pack() in _build/cheatsheets.py). Bump v when it's rebuilt.
  var PACK = "/cheatsheets/bxtrades-cheat-sheet-pack.pdf?v=1", N = 18;
  function gift(src) { return '<p class="nl-gift"><a href="' + PACK + '" download="BXTrades-cheat-sheet-pack.pdf" data-goatcounter-click="pack-' + src + '">Download the cheat sheet pack</a><span>' + N + " sheets, one PDF</span></p>"; }
  var css = document.createElement("style");
  css.textContent =
    ".nl{margin:1.6rem 0;padding:1.15rem 1.2rem;border-radius:var(--radius,16px);border:1px solid var(--soft-line,rgba(29,28,26,.14));background:var(--card,#fbf9f4);text-align:left}" +
    ".nl h2{font:600 1.2rem/1.25 var(--serif,serif);margin:0 0 .35rem;color:var(--ink)}" +
    ".nl p{margin:0;color:var(--body-ink,#3b3832);font-size:.95rem;line-height:1.5}" +
    ".nl form{display:flex;flex-wrap:wrap;gap:.5rem;margin:.85rem 0 .55rem}" +
    ".nl input[type=email]{flex:1 1 200px;min-width:0;font:inherit;font-size:16px;padding:.7rem .85rem;border-radius:12px;border:1px solid var(--soft-line-strong,rgba(29,28,26,.28));background:var(--paper,#f3efe6);color:var(--ink)}" +
    ".nl button{font:600 1rem var(--sans,system-ui);padding:.7rem 1.1rem;border-radius:12px;border:1px solid var(--soft-line,rgba(29,28,26,.14));background:var(--hi,#f6d64a);color:var(--on-hi,#1d1c1a);cursor:pointer}" +
    ".nl button[disabled]{opacity:.6}" +
    ".nl .nl-fine{font-size:.8rem;color:var(--muted,#6a645a)}.nl .nl-fine a{color:inherit}" +
    ".nl .nl-msg{font-weight:600;margin-top:.2rem}.nl .nl-msg.ok{color:var(--gain,#1f7a4d)}.nl .nl-msg.bad{color:var(--loss,#b5392b)}" +
    ".nl .nl-gift{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem .9rem;margin:.9rem 0}.nl .nl-gift a{display:inline-flex;align-items:center;min-height:48px;padding:.3rem 1.2rem;border-radius:12px;background:var(--hi,#f6d64a);color:var(--on-hi,#1d1c1a);font:600 1rem var(--sans,system-ui);text-decoration:none}.nl .nl-gift span{font-size:.9rem;color:var(--muted)}" +
    ".nl.nl-pack{border:2px solid var(--ink);border-radius:16px 22px 18px 24px/22px 16px 24px 18px;background:color-mix(in srgb,#3f8f63 15%,var(--card,#fbf9f4));box-shadow:6px 6px 0 color-mix(in srgb,#3f8f63 38%,var(--paper,#f3efe6));padding:1.4rem 1.5rem;margin:2.2rem 6px 2.6rem 0}.nl.nl-pack h2{font-size:1.6rem}.nl.nl-pack input[type=email]{background:var(--card,#fbf9f4)}.nl-pack form{max-width:34rem}" +
    ".nl .nl-hp{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}" +
    ".nl .sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);border:0}";
  document.head.appendChild(css);
  var done = false; try { done = !!localStorage.getItem(DONE); } catch (e) {}
  spots.forEach(function (box, i) {
    var src = (box.getAttribute("data-nl") || "site").slice(0, 40), id = "nl-e" + i;
    var sheets = /^sheet/.test(src);   // on the cheat sheet pages the pack is the headline
    box.className = (box.className + " nl" + (sheets ? " nl-pack" : "")).trim();
    box.setAttribute("aria-labelledby", id + "-h");
    if (done) { box.innerHTML = '<h2 id="' + id + '-h">You\'re on the list ✓</h2><p>The week ahead lands in your inbox on Sundays. Your cheat sheets are here whenever you want them.</p>' + gift(src); return; }
    var go = sheets ? "Join and get the pack" : "Sign me up";
    box.innerHTML =
      (sheets ? '<h2 id="' + id + '-h">Get all ' + N + ' sheets in one PDF</h2><p>Join my free Sunday email and download the whole pack straight away. The email has the week\'s big news days, one lesson and one question. It takes 2 minutes to read.</p>'
        : '<h2 id="' + id + '-h">The week ahead, every Sunday</h2>' +
          "<p>The week's big news days in UK and New York time, one lesson that fits, and one question. Free, a 2-minute read. You also get all " + N + " cheat sheets in one PDF when you join.</p>") +
      '<form novalidate><label class="sr-only" for="' + id + '">Your email</label>' +
      '<input type="email" aria-label="Your email address" id="' + id + '" name="email" autocomplete="email" inputmode="email" placeholder="you@email.com" required>' +
      '<span class="nl-hp" aria-hidden="true"><input type="text" name="website" tabindex="-1" autocomplete="off"></span>' +
      '<button type="submit">' + go + '</button></form>' +
      '<p class="nl-msg" role="status"></p>' +
      '<p class="nl-fine">One email a week, unsubscribe any time. I never share your email. <a href="/privacy#email">Privacy</a></p>';
    var f = box.querySelector("form"), inp = f.querySelector("input[type=email]"), hp = f.querySelector("[name=website]"), btn = f.querySelector("button"), msg = box.querySelector(".nl-msg");
    function say(t, ok) { msg.textContent = t; msg.className = "nl-msg " + (ok ? "ok" : "bad"); }
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var v = (inp.value || "").trim();
      if (hp.value) { say("Thanks!", true); return; }   // a bot filled the hidden box
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) || v.length > 254) { say("That email doesn't look right. Check it and try again.", false); inp.focus(); return; }
      btn.disabled = true; btn.textContent = "Signing you up…";
      fetch(U + "/rest/v1/rpc/newsletter_subscribe", {
        method: "POST",
        headers: { apikey: K, Authorization: "Bearer " + K, "Content-Type": "application/json" },
        body: JSON.stringify({ p_email: v, p_source: src })
      }).then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); }).then(function (ok) {
        if (ok !== true) throw 0;
        try { localStorage.setItem(DONE, "1"); } catch (e) {}
        if (KIT_FORM) {
          // Also add them to Kit, which sends the welcome email straight away. Fire and forget: the sign-up is already saved above.
          try { var fd = new FormData(); fd.append("email_address", v); fd.append("fields[source]", src);
            fetch("https://app.kit.com/forms/" + encodeURIComponent(KIT_FORM) + "/subscriptions", { method: "POST", mode: "no-cors", body: fd }); } catch (e) {}
          f.hidden = true; say("✓ You're in. Check your inbox for a welcome email from me (look in spam if it's not there).", true);
        } else { f.hidden = true; say("✓ You're on the list. See you on Sunday.", true); }
        msg.insertAdjacentHTML("afterend", gift(src)); try { goatcounter.bind_events(); } catch (e) {}
        try { window.goatcounter && goatcounter.count({ path: "nl-signup-" + src, title: "Email sign-up", event: true }); } catch (e) {}
      }).catch(function () {
        btn.disabled = false; btn.textContent = go;
        say("Couldn't sign you up just now. Please try again in a minute.", false);
      });
    });
  });
})();
