import React, { useState } from 'react';
import { SIGN_DICTIONARY } from '../utils/signMapping';

export default function SignDictionaryModal({ isOpen, onClose, onSelectLetter }) {
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  if (!isOpen) return null;

  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

  const filteredLetters = alphabet.filter((char) => {
    const item = SIGN_DICTIONARY[char];
    if (!item) return false;
    const matchesFilter =
      filter === 'ALL' ||
      (filter === 'VOWELS' && item.category === 'Vowel') ||
      (filter === 'CONSONANTS' && item.category === 'Consonant');
    const matchesSearch =
      search === '' ||
      char.toLowerCase().includes(search.toLowerCase()) ||
      item.hint.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="dictionary-modal-content glass-panel"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="modal-header">
          <div className="modal-title-group">
            <span className="modal-icon">📖</span>
            <div>
              <h3 className="modal-title">A–Z Sign Language Chart</h3>
              <p className="modal-sub">
                Standard American & Indian Sign Language Fingerspelling Reference
              </p>
            </div>
          </div>
          <button className="modal-close-btn" onClick={onClose} title="Close">
            ✕
          </button>
        </div>

        {/* Filters & Search */}
        <div className="modal-toolbar">
          <div className="search-box-wrapper">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              className="styled-search-input"
              placeholder="Search letter or gesture hint..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button className="clear-search-btn" onClick={() => setSearch('')}>
                ✕
              </button>
            )}
          </div>

          <div className="filter-pills">
            {['ALL', 'VOWELS', 'CONSONANTS'].map((f) => (
              <button
                key={f}
                className={`filter-pill ${filter === f ? 'active' : ''}`}
                onClick={() => setFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Letters Grid */}
        <div className="dictionary-grid-scroll">
          {filteredLetters.map((char) => {
            const data = SIGN_DICTIONARY[char];
            return (
              <div
                key={char}
                className="dict-card"
                onClick={() => {
                  if (onSelectLetter) onSelectLetter(char);
                  onClose();
                }}
                title={`Click to use letter "${char}"`}
              >
                <div className="dict-card-top">
                  <span className="dict-letter">{char}</span>
                  <span className={`dict-category-tag ${data.category.toLowerCase()}`}>
                    {data.category}
                  </span>
                </div>

                <div className="dict-image-wrapper">
                  <img
                    src={data.image}
                    alt={`Sign for letter ${char}`}
                    className="dict-image"
                    loading="lazy"
                    onError={(e) => {
                      e.target.style.opacity = '0.5';
                    }}
                  />
                </div>

                <p className="dict-hint">{data.hint}</p>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="modal-footer">
          <span className="modal-footer-note">
            💡 Fingerspelling is used for spelling names, specific terms, and words without a dedicated sign.
          </span>
          <button className="btn btn-primary" onClick={onClose}>
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
