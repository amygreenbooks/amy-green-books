"use client";

import { useRef, useState } from "react";

import cn from "classnames";
import Script from "next/script";
import posthog from "posthog-js";

import styles from "./contact.module.css";
import ContactSuccess from "./contactSuccess";
import SendAnimation, {
  LetterSnapshot,
  prefersReducedMotion,
  snapshotLetter,
} from "./sendAnimation";

const recaptchaSiteKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY;

// TEMPORARY, DO NOT MERGE: pretends to send so the animation can be tested.
// Nothing reaches Formspree or PostHog while this is true.
const FAKE_SUBMIT: boolean = true;

declare global {
  interface Window {
    grecaptcha?: {
      ready: (callback: () => void) => void;
      execute: (
        siteKey: string,
        options: { action: string },
      ) => Promise<string>;
    };
  }
}

const getRecaptchaToken = (siteKey: string) =>
  new Promise<string>((resolve, reject) => {
    const { grecaptcha } = window;
    if (!grecaptcha) {
      reject(new Error("reCAPTCHA has not loaded"));
      return;
    }
    grecaptcha.ready(() => {
      grecaptcha.execute(siteKey, { action: "contact" }).then(resolve, reject);
    });
  });

const subject = (formState: { name: string }) =>
  `New submission from ${formState.name}`;

export default function ContactForm({
  content,
}: {
  content?: React.ReactNode;
}) {
  const [formState, setFormState] = useState({
    name: "",
    email: "",
    message: "",
    _gotcha: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  // Set only while the letter is being folded into the envelope
  const [sentLetter, setSentLetter] = useState<LetterSnapshot | null>(null);
  const letterRef = useRef<HTMLElement>(null);
  const [error, setError] = useState<string | null>(null);

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    setFormState({ ...formState, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    const form = event.currentTarget;

    if (FAKE_SUBMIT) {
      await new Promise((resolve) => setTimeout(resolve, 600));
      if (letterRef.current && !prefersReducedMotion()) {
        setSentLetter(snapshotLetter(letterRef.current));
      }
      setSuccess(true);
      setSubmitting(false);
      return;
    }

    try {
      // Formspree verifies this token using the secret key set on the form
      const token = recaptchaSiteKey
        ? await getRecaptchaToken(recaptchaSiteKey)
        : undefined;

      const response = await fetch(form.action, {
        method: form.method,
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formState,
          subject: subject(formState),
          "g-recaptcha-response": token,
        }),
      });
      if (!response.ok) {
        throw new Error(`Form submission failed: ${response.status}`);
      }
      if (letterRef.current && !prefersReducedMotion()) {
        setSentLetter(snapshotLetter(letterRef.current));
      }
      setSuccess(true);
      posthog.capture("contact_form_submitted", {
        recaptcha_enabled: Boolean(recaptchaSiteKey),
      });
      posthog.logger.info("contact form submitted", {
        recaptcha_enabled: Boolean(recaptchaSiteKey),
      });
    } catch (error) {
      console.error(error);
      posthog.capture("contact_form_failed", {
        error_message: error instanceof Error ? error.message : "unknown",
      });
      posthog.logger.error("contact form submission failed", {
        error_message: error instanceof Error ? error.message : "unknown",
      });
      setError("Unable to submit the contact form. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative z-0 ph3">
      {recaptchaSiteKey && (
        <Script
          src={`https://www.google.com/recaptcha/api.js?render=${recaptchaSiteKey}`}
        />
      )}
      {sentLetter ? (
        <SendAnimation letter={sentLetter} onDone={() => setSentLetter(null)} />
      ) : (
        <article
          ref={letterRef}
          className={cn(`mw6 center pa3 mt4 mb3 paper-1 br1 bg-white`, {
            [styles.envelope]: success,
            [styles.letter]: !success,
          })}
        >
          {success ? (
            <ContactSuccess />
          ) : (
            <>
              {content && <div className="cms mb4">{content}</div>}
              <form
                method="POST"
                action="https://formspree.io/f/xwkgqnoo"
                onSubmit={handleSubmit}
              >
                <input
                  name="subject"
                  type="hidden"
                  value={subject(formState)}
                />
                <p className="dn">
                  <label>
                    Don&apos;t fill this out if you&apos;re human:{" "}
                    <input
                      name="_gotcha"
                      value={formState["_gotcha"]}
                      onChange={handleChange}
                      disabled={submitting}
                    />
                  </label>
                </p>
                <div className="flex-l mhn1-l">
                  <div className="ph1-l w-50-l relative">
                    <input
                      type="text"
                      id="name"
                      name="name"
                      placeholder="Name"
                      className="input w-100 mb2"
                      value={formState.name}
                      onChange={handleChange}
                      disabled={submitting}
                    />
                    <label htmlFor="name" className="label">
                      Name
                    </label>
                  </div>
                  <div className="ph1-l w-50-l relative">
                    <input
                      type="email"
                      id="email"
                      name="email"
                      placeholder="Email"
                      className="input w-100 mb2"
                      value={formState.email}
                      onChange={handleChange}
                      disabled={submitting}
                    />
                    <label htmlFor="email" className="label">
                      Email
                    </label>
                  </div>
                </div>

                <div className="relative">
                  <textarea
                    id="message"
                    name="message"
                    placeholder="Your message"
                    rows={8}
                    cols={80}
                    className="textarea w-100"
                    value={formState.message}
                    onChange={handleChange}
                    disabled={submitting}
                  />
                  <label htmlFor="message" className="label">
                    Your message
                  </label>
                </div>
                <div className="tc">
                  <button
                    type="submit"
                    className="btn w-100 w-auto-ns raise"
                    disabled={submitting}
                  >
                    Submit
                  </button>
                </div>
                {error && (
                  <div>
                    <p className={cn(styles.error, "mb0 mt2 b tc")}>{error}</p>
                  </div>
                )}
              </form>
            </>
          )}
        </article>
      )}
      {recaptchaSiteKey && (
        <p
          className="mw6 center ph3 tc grey-3 mt0 mb5"
          style={{ fontSize: "0.65rem" }}
        >
          This site is protected by reCAPTCHA and the Google{" "}
          <a
            href="https://policies.google.com/privacy"
            className="link underline"
            target="_blank"
            rel="noreferrer"
          >
            Privacy Policy
          </a>{" "}
          and{" "}
          <a
            href="https://policies.google.com/terms"
            className="link underline"
            target="_blank"
            rel="noreferrer"
          >
            Terms of Service
          </a>{" "}
          apply.
        </p>
      )}
    </div>
  );
}
