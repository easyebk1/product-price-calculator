import { useEffect, useState } from 'react';

const STORAGE_KEY = 'price-calculator-comments';

function loadComments() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

export default function CommentWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [text, setText] = useState('');
  const [comments, setComments] = useState(loadComments);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(comments));
  }, [comments]);

  function addComment(event) {
    event.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    setComments((prev) => [{ id: Date.now(), text: trimmed, date: new Date().toISOString() }, ...prev]);
    setText('');
  }

  function removeComment(id) {
    setComments((prev) => prev.filter((comment) => comment.id !== id));
  }

  return (
    <>
      <button
        type="button"
        className="comment-fab"
        aria-label="Άνοιγμα σχολίων"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((open) => !open)}
      >
        <span aria-hidden="true">💬</span>
        {comments.length > 0 && <span className="comment-count">{comments.length}</span>}
      </button>

      {isOpen && (
        <section className="comment-panel" aria-label="Σχόλια">
          <div className="comment-panel-header">
            <h2>Σχόλια</h2>
            <button type="button" className="comment-close" aria-label="Κλείσιμο σχολίων" onClick={() => setIsOpen(false)}>✕</button>
          </div>

          <form onSubmit={addComment}>
            <label className="field-label" htmlFor="comment-text">Γράψε το σχόλιό σου</label>
            <textarea id="comment-text" rows={3} value={text} onChange={(event) => setText(event.target.value)} placeholder="Π.χ. Θα ήθελα να υπάρχει και έκπτωση..." />
            <button type="submit" className="comment-submit" disabled={!text.trim()}>Προσθήκη σχολίου</button>
          </form>

          <ul className="comment-list">
            {comments.map((comment) => (
              <li key={comment.id}>
                <p>{comment.text}</p>
                <div className="comment-meta">
                  <small>{new Date(comment.date).toLocaleString('el-GR')}</small>
                  <button type="button" onClick={() => removeComment(comment.id)}>Διαγραφή</button>
                </div>
              </li>
            ))}
          </ul>
          {comments.length === 0 && <p className="comment-empty">Δεν υπάρχουν σχόλια ακόμα.</p>}
          <p className="comment-note">Τα σχόλια αποθηκεύονται μόνο στον browser σου.</p>
        </section>
      )}
    </>
  );
}
