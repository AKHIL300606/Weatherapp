import { useState, useEffect } from "react";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Autocomplete from "@mui/material/Autocomplete";
import SearchIcon from "@mui/icons-material/Search";
import { getCitySuggestions } from "./weather";

function SearchBox({
  city,
  setCity,
  searchWeather,
  selectCity,
  loading,
}) {
  const [suggestions, setSuggestions] = useState([]);
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    if (query.trim().length < 3) {
      setSuggestions([]);
      setSearching(false);
      return;
    }

    const controller = new AbortController();

    const timer = setTimeout(async () => {
      setSearching(true);

      try {
        const data = await getCitySuggestions(
          query,
          controller.signal
        );

        if (!controller.signal.aborted) {
          setSuggestions(data);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setSuggestions([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setSearching(false);
        }
      }
    }, 500);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  return (
    <form className="search" onSubmit={searchWeather}>

      <Autocomplete
        freeSolo
        fullWidth
        value={null}
        inputValue={city}
        options={suggestions}
        loading={searching}
        filterOptions={(options) => options}

        getOptionLabel={(option) => {
          if (typeof option === "string") {
            return option;
          }

          return [
            option.name,
            option.state,
            option.country,
          ].filter(Boolean).join(", ");
        }}

        onInputChange={(event, value, reason) => {
          if (reason === "input" || reason === "clear") {
            setCity(value);
            setQuery(value);
            setSuggestions([]);
          }
        }}

        onChange={(event, value) => {
          if (value && typeof value !== "string") {
            setCity(value.name);
            setQuery("");
            setSuggestions([]);
            selectCity(value);
          }
        }}

        renderInput={(params) => (
          <TextField
            {...params}
            label="Enter city name"
            variant="outlined"
            placeholder="Search for a city"
            helperText={
              searching ? "Searching cities..." : ""
            }
            required
          />
        )}
      />

      <Button
        type="submit"
        variant="contained"
        startIcon={<SearchIcon />}
        disabled={loading}
      >
        Search
      </Button>

    </form>
  );
}

export default SearchBox;