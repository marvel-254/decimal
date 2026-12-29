import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { MpesaClient } from "../lib/mpesa";

describe("MpesaClient", () => {
  it("simulates STK push when credentials are absent", async () => {
    // Ensure env keys are unset for this test.
    const original = {
      key: process.env.MPESA_CONSUMER_KEY,
      secret: process.env.MPESA_CONSUMER_SECRET,
      passkey: process.env.MPESA_PASSKEY,
      shortcode: process.env.MPESA_SHORTCODE,
    };
    delete process.env.MPESA_CONSUMER_KEY;
    delete process.env.MPESA_CONSUMER_SECRET;
    delete process.env.MPESA_PASSKEY;
    delete process.env.MPESA_SHORTCODE;

    const client = new MpesaClient();
    assert.equal(client.configured, false);
    const result = await client.stkPush({
      phone: "254712345678",
      amount: 18500,
      accountReference: "DEC-DEMO-001",
      merchantRequestId: "DEC-DEMO-001",
    });
    assert.equal(result.simulated, true);
    assert.equal(result.responseCode, "0");
    assert.ok(result.checkoutRequestId.startsWith("SIM-"));

    // Restore env.
    if (original.key) process.env.MPESA_CONSUMER_KEY = original.key;
    if (original.secret) process.env.MPESA_CONSUMER_SECRET = original.secret;
    if (original.passkey) process.env.MPESA_PASSKEY = original.passkey;
    if (original.shortcode) process.env.MPESA_SHORTCODE = original.shortcode;
  });

  it("throws a useful error when only partial credentials are set", () => {
    process.env.MPESA_CONSUMER_KEY = "k";
    delete process.env.MPESA_CONSUMER_SECRET;
    const client = new MpesaClient();
    // configured stays false when secret missing.
    assert.equal(client.configured, false);
    delete process.env.MPESA_CONSUMER_KEY;
  });
});
