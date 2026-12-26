export interface ContactFormState {
  name: string;
  email: string;
  message: string;
  _gotcha: string;
}

export const contactSubject = ({ name }: Pick<ContactFormState, "name">) =>
  `New submission from ${name}`;

/**
 * Sends the form to Formspree. Returns "spam" without sending anything when
 * the honeypot is filled in, since Formspree would reject it anyway.
 */
export async function submitContactForm(
  url: string,
  formState: ContactFormState,
  getToken: () => Promise<string | undefined>,
): Promise<"sent" | "spam"> {
  if (formState._gotcha) return "spam";

  const token = await getToken();
  const response = await fetch(url, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      ...formState,
      subject: contactSubject(formState),
      "g-recaptcha-response": token,
    }),
  });
  if (!response.ok) {
    throw new Error(`Form submission failed: ${response.status}`);
  }
  return "sent";
}
