<!doctype html>
<html lang="pl">
    <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Rejestracja użytkownika</title>
<style>
    :root {
    --bg: #0b1220;
    --card: #101a2e;
    --text: #e9eefb;
    --muted: #a9b4d0;
    --ok: #2ecc71;
    --err: #ff5c5c;
    --focus: #7aa2ff;
    --border: rgba(255,255,255,.12);
}

    * { box-sizing: border-box; }
    body {
    margin: 0;
    font-family: system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif;
    background: radial-gradient(1200px 600px at 20% 0%, #172a52 0%, var(--bg) 60%);
    color: var(--text);
    min-height: 100vh;
    display: grid;
    place-items: center;
    padding: 24px;
}

    .card {
    width: min(520px, 100%);
    background: linear-gradient(180deg, rgba(255,255,255,.05), rgba(255,255,255,.03));
    border: 1px solid var(--border);
    border-radius: 18px;
    padding: 22px 18px;
    box-shadow: 0 16px 50px rgba(0,0,0,.35);
    backdrop-filter: blur(6px);
}

    h1 {
    margin: 0 0 6px;
    font-size: 1.35rem;
    letter-spacing: .2px;
}
    p.desc {
    margin: 0 0 18px;
    color: var(--muted);
    font-size: .95rem;
    line-height: 1.4;
}

    .field { margin-bottom: 14px; }
    label {
    display: block;
    font-size: .92rem;
    margin-bottom: 6px;
    color: var(--text);
}

    input[type="email"], input[type="password"] {
    width: 100%;
    padding: 12px 12px;
    border-radius: 12px;
    border: 1px solid var(--border);
    background: rgba(0,0,0,.18);
    color: var(--text);
    outline: none;
    transition: border-color .15s, box-shadow .15s;
}
    input[type="email"]:focus, input[type="password"]:focus {
    border-color: rgba(122,162,255,.7);
    box-shadow: 0 0 0 3px rgba(122,162,255,.18);
}

    .hint {
    font-size: .82rem;
    margin-top: 6px;
    color: var(--muted);
}

    .error {
    margin-top: 6px;
    font-size: .85rem;
    color: var(--err);
    display: none;
}
    .error[aria-hidden="false"] { display: block; }

    .row {
    display: flex;
    gap: 10px;
    align-items: flex-start;
    margin: 10px 0 6px;
}

    .row input[type="checkbox"] { margin-top: 2px; transform: scale(1.05); }
    .row label { margin: 0; color: var(--text); font-size: .92rem; }

    button {
    width: 100%;
    padding: 12px 14px;
    border-radius: 12px;
    border: 1px solid var(--border);
    background: rgba(122,162,255,.18);
    color: var(--text);
    font-weight: 700;
    cursor: pointer;
    transition: transform .04s, background .15s, border-color .15s;
}
    button:hover {
    background: rgba(122,162,255,.26);
    border-color: rgba(122,162,255,.45);
}
    button:active { transform: translateY(1px); }

    .status {
    margin-top: 12px;
    padding: 10px 12px;
    border-radius: 12px;
    border: 1px solid var(--border);
    background: rgba(0,0,0,.16);
    font-size: .92rem;
    line-height: 1.35;
    display: none;
}
    .status.ok {
    display: block;
    border-color: rgba(46, 204, 113, .5);
    background: rgba(46, 204, 113, .12);
}
    .status.err {
    display: block;
    border-color: rgba(255, 92, 92, .55);
    background: rgba(255, 92, 92, .12);
}
</style>
</head>

<body>
<main class="card" aria-labelledby="title">
    <h1 id="title">Rejestracja użytkownika</h1>
    <p class="desc">
        Wprowadź dane. Po kliknięciu „Wyślij” formularz sprawdzi e-mail, hasło, zgodność haseł i akceptację regulaminu.
    </p>

    <form id="registerForm" novalidate>
        <div class="field">
            <label for="email">E-mail</label>
            <input id="email" name="email" type="email" autocomplete="email" inputmode="email" required />
            <div class="error" id="emailError" aria-hidden="true"></div>
        </div>

        <div class="field">
            <label for="password">Hasło</label>
            <input id="password" name="password" type="password" autocomplete="new-password" required />
            <div class="hint">
                Wymagania: min. 10 znaków, co najmniej 1 mała litera, 1 duża litera, 1 cyfra, 1 znak specjalny, bez spacji.
            </div>
            <div class="error" id="passwordError" aria-hidden="true"></div>
        </div>

        <div class="field">
            <label for="password2">Powtórz hasło</label>
            <input id="password2" name="password2" type="password" autocomplete="new-password" required />
            <div class="error" id="password2Error" aria-hidden="true"></div>
        </div>

        <div class="row">
            <input id="terms" name="terms" type="checkbox" />
            <label for="terms">Akceptuję regulamin</label>
        </div>
        <div class="error" id="termsError" aria-hidden="true"></div>

        <button type="submit">Wyślij</button>

        <div id="status" class="status" role="status" aria-live="polite"></div>
    </form>
</main>

<script>
    // --- Reguły walidacji ---
    // Email: prosta, praktyczna walidacja (bez przesadnych RFC-kombinacji).
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    // Hasło: min 10, min 1 mała, 1 duża, 1 cyfra, 1 specjalny, bez spacji
    const passwordRules = {
    minLen: 10,
    hasLower: /[a-z]/,
    hasUpper: /[A-Z]/,
    hasDigit: /\d/,
    hasSpecial: /[^A-Za-z0-9]/,
    hasSpace: /\s/
};

    // --- Helpers UI ---
    function setError(el, msg) {
    el.textContent = msg;
    el.setAttribute("aria-hidden", "false");
}
    function clearError(el) {
    el.textContent = "";
    el.setAttribute("aria-hidden", "true");
}
    function setStatus(type, msg) {
    const status = document.getElementById("status");
    status.className = "status " + type; // ok / err
    status.textContent = msg;
}
    function clearStatus() {
    const status = document.getElementById("status");
    status.className = "status";
    status.textContent = "";
}

    // --- Walidacja pól ---
    function validateEmail(email) {
    if (!email) return "Pole e-mail jest wymagane.";
    if (!emailRegex.test(email)) return "Niepoprawny format e-maila (np. nazwa@domena.pl).";
    return null;
}

    function validatePassword(pw) {
    if (!pw) return "Pole hasło jest wymagane.";
    if (passwordRules.hasSpace.test(pw)) return "Hasło nie może zawierać spacji.";
    if (pw.length < passwordRules.minLen) return `Hasło musi mieć co najmniej ${passwordRules.minLen} znaków.`;
    if (!passwordRules.hasLower.test(pw)) return "Hasło musi zawierać przynajmniej 1 małą literę.";
    if (!passwordRules.hasUpper.test(pw)) return "Hasło musi zawierać przynajmniej 1 dużą literę.";
    if (!passwordRules.hasDigit.test(pw)) return "Hasło musi zawierać przynajmniej 1 cyfrę.";
    if (!passwordRules.hasSpecial.test(pw)) return "Hasło musi zawierać przynajmniej 1 znak specjalny.";
    return null;
}

    function validatePasswordMatch(pw1, pw2) {
    if (!pw2) return "Powtórzenie hasła jest wymagane.";
    if (pw1 !== pw2) return "Hasła nie są identyczne.";
    return null;
}

    function validateTerms(checked) {
    if (!checked) return "Musisz zaakceptować regulamin.";
    return null;
}

    // --- Obsługa formularza ---
    const form = document.getElementById("registerForm");
    const emailInput = document.getElementById("email");
    const pwInput = document.getElementById("password");
    const pw2Input = document.getElementById("password2");
    const termsInput = document.getElementById("terms");

    const emailError = document.getElementById("emailError");
    const passwordError = document.getElementById("passwordError");
    const password2Error = document.getElementById("password2Error");
    const termsError = document.getElementById("termsError");

    function runValidation(showStatusMessage = true) {
    clearStatus();

    const email = emailInput.value.trim();
    const pw = pwInput.value;
    const pw2 = pw2Input.value;
    const terms = termsInput.checked;

    const e1 = validateEmail(email);
    const e2 = validatePassword(pw);
    const e3 = validatePasswordMatch(pw, pw2);
    const e4 = validateTerms(terms);

    // Czyścimy poprzednie błędy
    clearError(emailError);
    clearError(passwordError);
    clearError(password2Error);
    clearError(termsError);

    let ok = true;

    if (e1) { setError(emailError, e1); ok = false; }
    if (e2) { setError(passwordError, e2); ok = false; }
    // Zgodność haseł sprawdzaj tylko, jeśli hasło bazowe ma sens (opcjonalne, ale czytelne)
    if (!e2 && e3) { setError(password2Error, e3); ok = false; }
    if (e4) { setError(termsError, e4); ok = false; }

    if (showStatusMessage) {
    if (ok) setStatus("ok", "✅ Dane wyglądają poprawnie. Formularz można wysłać.");
    else setStatus("err", "❌ Popraw błędy w formularzu i spróbuj ponownie.");
}

    return ok;
}

    form.addEventListener("submit", (event) => {
    event.preventDefault(); // blokujemy prawdziwe wysłanie dla demonstracji
    const ok = runValidation(true);

    if (ok) {
    // Tu normalnie wysłałabyś dane na serwer (fetch / XHR / submit)
    // np. fetch('/register', { method: 'POST', body: ... })
    console.log("FORM OK:", {
    email: emailInput.value.trim(),
    password: pwInput.value,
    terms: termsInput.checked
});
}
});

    // Opcjonalnie: walidacja w trakcie pisania (bez spamowania statusu)
    [emailInput, pwInput, pw2Input, termsInput].forEach((el) => {
    el.addEventListener("input", () => runValidation(false));
    el.addEventListener("change", () => runValidation(false));
});
</script>
</body>
</html>