import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

function getSettingsKey(): Buffer {
  const secret = process.env.SETTINGS_SECRET;

  if (!secret || !/^[0-9a-fA-F]{64}$/.test(secret)) {
    throw new Error("Settings secret is not configured");
  }

  return Buffer.from(secret, "hex");
}

export function encryptSecret(plainText: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", getSettingsKey(), iv);
  const encrypted = Buffer.concat([
    cipher.update(plainText, "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();

  return [
    iv.toString("hex"),
    tag.toString("hex"),
    encrypted.toString("hex"),
  ].join(":");
}

export function decryptSecret(stored: string): string {
  const parts = stored.split(":");

  if (parts.length !== 3) {
    throw new Error("Stored secret is invalid");
  }

  const [ivHex, tagHex, encryptedHex] = parts;
  const decipher = createDecipheriv(
    "aes-256-gcm",
    getSettingsKey(),
    Buffer.from(ivHex, "hex"),
  );
  decipher.setAuthTag(Buffer.from(tagHex, "hex"));

  return Buffer.concat([
    decipher.update(Buffer.from(encryptedHex, "hex")),
    decipher.final(),
  ]).toString("utf8");
}
