import React from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSearch } from "@fortawesome/free-solid-svg-icons";
import "./SearchBar.css"; // we’ll create this CSS file next

export default function SearchBar({ value, onChange, placeholder = "Search movies or series..." }) {
    return (
        <div className="search-bar">
            <input
                type="text"
                placeholder={placeholder}
                value={value}
                onChange={onChange}
            />
            <FontAwesomeIcon icon={faSearch} className="search-icon" />
        </div>
    );
}
