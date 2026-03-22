export const TagList = ({ items = [], muted = false }) => {
  if (!items.length) {
    return <p className="muted-copy">No items yet.</p>;
  }

  return (
    <div className="tag-list">
      {items.map((item) => (
        <span key={item} className={muted ? "tag muted-tag" : "tag"}>
          {item}
        </span>
      ))}
    </div>
  );
};

