"use client";

import { useState } from "react";
import { Copy, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";

type CaptionEditorProps = {
  caption: string;
  hashtags: string[];
  onCaptionChange: (caption: string) => void;
  onHashtagsChange: (hashtags: string[]) => void;
};

export function CaptionEditor({
  caption,
  hashtags,
  onCaptionChange,
  onHashtagsChange
}: CaptionEditorProps) {
  const [hashtagInput, setHashtagInput] = useState("");

  async function copyCaption() {
    const text = [caption, hashtags.join(" ")].filter(Boolean).join("\n\n");

    if (text) {
      await navigator.clipboard.writeText(text);
    }
  }

  function addHashtag() {
    const next = normalizeHashtag(hashtagInput);

    if (!next || hashtags.includes(next)) {
      return;
    }

    onHashtagsChange([...hashtags, next]);
    setHashtagInput("");
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold text-neutral-100">
          Caption and Hashtags
        </h2>
        <Button onClick={copyCaption} type="button" variant="ghost">
          <Copy className="h-4 w-4" aria-hidden="true" />
          Copy
        </Button>
      </div>

      <Field label="Caption" htmlFor="captionEditor">
        <Textarea
          id="captionEditor"
          className="min-h-32"
          value={caption}
          onChange={(event) => onCaptionChange(event.target.value)}
        />
      </Field>

      <Field label="Add hashtag" htmlFor="hashtagInput">
        <div className="flex gap-2">
          <Input
            id="hashtagInput"
            value={hashtagInput}
            onChange={(event) => setHashtagInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                addHashtag();
              }
            }}
            placeholder="#carousel"
          />
          <Button onClick={addHashtag} type="button" variant="secondary">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add
          </Button>
        </div>
      </Field>

      {hashtags.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {hashtags.map((tag) => (
            <span
              className="inline-flex items-center gap-1 rounded-full bg-brand-accent/10 px-2.5 py-1 text-sm text-[#ded8ff]"
              key={tag}
            >
              {tag}
              <button
                aria-label={`Remove ${tag}`}
                className="rounded-full p-0.5 text-[#cfc6ff] hover:bg-brand-accent/[0.15]"
                onClick={() =>
                  onHashtagsChange(hashtags.filter((item) => item !== tag))
                }
                type="button"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function normalizeHashtag(value: string) {
  const normalized = value
    .trim()
    .toLowerCase()
    .replace(/^#/, "")
    .replace(/[^a-z0-9_]/g, "");

  return normalized ? `#${normalized}` : "";
}
