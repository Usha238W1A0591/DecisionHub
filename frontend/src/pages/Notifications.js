import React, { useEffect, useState } from 'react';
import { notificationAPI } from '../services/api';

const QUOTES = [
  { text: "The art of communication is the language of leadership.", author: "James Humes" },
  { text: "Coming together is a beginning, staying together is progress, and working together is success.", author: "Henry Ford" },
  { text: "Alone we can do so little; together we can do so much.", author: "Helen Keller" },
  { text: "Great things in business are never done by one person. They're done by a team of people.", author: "Steve Jobs" },
  { text: "In teamwork, silence isn't golden, it's deadly.", author: "Mark Sanborn" },
  { text: "Collaboration allows us to know more than we are capable of knowing by ourselves.", author: "Paul Solarz" },
];

function formatTime(dt) {
  if (!dt) return '';
  const d = new Date(dt);
  const now = new Date();
  const diff = Math.floor((now - d) / 1000);
  if (diff < 60) return 'Just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return d.toLocaleDateString();
}

const ICONS = {
  default: '🔔',
  vote:    '🗳️',
  team:    '👥',
  poll:    '📊',
  join:    '🤝',
  update:  '📝',
};

function getIcon(msg) {
  if (!msg) return ICONS.default;
  const m = msg.toLowerCase();
  if (m.includes('vote') || m.includes('voted'))  return ICONS.vote;
  if (m.includes('team'))                          return ICONS.team;
  if (m.includes('poll'))                          return ICONS.poll;
  if (m.includes('join') || m.includes('joined'))  return ICONS.join;
  if (m.includes('update') || m.includes('edit'))  return ICONS.update;
  return ICONS.default;
}

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading]             = useState(true);
  const [visible, setVisible]             = useState([]);
  const [quoteIdx]                        = useState(() => Math.floor(Math.random() * QUOTES.length));
  const [quoteVisible, setQuoteVisible]   = useState(false);
  const [bellAnim, setBellAnim]           = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const r = await notificationAPI.getAll();
      setNotifications(r.data || []);
      // stagger each item into view
      (r.data || []).forEach((_, i) => {
        setTimeout(() => setVisible(v => [...v, i]), 120 * i);
      });
    } catch {
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // quote fade-in
    setTimeout(() => setQuoteVisible(true), 200);
    // bell ring
    setTimeout(() => setBellAnim(true), 400);
    setTimeout(() => setBellAnim(false), 1600);
    load();
  }, []);

  const markRead = async (id) => {
    await notificationAPI.markRead(id);
    setNotifications(prev =>
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    );
  };

  const markAllRead = async () => {
    const unread = notifications.filter(n => !n.read);
    await Promise.all(unread.map(n => notificationAPI.markRead(n.id)));
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const unreadCount = notifications.filter(n => !n.read).length;
  const quote = QUOTES[quoteIdx];

  return (
    <div style={{ position: 'relative' }}>

      {/* Keyframes injected via style tag */}
      <style>{`
        @keyframes bellRing {
          0%   { transform: rotate(0deg); }
          15%  { transform: rotate(20deg); }
          30%  { transform: rotate(-18deg); }
          45%  { transform: rotate(14deg); }
          60%  { transform: rotate(-10deg); }
          75%  { transform: rotate(6deg); }
          90%  { transform: rotate(-3deg); }
          100% { transform: rotate(0deg); }
        }
        @keyframes fadeSlideDown {
          from { opacity: 0; transform: translateY(-16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(99,102,241,0.4); }
          50%       { box-shadow: 0 0 0 8px rgba(99,102,241,0); }
        }
        @keyframes shimmer {
          0%   { background-position: -400px 0; }
          100% { background-position: 400px 0; }
        }
        .notif-item:hover {
          transform: translateX(4px) !important;
          border-color: #6366f1 !important;
        }
      `}</style>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span style={{
            fontSize: 36,
            display: 'inline-block',
            animation: bellAnim ? 'bellRing 1.2s ease' : 'none',
            transformOrigin: 'top center',
          }}>🔔</span>
          <div>
            <h1 style={{ fontSize: 26, fontWeight: 700, color: '#e2e8f0', margin: 0 }}>
              Notifications
              {unreadCount > 0 && (
                <span style={{
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                  background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
                  color: 'white', borderRadius: 20, fontSize: 12, fontWeight: 700,
                  minWidth: 22, height: 22, padding: '0 6px', marginLeft: 10,
                  animation: 'pulse 2s infinite',
                }}>{unreadCount}</span>
              )}
            </h1>
            <p style={{ color: '#64748b', fontSize: 13, margin: 0, marginTop: 2 }}>
              {unreadCount > 0 ? `You have ${unreadCount} unread notification${unreadCount > 1 ? 's' : ''}` : 'You\'re all caught up!'}
            </p>
          </div>
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllRead} style={{
            background: 'rgba(99,102,241,0.1)', border: '1px solid #6366f1',
            color: '#a5b4fc', padding: '8px 16px', borderRadius: 8,
            fontSize: 13, cursor: 'pointer', fontWeight: 500,
            transition: 'all 0.2s',
          }}>
            ✓ Mark all read
          </button>
        )}
      </div>

      {/* Quote banner */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(99,102,241,0.12), rgba(139,92,246,0.12))',
        border: '1px solid rgba(99,102,241,0.25)',
        borderRadius: 12, padding: '18px 24px', marginBottom: 28, marginTop: 20,
        opacity: quoteVisible ? 1 : 0,
        transform: quoteVisible ? 'translateY(0)' : 'translateY(-16px)',
        transition: 'opacity 0.6s ease, transform 0.6s ease',
      }}>
        <div style={{ fontSize: 22, marginBottom: 6 }}>💬</div>
        <div style={{ color: '#c7d2fe', fontSize: 15, fontStyle: 'italic', lineHeight: 1.6 }}>
          "{quote.text}"
        </div>
        <div style={{ color: '#6366f1', fontSize: 13, marginTop: 8, fontWeight: 600 }}>
          — {quote.author}
        </div>
      </div>

      {/* Loading skeleton */}
      {loading && (
        <div>
          {[1, 2, 3].map(i => (
            <div key={i} style={{
              height: 72, borderRadius: 10, marginBottom: 12,
              background: 'linear-gradient(90deg, #1a1a2e 25%, #2d2d4e 50%, #1a1a2e 75%)',
              backgroundSize: '400px 100%',
              animation: 'shimmer 1.4s infinite linear',
            }} />
          ))}
        </div>
      )}

      {/* Empty state */}
      {!loading && notifications.length === 0 && (
        <div style={{
          textAlign: 'center', padding: '60px 20px',
          animation: 'fadeSlideUp 0.5s ease',
        }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>🎉</div>
          <div style={{ color: '#e2e8f0', fontSize: 18, fontWeight: 600, marginBottom: 8 }}>
            You're all caught up!
          </div>
          <div style={{ color: '#64748b', fontSize: 14 }}>
            No notifications yet. Activity from polls, teams, and communities will appear here.
          </div>
        </div>
      )}

      {/* Notification list */}
      {!loading && notifications.map((n, i) => (
        <div
          key={n.id}
          className="notif-item"
          style={{
            background: n.read ? '#1a1a2e' : 'rgba(99,102,241,0.08)',
            border: `1px solid ${n.read ? '#2d2d4e' : 'rgba(99,102,241,0.5)'}`,
            borderRadius: 10, padding: '16px 20px', marginBottom: 12,
            display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12,
            opacity: visible.includes(i) ? 1 : 0,
            transform: visible.includes(i) ? 'translateY(0)' : 'translateY(16px)',
            transition: 'opacity 0.35s ease, transform 0.35s ease, border-color 0.2s, box-shadow 0.2s',
            cursor: 'default',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, flex: 1 }}>
            {/* Icon bubble */}
            <div style={{
              width: 40, height: 40, borderRadius: '50%', flexShrink: 0,
              background: n.read ? 'rgba(100,116,139,0.15)' : 'rgba(99,102,241,0.15)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 18,
            }}>
              {getIcon(n.message)}
            </div>

            <div style={{ flex: 1 }}>
              <div style={{ color: '#e2e8f0', fontSize: 14, lineHeight: 1.5 }}>{n.message}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                <span style={{ color: '#64748b', fontSize: 12 }}>{formatTime(n.createdAt)}</span>
                {!n.read && (
                  <span style={{
                    width: 6, height: 6, borderRadius: '50%',
                    background: '#6366f1', display: 'inline-block',
                    animation: 'pulse 2s infinite',
                  }} />
                )}
              </div>
            </div>
          </div>

          {!n.read && (
            <button
              onClick={() => markRead(n.id)}
              style={{
                background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.4)',
                color: '#a5b4fc', padding: '6px 14px', borderRadius: 6,
                fontSize: 12, cursor: 'pointer', flexShrink: 0,
                transition: 'all 0.2s', fontWeight: 500,
              }}
              onMouseEnter={e => { e.target.style.background = 'rgba(99,102,241,0.25)'; }}
              onMouseLeave={e => { e.target.style.background = 'rgba(99,102,241,0.1)'; }}
            >
              Mark read
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
