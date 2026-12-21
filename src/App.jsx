import { useState, useEffect } from "react";
import IcdSearchForm from "./components/IcdSearchForm";
import IcdResultsList from "./components/IcdResultsList";
import useDebounce from "./hooks/useDebounce";
import "./App.css";
import EncounterShortlist from "./components/EncounterShortlist";

function App() {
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
        const url = `https://clinicaltables.nlm.nih.gov/api/icd10cm/v3/search?sf=code,name&terms=${encodeURIComponent(
          debouncedSearchText
        )}&maxList=25`;

        const response = await fetch(url, { signal: controller.signal });

        if (!response.ok) {
          throw new Error(`HTTP error: ${response.status}`);
        }

        const data = await response.json();
        // NLM Clinical Tables returns: [totalCount, codeArray, extraFields, [[code, description], ...]]
        const rawMatches = Array.isArray(data[3]) ? data[3] : [];

        const formattedResults = rawMatches.map(([code, description]) => ({
          code,
          description,
          category: getCategoryFromCode(code),
          billable: code.length >= 4
        }));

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

    // Cleanup: cancel pending request if a new keystroke arrives
    return () => {
      controller.abort();
    };
  }, [debouncedSearchText]);

  function handleSearchTextChange(newText) {
    setSearchText(newText);
  }

  // Form submit can either be a no-op or trigger an immediate search
  function handleSearchSubmit(e) {
    if (e && e.preventDefault) e.preventDefault();
  }

  const STORAGE_KEY = 'clinical-code-shortlist';

const [shortlist, setShortlist] = useState(() => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch (err) {
    console.error('Failed to load shortlist from localStorage:', err);
    return [];
  }
});

useEffect(() => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(shortlist));
  } catch (err) {
    console.error('Failed to save shortlist to localStorage:', err);
  }
}, [shortlist]);

const handleToggleShortlist = (item) => {
  setShortlist((prevShortlist) => {
    const exists = prevShortlist.some((i) => i.code === item.code);
    if (exists) {
      return prevShortlist.filter((i) => i.code !== item.code);
    } else {
      return [...prevShortlist, item];
    }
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
        <p>Search and verify ICD-10-CM diagnostic codes</p>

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

// Category lookup helper
function getCategoryFromCode(code) {
  if (!code) return "General";
  const prefix = code.charAt(0).toUpperCase();
  const chapterMap = {
    A: "Infectious Diseases",
    B: "Infectious Diseases",
    C: "Neoplasms",
    D: "Blood & Immune Disorders",
    E: "Endocrine & Metabolic",
    F: "Mental & Neurodevelopmental",
    G: "Nervous System",
    H: "Eye, Adnexa & Ear",
    I: "Circulatory System",
    J: "Respiratory System",
    K: "Digestive System",
    L: "Skin & Subcutaneous",
    M: "Musculoskeletal System",
    N: "Genitourinary System",
    O: "Pregnancy & Childbirth",
    P: "Perinatal Conditions",
    Q: "Congenital Malformations",
    R: "Symptoms & Clinical Findings",
    S: "Injury & Poisoning",
    T: "Injury & Poisoning",
    Z: "Factors Influencing Health Status"
  };
  return chapterMap[prefix] || "Clinical Diagnoses";
}

export default App;