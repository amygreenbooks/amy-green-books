import assert from "node:assert/strict";
import { afterEach, mock, test } from "node:test";

import { submitContactForm } from "./submitContactForm.ts";

const url = "https://example.com/form";
const visitor = {
  name: "Ada",
  email: "ada@example.com",
  message: "Hello",
  _gotcha: "",
};

afterEach(() => mock.restoreAll());

const mockFetch = (implementation) =>
  mock.method(globalThis, "fetch", implementation);

test("a filled honeypot is spam and sends nothing", async () => {
  const fetchMock = mockFetch(async () => {
    throw new TypeError("Failed to fetch");
  });
  const getToken = mock.fn(async () => "token");

  const result = await submitContactForm(
    url,
    { ...visitor, _gotcha: "bot" },
    getToken,
  );

  assert.equal(result, "spam");
  assert.equal(fetchMock.mock.callCount(), 0);
  assert.equal(getToken.mock.callCount(), 0);
});

test("a real submission is sent once with its reCAPTCHA token", async () => {
  const fetchMock = mockFetch(async () => new Response("{}"));

  const result = await submitContactForm(url, visitor, async () => "token");

  assert.equal(result, "sent");
  assert.equal(fetchMock.mock.callCount(), 1);
  const [calledUrl, options] = fetchMock.mock.calls[0].arguments;
  assert.equal(calledUrl, url);
  assert.equal(options.method, "POST");
  assert.deepEqual(JSON.parse(options.body), {
    ...visitor,
    subject: "New submission from Ada",
    "g-recaptcha-response": "token",
  });
});

test("real failures still throw so they are reported", async () => {
  const fetchMock = mockFetch(async () => {
    throw new TypeError("Failed to fetch");
  });
  await assert.rejects(
    submitContactForm(url, visitor, async () => undefined),
    /Failed to fetch/,
  );

  fetchMock.mock.mockImplementation(
    async () => new Response("{}", { status: 500 }),
  );
  await assert.rejects(
    submitContactForm(url, visitor, async () => undefined),
    /Form submission failed: 500/,
  );
});
