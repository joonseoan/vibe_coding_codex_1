"use client";

import { FormEvent, useMemo, useState } from "react";
import styles from "./page.module.css";

type Column = {
  id: string;
  title: string;
  tone: "yellow" | "blue" | "purple" | "navy" | "gray";
};

type Card = {
  id: string;
  columnId: string;
  title: string;
  details: string;
};

const initialColumns: Column[] = [
  { id: "backlog", title: "Backlog", tone: "gray" },
  { id: "planned", title: "Planned", tone: "blue" },
  { id: "progress", title: "In progress", tone: "yellow" },
  { id: "review", title: "In review", tone: "purple" },
  { id: "done", title: "Complete", tone: "navy" },
];

const initialCards: Card[] = [
  {
    id: "card-1",
    columnId: "backlog",
    title: "Explore onboarding ideas",
    details: "Collect examples that make the first five minutes feel effortless.",
  },
  {
    id: "card-2",
    columnId: "backlog",
    title: "Map notification preferences",
    details: "Define the default signals people actually want to receive.",
  },
  {
    id: "card-3",
    columnId: "planned",
    title: "Write project brief",
    details: "Align scope, audience, and success measures before design starts.",
  },
  {
    id: "card-4",
    columnId: "progress",
    title: "Refine the workspace shell",
    details: "Make the daily view calmer, clearer, and faster to scan.",
  },
  {
    id: "card-5",
    columnId: "progress",
    title: "Design empty states",
    details: "Give each quiet moment a helpful next step.",
  },
  {
    id: "card-6",
    columnId: "review",
    title: "Polish mobile handoff",
    details: "Check the board stays easy to use at every breakpoint.",
  },
  {
    id: "card-7",
    columnId: "done",
    title: "Set project principles",
    details: "Keep the product focused, expressive, and pleasantly simple.",
  },
];

function PlusIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" /></svg>;
}

function MoreIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.35" /><circle cx="12" cy="12" r="1.35" /><circle cx="19" cy="12" r="1.35" /></svg>;
}

function CloseIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18" /></svg>;
}

export default function Home() {
  const [columns, setColumns] = useState(initialColumns);
  const [cards, setCards] = useState(initialCards);
  const [draggedCardId, setDraggedCardId] = useState<string | null>(null);
  const [activeColumnId, setActiveColumnId] = useState<string | null>(null);
  const [newCardColumnId, setNewCardColumnId] = useState<string | null>(null);
  const [newCardTitle, setNewCardTitle] = useState("");
  const [newCardDetails, setNewCardDetails] = useState("");

  const totalCards = cards.length;
  const cardsByColumn = useMemo(
    () => new Map(columns.map((column) => [column.id, cards.filter((card) => card.columnId === column.id)])),
    [cards, columns],
  );

  function renameColumn(id: string, title: string) {
    const cleanTitle = title.trim();
    if (!cleanTitle) return;
    setColumns((current) => current.map((column) => column.id === id ? { ...column, title: cleanTitle } : column));
  }

  function moveCard(cardId: string, columnId: string) {
    setCards((current) => current.map((card) => card.id === cardId ? { ...card, columnId } : card));
    setActiveColumnId(null);
    setDraggedCardId(null);
  }

  function addCard(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!newCardColumnId || !newCardTitle.trim()) return;
    setCards((current) => [
      ...current,
      {
        id: `card-${Date.now()}`,
        columnId: newCardColumnId,
        title: newCardTitle.trim(),
        details: newCardDetails.trim() || "No details added yet.",
      },
    ]);
    setNewCardTitle("");
    setNewCardDetails("");
    setNewCardColumnId(null);
  }

  return (
    <main className={styles.workspace}>
      <section className={styles.hero} aria-labelledby="page-title">
        <div className={styles.brandLine}>
          <span className={styles.brandMark}><span /></span>
          <span>ORBIT</span>
        </div>
        <div className={styles.heroCopy}>
          <div>
            <p className={styles.eyebrow}>Product workspace</p>
            <h1 id="page-title">A clearer way to move work forward.</h1>
          </div>
          <p className={styles.heroDescription}>A focused board for the ideas, decisions, and details that matter this week.</p>
        </div>
      </section>

      <section className={styles.boardSection} aria-labelledby="board-title">
        <header className={styles.boardHeader}>
          <div>
            <div className={styles.boardTitleLine}>
              <h2 id="board-title">Launch planning</h2>
              <span className={styles.livePill}><span /> Live board</span>
            </div>
            <p>{totalCards} active items across the team</p>
          </div>
          <button className={styles.headerButton} type="button" onClick={() => setNewCardColumnId("backlog")}>
            <PlusIcon /> Add item
          </button>
        </header>

        <div className={styles.board} aria-label="Launch planning board">
          {columns.map((column) => {
            const columnCards = cardsByColumn.get(column.id) ?? [];
            const isDropTarget = activeColumnId === column.id;
            return (
              <section
                className={`${styles.column} ${isDropTarget ? styles.columnActive : ""}`}
                data-column-id={column.id}
                key={column.id}
                onDragOver={(event) => { event.preventDefault(); setActiveColumnId(column.id); }}
                onDragLeave={(event) => { if (event.currentTarget === event.target) setActiveColumnId(null); }}
                onDrop={(event) => { event.preventDefault(); const id = event.dataTransfer.getData("text/plain") || draggedCardId; if (id) moveCard(id, column.id); }}
              >
                <header className={styles.columnHeader}>
                  <span className={`${styles.columnDot} ${styles[column.tone]}`} />
                  <input
                    aria-label={`Rename ${column.title} column`}
                    className={styles.columnName}
                    defaultValue={column.title}
                    onBlur={(event) => renameColumn(column.id, event.target.value)}
                    onKeyDown={(event) => { if (event.key === "Enter") event.currentTarget.blur(); }}
                  />
                  <span className={styles.count}>{columnCards.length}</span>
                </header>
                <div className={styles.cardList}>
                  {columnCards.map((card) => (
                    <article
                      className={`${styles.card} ${draggedCardId === card.id ? styles.cardDragging : ""}`}
                      draggable
                      key={card.id}
                      onDragStart={(event) => { event.dataTransfer.effectAllowed = "move"; event.dataTransfer.setData("text/plain", card.id); setDraggedCardId(card.id); }}
                      onDragEnd={() => { setDraggedCardId(null); setActiveColumnId(null); }}
                    >
                      <div className={styles.cardTopline}>
                        <span className={`${styles.cardAccent} ${styles[column.tone]}`} />
                        <button
                          aria-label={`Delete ${card.title}`}
                          className={styles.deleteButton}
                          onClick={() => setCards((current) => current.filter((item) => item.id !== card.id))}
                          type="button"
                        ><MoreIcon /></button>
                      </div>
                      <h3>{card.title}</h3>
                      <p>{card.details}</p>
                      <footer><span>Task</span><span className={styles.dragHint}>Drag to move</span></footer>
                    </article>
                  ))}
                  <button className={styles.addCardButton} type="button" onClick={() => setNewCardColumnId(column.id)}>
                    <PlusIcon /> Add item
                  </button>
                </div>
              </section>
            );
          })}
        </div>
      </section>

      {newCardColumnId && (
        <div className={styles.dialogBackdrop} role="presentation">
          <form className={styles.dialog} onSubmit={addCard} aria-labelledby="new-card-title">
            <button aria-label="Close dialog" className={styles.closeButton} type="button" onClick={() => setNewCardColumnId(null)}><CloseIcon /></button>
            <p className={styles.eyebrow}>New item</p>
            <h2 id="new-card-title">What needs attention?</h2>
            <label htmlFor="card-title">Title</label>
            <input autoFocus id="card-title" value={newCardTitle} onChange={(event) => setNewCardTitle(event.target.value)} placeholder="Give this task a clear name" />
            <label htmlFor="card-details">Details <span>Optional</span></label>
            <textarea id="card-details" value={newCardDetails} onChange={(event) => setNewCardDetails(event.target.value)} placeholder="Add the context someone needs to pick it up" rows={4} />
            <div className={styles.dialogActions}>
              <button className={styles.cancelButton} type="button" onClick={() => setNewCardColumnId(null)}>Cancel</button>
              <button className={styles.submitButton} type="submit">Add item</button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
