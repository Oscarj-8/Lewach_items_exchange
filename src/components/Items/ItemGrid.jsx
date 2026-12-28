// Loads items from the server and shows them as cards
import { useEffect, useState } from "react";
import UploadModal from "../HomePage/UploadModal";
import ItemForm from "./ItemForm";
import { useUser } from "../LoginPage/RequireAuth";
import { API_URL } from "../LoginPage/config";
import "./items.css";

// The photo's address. "updatedAt" makes the browser fetch a changed photo again.
const imageUrl = (item) => `${API_URL}/items/${item._id}/image?v=${item.updatedAt}`;

// query: what to ask for, e.g. "mine=true"
// refreshKey: change this number to load the list again
function ItemGrid({ query = "", refreshKey = 0 }) {
  const user = useUser();
  const [items, setItems] = useState(null); // null = still loading
  const [error, setError] = useState("");
  const [viewing, setViewing] = useState(null); // item shown in the window
  const [editing, setEditing] = useState(false);
  const [reload, setReload] = useState(0);

  // useEffect runs after the screen is drawn, and again when
  // anything in the [list] at the bottom changes
  useEffect(() => {
    let ignore = false; // skip an old answer if a newer search has started
    fetch(`${API_URL}/items?${query}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data) => { if (!ignore) { setItems(data); setError(""); } })
      .catch(() => { if (!ignore) setError("Could not load items"); });
    return () => { ignore = true; };
  }, [query, refreshKey, reload]);

  const close = () => { setViewing(null); setEditing(false); };

  const remove = async (item) => {
    if (!window.confirm(`Delete "${item.name}"?`)) return;
    const response = await fetch(`${API_URL}/items/${item._id}`, { method: "DELETE" });
    if (!response.ok) return alert("Could not delete the item");
    close();
    setReload((n) => n + 1);
  };

  if (error) return <p className="item-message">{error}</p>;
  if (!items) return <p className="item-message">Loading...</p>;
  if (items.length === 0) return <p className="item-message">No items found.</p>;

  const isOwner = viewing && viewing.owner?._id === user._id;

  // One line in the details window, skipped when empty
  const detail = (label, value) =>
    value ? <p><strong>{label}:</strong> {value}</p> : null;

  return (
    <>
      {/* .map turns each item into a card; "key" helps React tell them apart */}
      <div className="item-grid">
        {items.map((item) => (
          <article className="item-card" key={item._id}>
            <img src={imageUrl(item)} alt={item.name} />
            <h3>{item.name}</h3>
            <p>{item.itemType} · {item.itemRegion}</p>
            <button onClick={() => setViewing(item)}>View</button>
          </article>
        ))}
      </div>

      <UploadModal isOpen={Boolean(viewing)} onRequestClose={close}>
        {viewing && editing && (
          <ItemForm
            item={viewing}
            onCancel={() => setEditing(false)}
            onSaved={() => { close(); setReload((n) => n + 1); }}
          />
        )}
        {viewing && !editing && (
          <div className="item-details">
            <h2>{viewing.name}</h2>
            <img src={imageUrl(viewing)} alt={viewing.name} />
            {detail("Owner", viewing.owner?.username)}
            {detail("Category", viewing.itemType)}
            {detail("Brand", viewing.brandName)}
            {detail("Model", viewing.modelType)}
            {detail("Quantity", viewing.itemQuantity)}
            {detail("Estimated value", viewing.itemEstimatedValue)}
            {detail("Used for", viewing.itemDurationOfUsage)}
            {detail("Defects", viewing.itemDefects)}
            {detail("Location", [viewing.itemRegion, viewing.itemCityZone,
              viewing.itemSubcityWoreda, viewing.itemSpecificArea].filter(Boolean).join(", "))}
            {detail("Wants in exchange", viewing.itemsWillingToAccept)}
            <div className="item-buttons">
              {isOwner && <button onClick={() => setEditing(true)}>Edit</button>}
              {(isOwner || user.role === "admin") && (
                <button onClick={() => remove(viewing)}>Delete</button>
              )}
              <button onClick={close}>Close</button>
            </div>
          </div>
        )}
      </UploadModal>
    </>
  );
}

export default ItemGrid;
