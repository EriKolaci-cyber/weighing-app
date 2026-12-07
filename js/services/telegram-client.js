/**
 * Sends messages to a Telegram group.
 *   - proxy mode:    posts to a serverless proxy that holds the bot token (recommended)
 *   - direct mode:   calls the Telegram Bot API from the browser (demo only: the token is public)
 *   - disabled mode: nothing is configured
 */
"use strict";

class TelegramClient {
  constructor({ proxyUrl, token, chatId, prefix = "" }) {
    this.proxyUrl = proxyUrl;
    this.token = token;
    this.chatId = chatId;
    this.prefix = prefix;
  }

  get mode() {
    if (this.proxyUrl) return "proxy";
    if (this.token && this.chatId) return "direct";
    return "disabled";
  }

  /** Sends all parts in order. Resolves to { ok, description, chatId, chatChanged }; rejects on network errors. */
  async sendParts(parts) {
    return this.mode === "proxy" ? this.#sendViaProxy(parts) : this.#sendDirect(parts);
  }

  async #sendViaProxy(parts) {
    for (const text of parts) {
      const response = await fetch(this.proxyUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text })
      });
      const result = await response.json();
      if (!result.ok) return { ok: false, description: result.description || "", chatId: this.chatId, chatChanged: false };
    }
    return { ok: true, description: "", chatId: this.chatId, chatChanged: false };
  }

  async #sendDirect(parts) {
    let chatId = this.chatId;
    for (const text of parts) {
      let result = await this.#sendOne(chatId, this.prefix + text);
      // Telegram changes the chat id when a group is upgraded to a supergroup
      if (!result.ok && result.parameters && result.parameters.migrate_to_chat_id) {
        chatId = String(result.parameters.migrate_to_chat_id);
        result = await this.#sendOne(chatId, this.prefix + text);
      }
      if (!result.ok) return { ok: false, description: result.description || "", chatId, chatChanged: chatId !== this.chatId };
    }
    return { ok: true, description: "", chatId, chatChanged: chatId !== this.chatId };
  }

  async #sendOne(chatId, text) {
    const response = await fetch("https://api.telegram.org/bot" + this.token + "/sendMessage", {
      method: "POST",
      body: new URLSearchParams({ chat_id: chatId, text })
    });
    return response.json();
  }
}
