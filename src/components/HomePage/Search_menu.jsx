// Search box, category and region filters, and the upload button
import { useState } from "react";
import { FaSearch } from "react-icons/fa";
import categories from "../../shared/categories";
import regions from "../LoginPage/Regions";
import Upload from "./Upload";

function Search_menu({ onSearch, onUploaded }) {
  const [filters, setFilters] = useState({ q: "", category: "", region: "" });

  const handleChange = (event) => {
    const next = { ...filters, [event.target.name]: event.target.value };
    setFilters(next);
    // Dropdowns search at once; typed text waits for Search or Enter
    if (event.target.name !== "q") onSearch(next);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onSearch(filters);
  };

  return (
    <div className="search-menu">
      <form className="search-section" onSubmit={handleSubmit}>
        <input
          type="text"
          className="search-bar"
          placeholder="Search by name, brand or model"
          name="q"
          value={filters.q}
          onChange={handleChange}
        />
        <select name="category" value={filters.category} onChange={handleChange}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select name="region" value={filters.region} onChange={handleChange}>
          <option value="">All regions</option>
          {Object.keys(regions).map((r) => <option key={r}>{r}</option>)}
        </select>
        <button className="search-btn" type="submit">
          <FaSearch /> Search
        </button>
      </form>
      <Upload onSaved={onUploaded} />
    </div>
  );
}

export default Search_menu;
