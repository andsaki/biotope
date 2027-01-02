import React, { useState } from "react";
import { tokens } from "@/styles/tokens";
import { formatJournalDate, type BottleJournalEntry } from "@/utils/bottleJournal";

interface BottleJournalPanelProps {
  entries: BottleJournalEntry[];
  isMobile: boolean;
}

const getMessageFragment = (message: string) => {
  const normalized = message.replace(/\s+/g, " ").trim();
  if (normalized.length <= 58) {
    return normalized;
  }

  return `${normalized.slice(0, 58)}…`;
};

export const BottleJournalPanel: React.FC<BottleJournalPanelProps> = ({
  entries,
  isMobile,
}) => {
  const [expandedDate, setExpandedDate] = useState<string | null>(null);
  const [copiedDate, setCopiedDate] = useState<string | null>(null);

  const handleCopy = async (entry: BottleJournalEntry) => {
    const label = entry.omen ? ` / ${entry.omen.label}` : "";
    const text = `${formatJournalDate(entry.date)}${label}\n${entry.message}\n— 水辺の四季`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedDate(entry.date);
      window.setTimeout(() => {
        setCopiedDate((prev) => (prev === entry.date ? null : prev));
      }, 2000);
    } catch {
      // クリップボード非対応環境では静かに無視
    }
  };

  return (
    <div
      style={{
        display: "grid",
        gap: tokens.spacing.sm,
        maxHeight: isMobile ? "220px" : "260px",
        overflowY: "auto",
        overscrollBehavior: "contain",
        padding: tokens.spacing.md,
        border: "1px solid rgba(255, 255, 255, 0.14)",
        borderRadius: "14px",
        background: "rgba(9, 18, 28, 0.42)",
        boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.08)",
      }}
    >
      {entries.length > 0 && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: tokens.spacing.sm,
            fontFamily: tokens.typography.fontFamily.serif,
            fontSize: isMobile ? "11px" : "12px",
            color: "rgba(255, 255, 255, 0.68)",
            letterSpacing: "0.08em",
          }}
        >
          <span>採集帳</span>
          <span>{entries.length}通</span>
        </div>
      )}
      {entries.length === 0 ? (
        <div
          style={{
            fontFamily: tokens.typography.fontFamily.serif,
            fontSize: isMobile ? "12px" : "13px",
            lineHeight: 1.6,
            color: "rgba(255, 255, 255, 0.72)",
          }}
        >
          まだ採集帳は白紙です。漂流瓶を読むと、水辺に残った徴がここへ写ります。
        </div>
      ) : (
        entries.map((entry) => (
          <article
            key={entry.date}
            style={{
              padding: tokens.spacing.md,
              borderRadius: "12px",
              background:
                "linear-gradient(145deg, rgba(255, 255, 255, 0.09), rgba(255, 255, 255, 0.045))",
              border:
                expandedDate === entry.date
                  ? "1px solid rgba(255, 232, 168, 0.34)"
                  : "1px solid rgba(255, 255, 255, 0.12)",
              color: "rgba(255, 255, 255, 0.82)",
            }}
          >
            <button
              type="button"
              onClick={() =>
                setExpandedDate((prev) => (prev === entry.date ? null : entry.date))
              }
              aria-expanded={expandedDate === entry.date}
              style={{
                width: "100%",
                padding: 0,
                border: "none",
                background: "transparent",
                color: "inherit",
                textAlign: "left",
                cursor: "pointer",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "7px",
                  marginBottom: "5px",
                  fontFamily: tokens.typography.fontFamily.serif,
                  fontSize: isMobile ? "12px" : "13px",
                  color: "rgba(255, 255, 255, 0.94)",
                  letterSpacing: "0.06em",
                }}
              >
                <span style={{ display: "inline-flex", alignItems: "center", gap: "7px" }}>
                  <span
                    aria-hidden="true"
                    style={{
                      width: "7px",
                      height: "7px",
                      borderRadius: "999px",
                      background: entry.omen?.color ?? "rgba(255, 255, 255, 0.72)",
                      boxShadow: entry.omen ? `0 0 10px ${entry.omen.color}` : "none",
                      flexShrink: 0,
                    }}
                  />
                  <span>{formatJournalDate(entry.date)}</span>
                  {entry.omen && <span>/ {entry.omen.label}</span>}
                </span>
                <span style={{ fontSize: "11px", color: "rgba(255, 255, 255, 0.56)" }}>
                  {expandedDate === entry.date ? "閉じる" : "全文"}
                </span>
              </div>
              <p
                style={{
                  margin: "0 0 7px",
                  fontFamily: tokens.typography.fontFamily.serif,
                  fontSize: isMobile ? "12px" : "13px",
                  lineHeight: 1.65,
                  color: "rgba(255, 255, 255, 0.86)",
                  whiteSpace: expandedDate === entry.date ? "pre-wrap" : "normal",
                }}
              >
                {expandedDate === entry.date
                  ? entry.message
                  : `「${getMessageFragment(entry.message)}」`}
              </p>
            </button>
            <p
              style={{
                margin: 0,
                fontSize: isMobile ? "11px" : "12px",
                lineHeight: 1.55,
                color: "rgba(255, 255, 255, 0.66)",
              }}
            >
              {entry.lifeLog}
            </p>
            {entry.omen && (
              <p
                style={{
                  margin: "7px 0 0",
                  fontSize: isMobile ? "11px" : "12px",
                  lineHeight: 1.5,
                  color: "rgba(255, 255, 255, 0.7)",
                }}
              >
                {entry.omen.worldNote}
              </p>
            )}
            {expandedDate === entry.date && (
              <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "8px" }}>
                <button
                  type="button"
                  onClick={() => void handleCopy(entry)}
                  style={{
                    minHeight: "32px",
                    padding: "4px 12px",
                    borderRadius: "999px",
                    border: "1px solid rgba(255, 255, 255, 0.24)",
                    background:
                      copiedDate === entry.date
                        ? "rgba(158, 240, 213, 0.16)"
                        : "rgba(255, 255, 255, 0.08)",
                    color:
                      copiedDate === entry.date
                        ? "#c9f7e7"
                        : "rgba(255, 255, 255, 0.86)",
                    fontFamily: tokens.typography.fontFamily.serif,
                    fontSize: "12px",
                    cursor: "pointer",
                  }}
                >
                  {copiedDate === entry.date ? "写しました" : "言葉を写す"}
                </button>
              </div>
            )}
          </article>
        ))
      )}
    </div>
  );
};
