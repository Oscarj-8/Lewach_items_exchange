// The home page: header, search, the items, footer
import { useState } from "react";
import Home_page_header from "./Home_page_header";
import Search_menu from "./Search_menu";
import ItemGrid from "../Items/ItemGrid";
import Footer from "../LandingPage/Footer";

function FullHomepage() {
  // The page holds these because both the search bar and the list need them
  const [query, setQuery] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <div className="fullHomePage-root">
      <Home_page_header />
      <Search_menu
        // URLSearchParams turns {q: "tv"} into "q=tv"
        onSearch={(filters) => setQuery(new URLSearchParams(filters).toString())}
        onUploaded={() => setRefreshKey((n) => n + 1)}
      />
      <ItemGrid query={query} refreshKey={refreshKey} />
      <Footer />
    </div>
  );
}

export default FullHomepage;
