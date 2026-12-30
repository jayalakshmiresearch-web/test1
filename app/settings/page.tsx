"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AI_PROVIDER_ADDRESSES,
  AI_PROVIDER_NAMES,
  type AiProviderName,
} from "@/lib/ai-providers";

type SafeProvider = {
  name: string;
  model: string;
  hint: string;
  active: boolean;
};

export default function SettingsPage() {
  const [providerName, setProviderName] = useState<AiProviderName>("Victopia");
  const [address, setAddress] = useState<string>(
    AI_PROVIDER_ADDRESSES.Victopia,
  );
  const [apiKey, setApiKey] = useState("");
  const [models, setModels] = useState<string[]>([]);
  const [model, setModel] = useState("");
  const [providers, setProviders] = useState<SafeProvider[]>([]);
  const [loadingProviders, setLoadingProviders] = useState(true);
  const [working, setWorking] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadProviders() {
    try {
      const response = await fetch("/api/ai/providers", { cache: "no-store" });
      if (!response.ok) {
        throw new Error("Failed to load providers");
      }
      const data = (await response.json()) as { providers?: SafeProvider[] };
      setProviders(Array.isArray(data.providers) ? data.providers : []);
    } catch {
      setError("Could not load AI settings");
    } finally {
      setLoadingProviders(false);
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function loadInitialProviders() {
      try {
        const response = await fetch("/api/ai/providers", { cache: "no-store" });
        if (!response.ok) {
          throw new Error("Failed to load providers");
        }
        const data = (await response.json()) as { providers?: SafeProvider[] };
        if (!cancelled) {
          setProviders(Array.isArray(data.providers) ? data.providers : []);
        }
      } catch {
        if (!cancelled) {
          setError("Could not load AI settings");
        }
      } finally {
        if (!cancelled) {
          setLoadingProviders(false);
        }
      }
    }

    loadInitialProviders();

    return () => {
      cancelled = true;
    };
  }, []);

  function handleProviderChange(name: AiProviderName) {
    setProviderName(name);
    setAddress(AI_PROVIDER_ADDRESSES[name]);
    setModels([]);
    setModel("");
    setError("");
    setMessage("");
  }

  async function handleCheckKey() {
    setWorking("check");
    setError("");
    setMessage("");

    if (!address.trim().startsWith("https://")) {
      setError("Address must start with https://");
      setWorking("");
      return;
    }

    if (!apiKey.trim()) {
      setError("Please enter an API key");
      setWorking("");
      return;
    }

    try {
      const response = await fetch("/api/ai/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address, apiKey }),
      });
      const data = (await response.json()) as {
        models?: string[];
        error?: string;
      };

      if (!response.ok) {
        setModels([]);
        setError(data.error || "Could not check the key");
        return;
      }

      const modelList = Array.isArray(data.models) ? data.models : [];
      setModels(modelList);

      if (modelList.length === 0) {
        setModel("");
        setError("No models were returned for this key");
        return;
      }

      setModel((current) =>
        modelList.includes(current) ? current : modelList[0],
      );
      setMessage("Key checked. Choose a model.");
    } catch {
      setError("Could not check the key");
    } finally {
      setWorking("");
    }
  }

  async function handleSave() {
    setWorking("save");
    setError("");
    setMessage("");

    if (!address.trim().startsWith("https://")) {
      setError("Address must start with https://");
      setWorking("");
      return;
    }

    if (!model.trim()) {
      setError("Please check the key and choose a model");
      setWorking("");
      return;
    }

    if (!apiKey.trim()) {
      setError("Please enter an API key");
      setWorking("");
      return;
    }

    try {
      const response = await fetch("/api/ai/providers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: providerName,
          address,
          model,
          apiKey,
        }),
      });
      const data = (await response.json()) as { error?: string };

      if (!response.ok) {
        setError(data.error || "Could not save AI settings");
        return;
      }

      setApiKey("");
      setMessage("Provider saved");
      await loadProviders();
    } catch {
      setError("Could not save AI settings");
    } finally {
      setWorking("");
    }
  }

  async function handleActivate(name: string) {
    setWorking(`use-${name}`);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `/api/ai/providers/${encodeURIComponent(name)}/activate`,
        { method: "POST" },
      );
      const data = (await response.json()) as { error?: string };

      if (!response.ok) {
        setError(data.error || "Could not update AI settings");
        return;
      }

      setMessage(`${name} is now active`);
      await loadProviders();
    } catch {
      setError("Could not update AI settings");
    } finally {
      setWorking("");
    }
  }

  async function handleRemove(name: string) {
    setWorking(`remove-${name}`);
    setError("");
    setMessage("");

    try {
      const response = await fetch(
        `/api/ai/providers/${encodeURIComponent(name)}`,
        { method: "DELETE" },
      );
      const data = (await response.json()) as { error?: string };

      if (!response.ok) {
        setError(data.error || "Could not remove AI settings");
        return;
      }

      setMessage(`${name} removed`);
      await loadProviders();
    } catch {
      setError("Could not remove AI settings");
    } finally {
      setWorking("");
    }
  }

  async function handleTurnOff() {
    setWorking("off");
    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/ai/off", { method: "POST" });
      const data = (await response.json()) as { error?: string };

      if (!response.ok) {
        setError(data.error || "Could not update AI settings");
        return;
      }

      setMessage("AI is off");
      await loadProviders();
    } catch {
      setError("Could not update AI settings");
    } finally {
      setWorking("");
    }
  }

  const busy = working !== "";

  return (
    <main className="mx-auto w-full max-w-4xl px-6 py-10">
      <Link href="/" className="text-sm font-medium text-blue-600 hover:underline">
        Back to list
      </Link>

      <h1 className="mt-6 text-3xl font-semibold text-gray-900">AI Settings</h1>

      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
      {message && <p className="mt-4 text-sm text-green-700">{message}</p>}

      <section className="mt-6 rounded-lg border border-gray-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-gray-900">Choose a provider</h2>

        <form
          onSubmit={(event) => event.preventDefault()}
          autoComplete="off"
          className="mt-4 space-y-4"
        >
          <div>
            <label htmlFor="ai-provider" className="block text-sm font-medium text-gray-600">
              Provider
            </label>
            <select
              id="ai-provider"
              value={providerName}
              onChange={(event) =>
                handleProviderChange(event.target.value as AiProviderName)
              }
              className="mt-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
            >
              {AI_PROVIDER_NAMES.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="ai-address" className="block text-sm font-medium text-gray-600">
              Address
            </label>
            <input
              id="ai-address"
              type="url"
              value={address}
              readOnly={providerName !== "Other"}
              onChange={(event) => setAddress(event.target.value)}
              placeholder="https://example.com/v1"
              autoComplete="off"
              className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none read-only:bg-gray-50"
            />
          </div>

          <div>
            <label htmlFor="ai-api-key" className="block text-sm font-medium text-gray-600">
              API key
            </label>
            <div className="mt-1 flex flex-wrap items-center gap-3">
              <input
                id="ai-api-key"
                name="ai_api_key"
                type="password"
                value={apiKey}
                onChange={(event) => setApiKey(event.target.value)}
                autoComplete="new-password"
                className="w-full max-w-sm rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleCheckKey}
                disabled={busy}
                className="rounded-lg border border-blue-600 px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50 disabled:opacity-60"
              >
                {working === "check" ? "Checking..." : "Check key"}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="ai-model" className="block text-sm font-medium text-gray-600">
              Model
            </label>
            {models.length > 0 ? (
              <select
                id="ai-model"
                name="ai_model"
                value={model}
                onChange={(event) => setModel(event.target.value)}
                autoComplete="off"
                className="mt-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
              >
                {models.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            ) : (
              <input
                id="ai-model"
                name="ai_model"
                type="text"
                value={model}
                onChange={(event) => setModel(event.target.value)}
                autoComplete="new-password"
                className="mt-1 w-full max-w-sm rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm focus:border-blue-600 focus:outline-none"
              />
            )}
          </div>

          <button
            type="button"
            onClick={handleSave}
            disabled={busy}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {working === "save" ? "Saving..." : "Save"}
          </button>
        </form>
      </section>

      <section className="mt-6 rounded-lg border border-gray-200 bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-gray-900">Saved providers</h2>
          <button
            type="button"
            onClick={handleTurnOff}
            disabled={busy}
            className="rounded-lg border border-blue-600 px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50 disabled:opacity-60"
          >
            Turn AI off
          </button>
        </div>

        {loadingProviders ? (
          <p className="mt-4 text-gray-600">Loading...</p>
        ) : providers.length === 0 ? (
          <p className="mt-4 text-gray-600">No providers saved</p>
        ) : (
          <ul className="mt-4 divide-y divide-gray-200 rounded-lg border border-gray-200">
            {providers.map((provider) => (
              <li
                key={provider.name}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
              >
                <div>
                  <p className="font-medium text-gray-900">{provider.name}</p>
                  <p className="text-sm text-gray-600">
                    {provider.model} — key ending in {provider.hint}
                    {provider.active ? " — Active" : ""}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleActivate(provider.name)}
                    disabled={busy}
                    className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
                  >
                    Use this
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemove(provider.name)}
                    disabled={busy}
                    className="rounded-lg border border-red-300 px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-60"
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
