import React from 'react';
import './FilterBar.css';

export default function FilterBar({ filters, onFilterChange }) {
  const handleChange = (key, value) => {
    const newFilters = { ...filters };
    if (value) {
      newFilters[key] = value;
    } else {
      delete newFilters[key];
    }
    onFilterChange(newFilters);
  };

  return (
    <div className="filter-bar">
      <label>
        <span>Genre</span>
        <select value={filters.genre || ''} onChange={(e) => handleChange('genre', e.target.value)}>
          <option value="">All Genres</option>
          <option value="Action">Action</option>
          <option value="Sci-Fi">Sci-Fi</option>
          <option value="Drama">Drama</option>
          <option value="Comedy">Comedy</option>
          <option value="Thriller">Thriller</option>
          <option value="Horror">Horror</option>
          <option value="Animation">Animation</option>
          <option value="Documentary">Documentary</option>
        </select>
      </label>
      <label>
        <span>Year</span>
        <select value={filters.year || ''} onChange={(e) => handleChange('year', e.target.value)}>
          <option value="">All Years</option>
          <option value="2025">2025</option>
          <option value="2024">2024</option>
        </select>
      </label>
      <label>
        <span>Period</span>
        <select value={filters.period || ''} onChange={(e) => handleChange('period', e.target.value)}>
          <option value="">All Periods</option>
          <option value="2025-Q2">2025 Q2</option>
          <option value="2025-Q1">2025 Q1</option>
          <option value="2024-Q4">2024 Q4</option>
        </select>
      </label>
    </div>
  );
}
