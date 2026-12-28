// One form used for both uploading a new item and editing an old one
import { useState } from "react";
import categories from "../../shared/categories";
import regions from "../LoginPage/Regions";
import { API_URL } from "../LoginPage/config";
import "./items.css";

const emptyItem = {
  name: "", itemType: "", brandName: "", modelType: "", itemQuantity: 1,
  itemEstimatedValue: "", itemDurationOfUsage: "", itemDefects: "",
  itemRegion: "", itemCityZone: "", itemSubcityWoreda: "",
  itemSpecificArea: "", itemsWillingToAccept: "",
};

// "item" is given when editing, and left out when uploading
function ItemForm({ item, onSaved, onCancel }) {
  // "state" is data React watches: when it changes, the screen updates
  const [values, setValues] = useState(() =>
    Object.fromEntries(
      Object.keys(emptyItem).map((key) => [key, item?.[key] ?? emptyItem[key]])
    )
  );
  const [photo, setPhoto] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // One function handles every input: the input's "name" says which value changed
  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((old) => ({
      ...old,
      [name]: value,
      // A new region means the old zone no longer fits
      ...(name === "itemRegion" ? { itemCityZone: "" } : {}),
    }));
  };

  const zones = (regions[values.itemRegion] || []).map((z) => z.trim()).filter(Boolean);

  const handleSubmit = async (event) => {
    event.preventDefault(); // stop the browser from reloading the page
    setError("");
    setSaving(true);

    // FormData can carry both text and a file
    const data = new FormData();
    Object.entries(values).forEach(([key, value]) => data.append(key, value));
    if (photo) data.append("itemImage", photo);

    try {
      const response = await fetch(
        item ? `${API_URL}/items/${item._id}` : `${API_URL}/items`,
        { method: item ? "PUT" : "POST", body: data }
      );
      if (response.ok) return onSaved();
      const result = await response.json().catch(() => ({}));
      setError(result.error || "The item could not be saved");
    } catch {
      setError("Cannot reach the server");
    }
    setSaving(false);
  };

  // A small helper so each text box takes one line below
  const input = (name, label, extra = {}) => (
    <label>
      {label}
      <input name={name} value={values[name]} onChange={handleChange} {...extra} />
    </label>
  );

  return (
    <form className="item-form" onSubmit={handleSubmit}>
      <h2>{item ? "Edit item" : "Upload item"}</h2>

      <label>
        Photo (up to 2 MB){item && " - leave empty to keep the current one"}
        <input
          type="file"
          accept=".jpg,.jpeg,.png,.gif"
          required={!item}
          onChange={(e) => setPhoto(e.target.files[0])}
        />
      </label>

      {input("name", "Name", { required: true })}

      <label>
        Category
        <select name="itemType" value={values.itemType} onChange={handleChange} required>
          <option value="">Choose...</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>

      {input("brandName", "Brand")}
      {input("modelType", "Model")}
      {input("itemQuantity", "Quantity", { type: "number", min: 1 })}
      {input("itemEstimatedValue", "Estimated value (birr)")}
      {input("itemDurationOfUsage", "How long you used it")}

      <label>
        Defects
        <textarea name="itemDefects" value={values.itemDefects} onChange={handleChange} />
      </label>

      <label>
        Region
        <select name="itemRegion" value={values.itemRegion} onChange={handleChange} required>
          <option value="">Choose...</option>
          {Object.keys(regions).map((r) => <option key={r}>{r}</option>)}
        </select>
      </label>

      <label>
        City / Zone
        <select name="itemCityZone" value={values.itemCityZone} onChange={handleChange}>
          <option value="">Choose...</option>
          {zones.map((z) => <option key={z}>{z}</option>)}
        </select>
      </label>

      {input("itemSubcityWoreda", "Subcity / Woreda")}
      {input("itemSpecificArea", "Specific area")}

      <label>
        What would you accept in exchange?
        <textarea
          name="itemsWillingToAccept"
          value={values.itemsWillingToAccept}
          onChange={handleChange}
        />
      </label>

      {error && <p className="item-error">{error}</p>}

      <div className="item-buttons">
        <button type="submit" disabled={saving}>{saving ? "Saving..." : "Save"}</button>
        <button type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

export default ItemForm;
