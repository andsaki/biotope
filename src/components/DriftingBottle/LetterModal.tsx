import React, { useEffect, useState } from "react";
import {
  SEASON_STAMPS,
  WRITING_PROMPTS,
  type BottleLetter,
  type SeasonKey,
} from "../../constants/bottleLetters";
import type { TimeOfDay } from "../../utils/time";
import styles from "./LetterModal.module.css";

type ModalTab = "receive" | "write" | "archive";
type ArchiveFilter = "saved" | "cast";

interface LetterModalProps {
  isOpen: boolean;
  currentLetter: BottleLetter | null;
  currentSeason: SeasonKey;
  currentTimeOfDay: TimeOfDay;
  savedLetters: BottleLetter[];
  castLetters: BottleLetter[];
  onClose: () => void;
  onPickAnother: () => void;
  onToggleSave: (letter: BottleLetter) => void;
  onRippleSent?: () => void;
  onWatchCast?: () => void;
  onCastBottle: (params: {
    message: string;
    sender: string;
    season: SeasonKey;
  }) => void;
  onDeleteCast: (id: string) => void;
  onSelectFromArchive: (letter: BottleLetter) => void;
}

const SOURCE_LABELS: Record<BottleLetter["source"], string> = {
  gemini: "水辺が今日に宛てた便り",
  curated: "水辺を漂う便り",
  self: "あなたが流した便り",
};

const TIME_LABELS: Record<TimeOfDay, string> = {
  morning: "朝",
  afternoon: "昼",
  evening: "夕暮れ",
  night: "夜",
};

const SEASONS: SeasonKey[] = ["spring", "summer", "autumn", "winter"];

export const LetterModal: React.FC<LetterModalProps> = ({
  isOpen,
  currentLetter,
  currentSeason,
  currentTimeOfDay,
  savedLetters,
  castLetters,
  onClose,
  onPickAnother,
  onToggleSave,
  onRippleSent,
  onWatchCast,
  onCastBottle,
  onDeleteCast,
  onSelectFromArchive,
}) => {
  const [activeTab, setActiveTab] = useState<ModalTab>("receive");
  const [archiveFilter, setArchiveFilter] = useState<ArchiveFilter>("saved");
  const [rippledLetterId, setRippledLetterId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [viewportMaxHeight, setViewportMaxHeight] = useState<number | null>(null);
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);

  // 便りを書くフォーム状態
  const [draftSeason, setDraftSeason] = useState<SeasonKey>(currentSeason);
  const [draftMessage, setDraftMessage] = useState("");
  const [draftSender, setDraftSender] = useState("");
  const [castJustSent, setCastJustSent] = useState(false);

  useEffect(() => {
    setDraftSeason(currentSeason);
  }, [currentSeason]);

  useEffect(() => {
    if (!isOpen) {
      setConfirmDeleteId(null);
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    const vv = window.visualViewport;
    const handleViewportResize = () => {
      if (!vv) return;
      const keyboardVisible = window.innerHeight - vv.height > 120;
      setIsKeyboardOpen(keyboardVisible);
      setViewportMaxHeight(keyboardVisible ? Math.max(260, Math.floor(vv.height - 20)) : null);
    };

    if (vv) {
      handleViewportResize();
      vv.addEventListener("resize", handleViewportResize);
    }

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      if (vv) {
        vv.removeEventListener("resize", handleViewportResize);
      }
      setIsKeyboardOpen(false);
      setViewportMaxHeight(null);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isSaved = currentLetter
    ? savedLetters.some((item) => item.id === currentLetter.id)
    : false;
  const hasRippled = currentLetter !== null && rippledLetterId === currentLetter.id;
  const totalArchiveCount = savedLetters.length + castLetters.length;

  const handleCastSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftMessage.trim()) return;
    onCastBottle({
      message: draftMessage,
      sender: draftSender,
      season: draftSeason,
    });
    setDraftMessage("");
    setCastJustSent(true);
  };

  const handlePromptClick = (promptText: string) => {
    setDraftMessage((prev) =>
      prev.trim() ? `${prev.trim()}\n${promptText}——` : `${promptText}——\n`
    );
  };

  const archiveItems = archiveFilter === "saved" ? savedLetters : castLetters;

  return (
    <div
      className={`${styles.backdrop} ${isKeyboardOpen ? styles.backdropKeyboardOpen : ""}`}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="海からの便り"
    >
      <div
        className={styles.modal}
        style={viewportMaxHeight ? { maxHeight: `${viewportMaxHeight}px` } : undefined}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.header}>
          <div className={styles.headerTitleGroup}>
            <span className={styles.headerEn}>Message in a Bottle</span>
            <h2 className={styles.headerTitle}>海からの便り</h2>
          </div>
          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            aria-label="便りを閉じる"
          >
            ×
          </button>
        </div>

        <div className={styles.tabs} role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "receive"}
            className={`${styles.tab} ${activeTab === "receive" ? styles.tabActive : ""}`}
            onClick={() => {
              setActiveTab("receive");
              setCastJustSent(false);
            }}
          >
            届いた便り
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "write"}
            className={`${styles.tab} ${activeTab === "write" ? styles.tabActive : ""}`}
            onClick={() => {
              setActiveTab("write");
              setCastJustSent(false);
            }}
          >
            便りを流す
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "archive"}
            className={`${styles.tab} ${activeTab === "archive" ? styles.tabActive : ""}`}
            onClick={() => {
              setActiveTab("archive");
              setCastJustSent(false);
            }}
          >
            便り帳
            {totalArchiveCount > 0 && (
              <span className={styles.tabCount}>{totalArchiveCount}</span>
            )}
          </button>
        </div>

        <div className={styles.body}>
          {activeTab === "receive" && currentLetter && (
            <>
              <article key={currentLetter.id} className={styles.letterPaper}>
                <div className={styles.letterMeta}>
                  <span
                    className={styles.sealBadge}
                    style={{
                      backgroundColor: SEASON_STAMPS[currentLetter.season].badgeBg,
                      color: SEASON_STAMPS[currentLetter.season].accentColor,
                    }}
                  >
                    <span
                      className={styles.sealKanji}
                      style={{
                        backgroundColor: SEASON_STAMPS[currentLetter.season].accentColor,
                      }}
                    >
                      {SEASON_STAMPS[currentLetter.season].kanji}
                    </span>
                    {SEASON_STAMPS[currentLetter.season].label}・
                    {TIME_LABELS[currentLetter.timeOfDay]}
                  </span>
                  <span className={styles.postmark}>
                    {currentLetter.dateLabel ?? TIME_LABELS[currentTimeOfDay]}
                  </span>
                </div>

                <h3 className={styles.letterTitle}>{currentLetter.title}</h3>
                <p className={styles.letterText}>{currentLetter.message}</p>

                <div className={styles.letterFooter}>
                  <span className={styles.sourceTag}>
                    {SOURCE_LABELS[currentLetter.source]}
                  </span>
                  <span className={styles.letterSender}>
                    — {currentLetter.sender}
                  </span>
                </div>
              </article>

              {hasRippled && (
                <div className={styles.rippleFeedback}>
                  そっと返した想いが、水面の波紋になって広がりました。
                </div>
              )}

              <div className={styles.actionsRow}>
                <div className={styles.secondaryActions}>
                  <button
                    type="button"
                    className={`${styles.ghostButton} ${hasRippled ? styles.ghostButtonActive : ""}`}
                    onClick={() => {
                      setRippledLetterId(currentLetter.id);
                      onRippleSent?.();
                    }}
                  >
                    {hasRippled ? "波紋を返しました" : "波紋を返す"}
                  </button>
                  <button
                    type="button"
                    className={`${styles.ghostButton} ${isSaved ? styles.ghostButtonActive : ""}`}
                    onClick={() => onToggleSave(currentLetter)}
                  >
                    {isSaved ? "栞を外す" : "栞を挟む"}
                  </button>
                </div>

                <button
                  type="button"
                  className={styles.primaryButton}
                  onClick={onPickAnother}
                >
                  別の小瓶を拾う
                </button>
              </div>
            </>
          )}

          {activeTab === "write" && (
            <>
              {castJustSent ? (
                <div className={styles.castSuccessCard}>
                  <h3 className={styles.castSuccessTitle}>
                    小瓶を水面にそっと流しました
                  </h3>
                  <p className={styles.castSuccessText}>
                    綴った言葉は「便り帳」に記録され、いつかまたこの水辺を漂って戻ってくるかもしれません。
                  </p>
                  <div className={styles.actionsRow}>
                    <button
                      type="button"
                      className={styles.ghostButton}
                      onClick={() => setCastJustSent(false)}
                    >
                      もう一通書く
                    </button>
                    <button
                      type="button"
                      className={styles.ghostButton}
                      onClick={() => {
                        setArchiveFilter("cast");
                        setActiveTab("archive");
                        setCastJustSent(false);
                      }}
                    >
                      便り帳で見る
                    </button>
                    <button
                      type="button"
                      className={styles.primaryButton}
                      onClick={() => {
                        setCastJustSent(false);
                        onWatchCast?.();
                      }}
                    >
                      水辺で見送る
                    </button>
                  </div>
                </div>
              ) : (
                <form className={styles.formSection} onSubmit={handleCastSubmit}>
                  <div>
                    <div className={styles.fieldLabel}>
                      <span>季節の封蝋（スタンプ）</span>
                    </div>
                    <div className={styles.stampRow}>
                      {SEASONS.map((s) => {
                        const meta = SEASON_STAMPS[s];
                        const selected = draftSeason === s;
                        return (
                          <button
                            key={s}
                            type="button"
                            className={`${styles.stampOption} ${selected ? styles.stampOptionActive : ""}`}
                            onClick={() => setDraftSeason(s)}
                          >
                            <span>{meta.kanji}</span>
                            <span className={styles.stampMotif}>{meta.motif}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <div className={styles.fieldLabel}>
                      <span>書き出しのヒント（任意）</span>
                    </div>
                    <div className={styles.promptChips}>
                      {WRITING_PROMPTS.map((prompt) => (
                        <button
                          key={prompt}
                          type="button"
                          className={styles.promptChip}
                          onClick={() => handlePromptClick(prompt)}
                        >
                          + {prompt}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className={styles.fieldLabel} htmlFor="bottle-message-input">
                      <span>便箋に綴る言葉</span>
                      <span>{draftMessage.length} / 200</span>
                    </label>
                    <textarea
                      id="bottle-message-input"
                      className={styles.textarea}
                      maxLength={200}
                      value={draftMessage}
                      onChange={(e) => setDraftMessage(e.target.value)}
                      placeholder="水面に浮かべたい気持ちや、季節の小さな記憶を綴ってみてください。"
                    />
                  </div>

                  <div>
                    <label className={styles.fieldLabel} htmlFor="bottle-sender-input">
                      <span>送り主の名前（省略時は「水辺の旅人」）</span>
                    </label>
                    <input
                      id="bottle-sender-input"
                      type="text"
                      className={styles.input}
                      maxLength={24}
                      value={draftSender}
                      onChange={(e) => setDraftSender(e.target.value)}
                      placeholder="水辺の旅人"
                    />
                  </div>

                  <div className={styles.actionsRow}>
                    <span className={styles.sourceTag}>
                      流した便りはこのブラウザの便り帳に残ります
                    </span>
                    <button
                      type="submit"
                      className={styles.primaryButton}
                      disabled={!draftMessage.trim()}
                    >
                      コルクを閉めて流す
                    </button>
                  </div>
                </form>
              )}
            </>
          )}

          {activeTab === "archive" && (
            <>
              <div className={styles.archiveFilter}>
                <button
                  type="button"
                  className={`${styles.ghostButton} ${archiveFilter === "saved" ? styles.ghostButtonActive : ""}`}
                  onClick={() => setArchiveFilter("saved")}
                >
                  栞を挟んだ便り ({savedLetters.length})
                </button>
                <button
                  type="button"
                  className={`${styles.ghostButton} ${archiveFilter === "cast" ? styles.ghostButtonActive : ""}`}
                  onClick={() => setArchiveFilter("cast")}
                >
                  流した便り ({castLetters.length})
                </button>
              </div>

              {archiveItems.length === 0 ? (
                <div className={styles.emptyState}>
                  {archiveFilter === "saved"
                    ? "まだ栞を挟んだ便りはありません。\n心に残った言葉を「栞を挟む」で保存できます。"
                    : "まだ流した便りはありません。\n「便りを流す」からあなたの小瓶を水面に浮かべてみましょう。"}
                </div>
              ) : (
                <div className={styles.archiveList}>
                  {archiveItems.map((item) => {
                    const meta = SEASON_STAMPS[item.season];
                    return (
                      <div key={item.id} className={styles.archiveItem}>
                        <div className={styles.archiveItemTop}>
                          <span className={styles.archiveItemTitle}>{item.title}</span>
                          <span
                            className={styles.sealBadge}
                            style={{
                              backgroundColor: meta.badgeBg,
                              color: meta.accentColor,
                            }}
                          >
                            {meta.kanji}・{meta.motif}
                          </span>
                        </div>
                        <p className={styles.archiveItemBody}>{item.message}</p>
                        <div className={styles.archiveItemBottom}>
                          <span>
                            — {item.sender}
                            {item.dateLabel ? ` / ${item.dateLabel}` : ""}
                          </span>
                          <div className={styles.archiveItemActions}>
                            <button
                              type="button"
                              className={styles.inlineLinkBtn}
                              onClick={() => {
                                onSelectFromArchive(item);
                                setActiveTab("receive");
                              }}
                            >
                              便箋で開く
                            </button>
                            {archiveFilter === "saved" ? (
                              <button
                                type="button"
                                className={styles.inlineLinkBtn}
                                onClick={() => onToggleSave(item)}
                              >
                                外す
                              </button>
                            ) : confirmDeleteId === item.id ? (
                              <>
                                <button
                                  type="button"
                                  className={`${styles.inlineLinkBtn} ${styles.inlineDangerBtn}`}
                                  onClick={() => {
                                    onDeleteCast(item.id);
                                    setConfirmDeleteId(null);
                                  }}
                                >
                                  本当に削除
                                </button>
                                <button
                                  type="button"
                                  className={styles.inlineLinkBtn}
                                  onClick={() => setConfirmDeleteId(null)}
                                >
                                  戻る
                                </button>
                              </>
                            ) : (
                              <button
                                type="button"
                                className={styles.inlineLinkBtn}
                                onClick={() => setConfirmDeleteId(item.id)}
                              >
                                削除
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
