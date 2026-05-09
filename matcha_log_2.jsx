import React, { useState, useEffect, useRef } from 'react';

export default function MatchaLog() {
  const [tins, setTins] = useState([]);
  const [name, setName] = useState('');
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('rating-desc');
  const [sortOpen, setSortOpen] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [loading, setLoading] = useState(true);
  const sortRef = useRef(null);

  useEffect(() => {
    (async () => {
      try {
        const result = await window.storage.get('matcha-tins');
        if (result?.value) setTins(JSON.parse(result.value));
      } catch (e) {} finally {
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => {
    if (loading) return;
    (async () => {
      try {
        await window.storage.set('matcha-tins', JSON.stringify(tins));
      } catch (e) { console.error(e); }
    })();
  }, [tins, loading]);

  useEffect(() => {
    const handler = (e) => {
      if (sortRef.current && !sortRef.current.contains(e.target)) {
        setSortOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const addTin = () => {
    if (!name.trim() || rating === 0) return;
    setTins([...tins, {
      id: Date.now(),
      name: name.trim(),
      rating,
      addedAt: new Date().toISOString(),
    }]);
    setName('');
    setRating(0);
    setShowAdd(false);
  };

  const deleteTin = (id) => setTins(tins.filter((t) => t.id !== id));

  const filtered = tins.filter((t) =>
    t.name.toLowerCase().includes(search.toLowerCase())
  );

  const sorted = [...filtered].sort((a, b) => {
    switch (sortBy) {
      case 'rating-desc': return b.rating - a.rating;
      case 'rating-asc': return a.rating - b.rating;
      case 'name-asc': return a.name.localeCompare(b.name);
      case 'name-desc': return b.name.localeCompare(a.name);
      case 'newest': return new Date(b.addedAt) - new Date(a.addedAt);
      case 'oldest': return new Date(a.addedAt) - new Date(b.addedAt);
      default: return 0;
    }
  });

  const sortLabels = {
    'rating-desc': 'RATING',
    'rating-asc': 'RATING ↑',
    'name-asc': 'NAME A–Z',
    'name-desc': 'NAME Z–A',
    'newest': 'NEWEST',
    'oldest': 'OLDEST',
  };

  const avg = tins.length > 0
    ? (tins.reduce((s, t) => s + t.rating, 0) / tins.length).toFixed(1)
    : '—';

  const formatDate = (iso) => {
    const d = new Date(iso);
    return d.toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric',
    }).toUpperCase();
  };

  const C = {
    surface: '#f7fce3',
    surfaceContainer: '#ecf0d8',
    surfaceContainerHigh: '#e6ebd2',
    surfaceContainerLow: '#f2f6dd',
    primary: '#173416',
    primaryContainer: '#2d4b2a',
    onSurface: '#191d0e',
    onSurfaceVariant: '#434840',
    outline: '#73796f',
    outlineVariant: '#c3c8bd',
    white: '#ffffff',
  };

  const Star = ({ filled, size = 18, onClick, onMouseEnter, onMouseLeave }) => (
    <svg
      width={size} height={size} viewBox="0 0 24 24"
      fill={filled ? C.primary : 'none'}
      stroke={filled ? C.primary : C.outline}
      strokeWidth="1.5" strokeLinejoin="round"
      onClick={onClick} onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave}
      style={{ cursor: onClick ? 'pointer' : 'default', transition: 'all 0.15s' }}
    >
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
    </svg>
  );

  return (
    <div style={{
      minHeight: '100vh',
      background: C.surface,
      fontFamily: '"Hanken Grotesk", system-ui, sans-serif',
      color: C.onSurface,
      position: 'relative',
      paddingBottom: '120px',
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400..800;1,400..800&family=Hanken+Grotesk:ital,wght@0,100..900;1,100..900&display=swap');
        .serif { font-family: 'EB Garamond', Georgia, serif; }
        .card-fade { animation: fadeUp 0.4s ease-out backwards; }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .fab { transition: transform 0.2s ease, box-shadow 0.2s ease; }
        .fab:hover { transform: scale(1.05); box-shadow: 0 8px 24px rgba(23, 52, 22, 0.3); }
        .modal-backdrop { animation: fadeIn 0.2s ease-out; }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        .modal-panel { animation: slideUp 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
        @keyframes slideUp {
          from { transform: translateY(20px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        .menu-btn { opacity: 0.4; transition: opacity 0.2s; }
        .card:hover .menu-btn { opacity: 1; }
      `}</style>

      <div style={{ maxWidth: '480px', margin: '0 auto', padding: '0 20px' }}>
        <header style={{
          paddingTop: '20px', paddingBottom: '8px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M12 2C7 2 3 7 3 12c0 5 4 10 9 10 0-5-3-9-3-9s5-1 9-5c-2-4-4-6-6-6z"
                stroke={C.primary} strokeWidth="1.5" strokeLinejoin="round" />
            </svg>
            <h1 className="serif" style={{ fontSize: '24px', fontWeight: 500, color: C.primary, margin: 0 }}>
              Matcha Log
            </h1>
          </div>
          <div style={{
            width: '28px', height: '28px', borderRadius: '50%',
            border: `1.5px solid ${C.primary}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill={C.primary}>
              <circle cx="12" cy="8" r="4" />
              <path d="M12 14c-4 0-8 2-8 6v2h16v-2c0-4-4-6-8-6z" />
            </svg>
          </div>
        </header>

        <div style={{ marginTop: '24px', marginBottom: '16px' }}>
          <h2 className="serif" style={{
            fontSize: '44px', fontWeight: 500, color: C.primary,
            margin: 0, lineHeight: 1.05, letterSpacing: '-0.01em',
          }}>
            My Collection
          </h2>
          <p style={{
            marginTop: '12px', fontSize: '15px',
            color: C.onSurfaceVariant, lineHeight: 1.5,
          }}>
            A curated library of your ceremonial journeys, archived for mindful reflection.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '12px', marginTop: '20px' }}>
          {[
            { label: 'TOTAL TINS', value: tins.length },
            { label: 'AVG RATING', value: avg },
          ].map((stat) => (
            <div key={stat.label} style={{
              flex: 1, background: C.surfaceContainer,
              borderRadius: '16px', padding: '16px', textAlign: 'center',
            }}>
              <div style={{
                fontSize: '11px', letterSpacing: '0.12em',
                color: C.onSurfaceVariant, fontWeight: 600,
              }}>{stat.label}</div>
              <div className="serif" style={{
                fontSize: '28px', color: C.primary,
                marginTop: '4px', fontWeight: 500,
              }}>{stat.value}</div>
            </div>
          ))}
        </div>

        <div style={{
          marginTop: '24px',
          background: C.surfaceContainerLow,
          border: `1px solid ${C.outlineVariant}`,
          borderRadius: '14px',
          padding: '14px 16px',
          display: 'flex', alignItems: 'center', gap: '12px',
        }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={C.outline} strokeWidth="2">
            <circle cx="11" cy="11" r="7" />
            <path d="M21 21l-4.35-4.35" />
          </svg>
          <input
            type="text"
            placeholder="Search your collection..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              background: 'transparent', border: 'none', outline: 'none',
              width: '100%', fontFamily: 'inherit',
              fontSize: '15px', color: C.onSurface,
            }}
          />
        </div>

        <div style={{
          marginTop: '16px', marginBottom: '12px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <span style={{
            fontSize: '12px', letterSpacing: '0.12em',
            color: C.onSurfaceVariant, fontWeight: 600,
          }}>
            {filtered.length} ITEM{filtered.length !== 1 ? 'S' : ''} FOUND
          </span>

          <div ref={sortRef} style={{ position: 'relative' }}>
            <button
              onClick={() => setSortOpen(!sortOpen)}
              style={{
                background: C.surfaceContainer, border: 'none',
                borderRadius: '20px', padding: '8px 14px',
                fontSize: '11px', letterSpacing: '0.1em',
                fontWeight: 600, color: C.primary, cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: '6px',
                fontFamily: 'inherit',
              }}
            >
              SORT BY: {sortLabels[sortBy]}
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={C.primary} strokeWidth="2.5">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>
            {sortOpen && (
              <div style={{
                position: 'absolute', top: 'calc(100% + 6px)', right: 0,
                background: C.white, borderRadius: '12px',
                boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
                border: `1px solid ${C.outlineVariant}`,
                zIndex: 10, minWidth: '160px', overflow: 'hidden',
              }}>
                {Object.entries(sortLabels).map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => { setSortBy(key); setSortOpen(false); }}
                    style={{
                      display: 'block', width: '100%', padding: '10px 14px',
                      textAlign: 'left',
                      background: sortBy === key ? C.surfaceContainerLow : 'transparent',
                      border: 'none', fontSize: '12px',
                      letterSpacing: '0.08em', fontWeight: 600,
                      color: C.primary, cursor: 'pointer',
                      fontFamily: 'inherit',
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {loading ? (
          <div style={{
            textAlign: 'center', padding: '48px 0',
            color: C.onSurfaceVariant, fontSize: '12px',
            letterSpacing: '0.15em',
          }}>STEEPING...</div>
        ) : sorted.length === 0 ? (
          <div style={{
            textAlign: 'center', padding: '48px 24px',
            background: C.surfaceContainerLow, borderRadius: '16px',
            border: `1px dashed ${C.outlineVariant}`,
          }}>
            <p className="serif" style={{
              fontSize: '20px', fontStyle: 'italic',
              color: C.primary, margin: 0,
            }}>
              {search ? 'No matches found.' : 'Your collection awaits its first tin.'}
            </p>
            {!search && (
              <p style={{
                marginTop: '8px', fontSize: '12px',
                letterSpacing: '0.12em', color: C.onSurfaceVariant,
                fontWeight: 600,
              }}>TAP + TO BEGIN</p>
            )}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {sorted.map((tin, idx) => (
              <div
                key={tin.id}
                className="card card-fade"
                style={{
                  background: C.white, borderRadius: '16px',
                  padding: '14px', display: 'flex',
                  alignItems: 'center', gap: '14px',
                  animationDelay: `${idx * 30}ms`,
                  boxShadow: '0 1px 2px rgba(0,0,0,0.04)',
                }}
              >
                <div style={{
                  width: '72px', height: '72px',
                  borderRadius: '10px', flexShrink: 0,
                  background: `linear-gradient(135deg, hsl(${(tin.id % 60) + 80}, 25%, 30%) 0%, hsl(${(tin.id % 60) + 80}, 30%, 20%) 100%)`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  position: 'relative', overflow: 'hidden',
                }}>
                  <div style={{
                    width: '36px', height: '44px',
                    background: `linear-gradient(180deg, hsl(${(tin.id % 60) + 80}, 35%, 45%) 0%, hsl(${(tin.id % 60) + 80}, 30%, 35%) 100%)`,
                    borderRadius: '4px', position: 'relative',
                    boxShadow: '2px 4px 8px rgba(0,0,0,0.3)',
                  }}>
                    <div style={{
                      position: 'absolute', top: '-3px', left: '-2px', right: '-2px',
                      height: '6px',
                      background: `hsl(${(tin.id % 60) + 80}, 25%, 25%)`,
                      borderRadius: '3px 3px 0 0',
                    }} />
                    <div style={{
                      position: 'absolute', top: '14px', left: '50%',
                      transform: 'translateX(-50%)',
                      width: '14px', height: '14px',
                      borderRadius: '50%',
                      border: `1px solid rgba(255,255,255,0.5)`,
                    }} />
                  </div>
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontSize: '16px', fontWeight: 600, color: C.primary,
                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                  }}>{tin.name}</div>
                  <div style={{
                    fontSize: '10px', letterSpacing: '0.12em',
                    color: C.onSurfaceVariant, fontWeight: 600, marginTop: '4px',
                  }}>ADDED {formatDate(tin.addedAt)}</div>
                  <div style={{ display: 'flex', gap: '2px', marginTop: '8px' }}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star key={n} filled={n <= tin.rating} size={16} />
                    ))}
                  </div>
                </div>

                <button
                  className="menu-btn"
                  onClick={() => {
                    if (window.confirm(`Remove "${tin.name}" from your collection?`)) {
                      deleteTin(tin.id);
                    }
                  }}
                  style={{
                    background: 'transparent', border: 'none',
                    cursor: 'pointer', padding: '8px',
                    color: C.onSurfaceVariant,
                  }}
                  aria-label="Tin options"
                >
                  <svg width="4" height="16" viewBox="0 0 4 16" fill="currentColor">
                    <circle cx="2" cy="2" r="2" />
                    <circle cx="2" cy="8" r="2" />
                    <circle cx="2" cy="14" r="2" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <button
        className="fab"
        onClick={() => setShowAdd(true)}
        style={{
          position: 'fixed', bottom: '96px',
          left: '50%', transform: 'translateX(180px)',
          width: '56px', height: '56px', borderRadius: '50%',
          background: C.primary, color: C.white,
          border: 'none', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 4px 12px rgba(23, 52, 22, 0.25)',
          zIndex: 20,
        }}
        aria-label="Add new tin"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
          <path d="M12 5v14M5 12h14" />
        </svg>
      </button>

      <nav style={{
        position: 'fixed', bottom: 0, left: 0, right: 0,
        background: C.surfaceContainerHigh,
        padding: '12px 20px 20px',
        display: 'flex', justifyContent: 'space-around', alignItems: 'center',
        zIndex: 10,
      }}>
        <NavItem icon="rituals" label="RITUALS" />
        <NavItem icon="collection" label="COLLECTION" active />
        <NavItem icon="journal" label="JOURNAL" />
      </nav>

      {showAdd && (
        <div
          className="modal-backdrop"
          onClick={() => setShowAdd(false)}
          style={{
            position: 'fixed', inset: 0,
            background: 'rgba(25, 29, 14, 0.4)',
            backdropFilter: 'blur(4px)',
            zIndex: 50,
            display: 'flex', alignItems: 'flex-end', justifyContent: 'center',
          }}
        >
          <div
            className="modal-panel"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%', maxWidth: '480px',
              background: C.surface,
              borderRadius: '24px 24px 0 0',
              padding: '28px 24px 32px',
            }}
          >
            <div style={{
              width: '36px', height: '4px',
              background: C.outlineVariant, borderRadius: '2px',
              margin: '0 auto 20px',
            }} />
            <h2 className="serif" style={{
              fontSize: '28px', color: C.primary,
              margin: 0, fontWeight: 500,
            }}>New Collection Entry</h2>
            <p style={{
              fontSize: '14px', fontStyle: 'italic',
              color: C.onSurfaceVariant,
              marginTop: '6px', marginBottom: '24px',
            }}>
              Document the unique character of your latest whisking experience.
            </p>

            <label style={{
              fontSize: '11px', letterSpacing: '0.14em',
              color: C.onSurfaceVariant, fontWeight: 600,
              display: 'block',
            }}>MATCHA NAME</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addTin()}
              placeholder="e.g. Ceremonial Kiku"
              autoFocus
              style={{
                width: '100%', background: 'transparent',
                border: 'none', borderBottom: `1px solid ${C.outlineVariant}`,
                padding: '12px 0', fontSize: '16px',
                color: C.onSurface, outline: 'none',
                fontFamily: 'inherit', marginBottom: '24px',
              }}
            />

            <div style={{
              background: C.surfaceContainer,
              borderRadius: '16px', padding: '20px',
              textAlign: 'center',
            }}>
              <div style={{
                fontSize: '11px', letterSpacing: '0.14em',
                color: C.onSurfaceVariant, fontWeight: 600,
                marginBottom: '12px',
              }}>RITUAL QUALITY RATING</div>
              <div style={{ display: 'flex', justifyContent: 'center', gap: '8px' }}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    filled={n <= (hoverRating || rating)}
                    size={32}
                    onClick={() => setRating(n)}
                    onMouseEnter={() => setHoverRating(n)}
                    onMouseLeave={() => setHoverRating(0)}
                  />
                ))}
              </div>
            </div>

            <button
              onClick={addTin}
              disabled={!name.trim() || rating === 0}
              style={{
                width: '100%', marginTop: '24px',
                padding: '16px',
                background: !name.trim() || rating === 0 ? C.outlineVariant : C.primary,
                color: C.white, border: 'none',
                borderRadius: '24px',
                fontSize: '15px', fontWeight: 600,
                cursor: !name.trim() || rating === 0 ? 'not-allowed' : 'pointer',
                fontFamily: 'inherit', transition: 'all 0.2s',
              }}
            >
              Save Entry
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function NavItem({ icon, label, active }) {
  const C = {
    primary: '#173416',
    primaryContainer: '#2d4b2a',
    onSurfaceVariant: '#434840',
    white: '#ffffff',
  };

  const Icon = () => {
    if (icon === 'rituals') {
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M4 8h12v6a4 4 0 01-4 4H8a4 4 0 01-4-4V8z" />
          <path d="M16 10h2a2 2 0 010 4h-2" />
          <path d="M7 4v2M10 4v2M13 4v2" />
        </svg>
      );
    }
    if (icon === 'collection') {
      return (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M3 9h18" />
        </svg>
      );
    }
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M5 4h11l3 3v13a1 1 0 01-1 1H5a1 1 0 01-1-1V5a1 1 0 011-1z" />
        <path d="M16 4v3h3" />
        <path d="M9 13l3-3 3 3" />
      </svg>
    );
  };

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px',
      padding: active ? '6px 18px' : '6px 12px',
      background: active ? C.primaryContainer : 'transparent',
      borderRadius: '20px',
      color: active ? C.white : C.onSurfaceVariant,
      cursor: 'default',
      transition: 'all 0.2s',
    }}>
      <Icon />
      <span style={{ fontSize: '10px', letterSpacing: '0.12em', fontWeight: 600 }}>
        {label}
      </span>
    </div>
  );
}
