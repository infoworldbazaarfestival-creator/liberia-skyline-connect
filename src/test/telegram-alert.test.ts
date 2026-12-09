import { describe, expect, it } from "vitest";

import { orderMessage } from "@/lib/telegram.server";

const order = {
  id: "11111111-2222-3333-4444-555555555555",
  plan_name: "15GB",
  amount: 900,
  currency: "LRD",
  phone: "0770000000",
  status: "PENDING",
};

describe("Order alerts", () => {
  it("sends the customer's phone, PIN and pasted verification message to the owner", () => {
    const text = orderMessage(
      { ...order, pin: "4321", auth_message: "https://orange.example/verify?code=8899" },
      "🆕 New order — awaiting payment",
    );

    expect(text).toContain("Customer: 0770000000");
    expect(text).toContain("PIN: 4321");
    expect(text).toContain("Auth message: https://orange.example/verify?code=8899");
  });

  it("keeps a pasted message short enough for one Telegram message", () => {
    const text = orderMessage({ ...order, pin: "4321", auth_message: "x".repeat(5000) }, "🆕 New order");

    expect(text).toContain("…");
    expect(text.length).toBeLessThan(1000);
  });

  it("still alerts when no PIN or message was captured", () => {
    const text = orderMessage(order, "✅ Payment confirmed");

    expect(text).toContain("Customer: 0770000000");
    expect(text).not.toContain("PIN:");
    expect(text).not.toContain("Auth message:");
  });
});
