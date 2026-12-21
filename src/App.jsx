import { useState, useEffect } from "react";
import IcdSearchForm from "./components/IcdSearchForm";
import IcdResultsList from "./components/IcdResultsList";
import EncounterShortlist from "./components/EncounterShortlist";
import useDebounce from "./hooks/useDebounce";
import { searchClinicalCodes } from "./services/codeSearch";
import "./App.css";

const STORAGE_KEY = "clinical-code-shortlist";

function App() {
  const [codeSet, setCodeSet] = useState("icd10cm");
  const [searchText, setSearchText] = useState("");
  const [results, setResults] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Debounce the input text by 350ms
  const debouncedSearchText = useDebounce(searchText.trim(), 350);

  useEffect(() => {
    // If the input is cleared, clear out results and don't query the API
    if (!debouncedSearchText) {
      setResults([]);
      setIsLoading(false);
      setError(null);
      return;
    }

    // Set up an AbortController so stale inflight requests get canceled
    const controller = new AbortController();

    async function fetchResults() {
      setIsLoading(true);
      setError(null);

      try {
        const formattedResults = await searchClinicalCodes({
          codeSet,
          terms: debouncedSearchText,
          signal: controller.signal,
        });
        setResults(formattedResults);
      } catch (err) {
        // Ignore errors caused by canceling previous keystroke queries
        if (err.name === "AbortError") return;

        console.error("Fetch failed:", err);
        setError(err.message || "Something went wrong");
        setResults([]);
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    fetchResults();

    // Cleanup: cancel pending request if a new keystroke or tab switch arrives
    return () => {
      controller.abort();
    };
  }, [debouncedSearchText, codeSet]);

  function handleSearchTextChange(newText) {
    setSearchText(newText);
  }

  // Form submit can either be a no-op or trigger an immediate search
  function handleSearchSubmit(e) {
    if (e && e.preventDefault) e.preventDefault();
  }

  const [shortlist, setShortlist] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch (err) {
      console.error("Failed to load shortlist from localStorage:", err);
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(shortlist));
    } catch (err) {
      console.error("Failed to save shortlist to localStorage:", err);
    }
  }, [shortlist]);

  const handleToggleShortlist = (item) => {
    setShortlist((prevShortlist) => {
      const exists = prevShortlist.some((i) => i.code === item.code);
      if (exists) {
        return prevShortlist.filter((i) => i.code !== item.code);
      }
      return [...prevShortlist, item];
    });
  };

  const handleRemoveFromShortlist = (code) => {
    setShortlist((prevShortlist) => prevShortlist.filter((i) => i.code !== code));
  };

  const handleClearShortlist = () => {
    setShortlist([]);
  };

  return (
    <div className="app">
      <div className="app-card">
        <h1>Clinical Code Explorer</h1>
        <p>Search and verify ICD-10-CM and HCPCS Level II codes</p>

        <div className="code-set-tabs" role="tablist" aria-label="Code set">
          <button
            type="button"
            role="tab"
            aria-selected={codeSet === "icd10cm"}
            className={`tab-btn ${codeSet === "icd10cm" ? "active" : ""}`}
            onClick={() => setCodeSet("icd10cm")}
          >
            ICD-10-CM
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={codeSet === "hcpcs"}
            className={`tab-btn ${codeSet === "hcpcs" ? "active" : ""}`}
            onClick={() => setCodeSet("hcpcs")}
          >
            HCPCS Level II
          </button>
        </div>

        <IcdSearchForm
          searchText={searchText}
          onSearchTextChange={handleSearchTextChange}
          onSubmit={handleSearchSubmit}
        />

        <EncounterShortlist
          items={shortlist}
          onRemove={handleRemoveFromShortlist}
          onClear={handleClearShortlist}
        />

        <IcdResultsList
          codeset={codeSet}
          results={results}
          submittedQuery={debouncedSearchText}
          isLoading={isLoading}
          error={error}
          shortlist={shortlist}
          onToggleShortlist={handleToggleShortlist}
        />
      </div>
    </div>
  );
}

export default App;
