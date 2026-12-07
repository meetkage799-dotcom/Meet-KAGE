
/* =================================
   MEETKAGE - WEBSITE INTERACTIONS
================================= */

// MOBILE NAVIGATION

const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");

if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("open");

    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.textContent = isOpen ? "✕" : "☰";
    menuToggle.setAttribute(
      "aria-label",
      isOpen ? "Close navigation menu" : "Open navigation menu"
    );
  });

  mainNav.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      mainNav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.textContent = "☰";
      menuToggle.setAttribute("aria-label", "Open navigation menu");
    });
  });
}


// CURRENT YEAR

const yearElement = document.getElementById("currentYear");

if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}


/* =================================
   MEETKAGE - SUPABASE CONNECTION
================================= */

const SUPABASE_URL = "https://poxnydkykgdqqtftzfnq.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_B2OTT521CKxVf_KN3nVtBw_9zUqWvMz";

const supabaseLibrary = window.supabase;

const supabaseClient =
  supabaseLibrary &&
  SUPABASE_URL !== "PASTE_YOUR_PROJECT_URL_HERE" &&
  SUPABASE_PUBLISHABLE_KEY !== "PASTE_YOUR_PUBLISHABLE_KEY_HERE"
    ? supabaseLibrary.createClient(
        SUPABASE_URL,
        SUPABASE_PUBLISHABLE_KEY
      )
    : null;


/* =================================
   MEETKAGE - WAITLIST FORM
================================= */

const waitlistForm = document.getElementById("waitlistForm");
const formMessage = document.getElementById("formMessage");

if (waitlistForm && formMessage) {
  waitlistForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const nameField = document.getElementById("visitorName");
    const emailField = document.getElementById("visitorEmail");

    const visitorName = nameField?.value.trim() || "";
    const visitorEmail = emailField?.value.trim().toLowerCase() || "";

    // HONEYPOT SPAM CHECK

    const honeypotField = document.getElementById("companyWebsite");

    if (!honeypotField || honeypotField.value.trim() !== "") {
      formMessage.textContent =
        "Unable to process this submission.";
      return;
    }

    // TEST ACKNOWLEDGEMENT

    const acknowledgement = document.getElementById(
      "testAcknowledgement"
    );

    if (!acknowledgement?.checked) {
      formMessage.textContent =
        "Please confirm that you are using fictional test details.";
      return;
    }

    // BASIC VALIDATION

    if (!visitorName || !visitorEmail) {
      formMessage.textContent =
        "Please enter your name and email address.";
      return;
    }

    // DATABASE CONNECTION

    if (!supabaseClient) {
      formMessage.textContent =
        "Database connection is not configured.";

      console.error("Supabase client is unavailable.");
      return;
    }

    // CLOUDFLARE VERIFICATION

    const tokenField = waitlistForm.querySelector(
      'input[name="cf-turnstile-response"]'
    );

    const turnstileToken = tokenField?.value.trim();

    if (!turnstileToken) {
      formMessage.textContent =
        "Please wait for verification to finish.";
      return;
    }

    const submitButton = waitlistForm.querySelector(
      'button[type="submit"]'
    );

    const originalButtonText = submitButton?.textContent || "";

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Joining...";
    }

    formMessage.textContent = "Connecting to KAGE Robotics...";

    try {
      const { data, error } =
        await supabaseClient.functions.invoke(
          "kage-waitlist",
          {
            body: {
              name: visitorName,
              email: visitorEmail,
              turnstileToken: turnstileToken,
              companyWebsite: honeypotField.value.trim()
            }
          }
        );

      if (error) {
        console.error("Edge Function error:", error);

        let serverMessage = "";

        try {
          const details = await error.context?.clone().json();
          serverMessage = details?.error || "";
        } catch {
          // Use the general error message.
        }

        formMessage.textContent =
          serverMessage ||
          "Unable to submit right now. Please try again.";

        return;
      }

      if (!data?.success) {
        formMessage.textContent =
          data?.error || "Registration was not completed.";
        return;
      }

      formMessage.textContent =
        `Welcome to the KAGE journey, ${visitorName}! ` +
        "Your test registration was saved successfully.";

      waitlistForm.reset();

      if (window.turnstile) {
        window.turnstile.reset();
      }

    } catch (error) {
      console.error("Waitlist submission error:", error);

      formMessage.textContent =
        "A connection problem occurred. Please try again.";

    } finally {
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = originalButtonText;
      }
    }
  });
}


/* =================================
   KAGE - EXPRESSION CONTROLS
================================= */

const robotScreen = document.querySelector(".robot-screen");

const expressionButtons = document.querySelectorAll(
  ".expression-button"
);

if (robotScreen && expressionButtons.length > 0) {
  expressionButtons.forEach(button => {
    button.addEventListener("click", () => {
      const expression = button.dataset.expression;

      const validExpressions = [
        "happy",
        "curious",
        "listening"
      ];

      if (!validExpressions.includes(expression)) {
        return;
      }

      robotScreen.classList.remove(
        "expression-happy",
        "expression-curious",
        "expression-listening"
      );

      robotScreen.classList.add(
        `expression-${expression}`
      );

      expressionButtons.forEach(item => {
        item.classList.remove("active");
        item.setAttribute("aria-pressed", "false");
      });

      button.classList.add("active");
      button.setAttribute("aria-pressed", "true");
    });
  });
} else {
  console.warn("KAGE expression elements were not found.");
}
