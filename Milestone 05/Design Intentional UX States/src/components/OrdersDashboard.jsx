//  YOUR FOUR TASKS
//
//  LOADING STATE (while data is being fetched)
//
//  SUCCESS STATE (data loaded, orders present)
//
//  EMPTY STATE (data loaded, but zero orders returned)
//
//  ERROR STATE (the API call failed)
//
//   HOW TO TEST EACH STATE
//
//  Open src/mockApi.js and change the SIMULATE constant:
//    'loading'  → tests your loading state (hangs forever)
//    'success'  → tests your success state (8 orders returned)
//    'empty'    → tests your empty state   (0 orders returned)
//    'error'    → tests your error state   (API throws error)

import { useState, useEffect, useMemo } from 'react'
import { fetchOrders } from '../mockApi'

const STATUS_CONFIG = {
  Delivered:  { color: '#10b981', bg: 'rgba(16,185,129,0.12)',  dot: '#10b981' },
  Shipped:    { color: '#3b82f6', bg: 'rgba(59,130,246,0.12)',  dot: '#3b82f6' },
  Processing: { color: '#f59e0b', bg: 'rgba(245,158,11,0.12)', dot: '#f59e0b' },
  Pending:    { color: '#8b5cf6', bg: 'rgba(139,92,246,0.12)', dot: '#8b5cf6' },
  Cancelled:  { color: '#ef4444', bg: 'rgba(239,68,68,0.12)',  dot: '#ef4444' },
}

const PRIORITY_MAP = {
  urgent:   { label: 'Urgent', color: '#b45309', bg: 'rgba(245,158,11,0.12)' },
  high:     { label: 'High value', color: '#be123c', bg: 'rgba(190,18,60,0.12)' },
  standard: { label: 'Standard', color: '#4b5563', bg: 'rgba(148,163,184,0.12)' },
}

function getPriority(order) {
  if (order.status === 'Pending' || order.status === 'Processing') return PRIORITY_MAP.urgent
  if (order.amount >= 20000) return PRIORITY_MAP.high
  return PRIORITY_MAP.standard
}

function SkeletonRow() {
  return (
    <tr>
      {[80, 180, 240, 110, 120, 100, 100].map((width, index) => (
        <td key={index} style={{ padding: '16px 20px' }}>
          <div style={{
            width,
            height: 14,
            borderRadius: 6,
            background: 'linear-gradient(90deg, var(--surface-2) 25%, var(--border) 50%, var(--surface-2) 75%)',
            backgroundSize: '200% 100%',
            animation: 'shimmer 1.4s infinite',
          }} />
        </td>
      ))}
    </tr>
  )
}

function OrderRow({ order }) {
  const status = STATUS_CONFIG[order.status] || STATUS_CONFIG.Pending
  const priority = getPriority(order)

  return (
    <tr style={{ borderBottom: '1px solid var(--border-subtle)', transition: 'background 0.15s' }}
      onMouseEnter={e => e.currentTarget.style.background = 'var(--surface-2)'}
      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
      <td style={{ padding: '15px 20px', fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--accent)', fontWeight: 500 }}>{order.id}</td>
      <td style={{ padding: '15px 20px', color: 'var(--text-primary)', fontWeight: 500 }}>{order.customer}</td>
      <td style={{ padding: '15px 20px', color: 'var(--text-secondary)', maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{order.product}</td>
      <td style={{ padding: '15px 20px', fontWeight: 600, color: 'var(--text-primary)', fontFamily: 'var(--mono)', fontSize: 13 }}>₹{order.amount.toLocaleString()}</td>
      <td style={{ padding: '15px 20px' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, background: status.bg, color: status.color, padding: '5px 11px', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: status.dot }} />
          {order.status}
        </span>
      </td>
      <td style={{ padding: '15px 20px' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', padding: '5px 11px', borderRadius: 20, background: priority.bg, color: priority.color, fontSize: 12, fontWeight: 600 }}>
          {priority.label}
        </span>
      </td>
      <td style={{ padding: '15px 20px', color: 'var(--text-muted)', fontSize: 13 }}>{order.date}</td>
    </tr>
  )
}

function ErrorState({ message, onRetry }) {
  const status = message?.match(/503|server unavailable|server returned/i)
  const network = message?.match(/network|failed to fetch|offline/i)
  const expired = message?.match(/session|expired|401|403|permission/i)

  let heading = 'Unable to load orders'
  let body = 'Please try again in a moment.'

  if (network) {
    heading = 'Unable to connect'
    body = 'Check your internet connection and retry when you are back online.'
  } else if (expired) {
    heading = 'Permission denied'
    body = "You don't have permission to view these orders. Contact support if this should be changed."
  } else if (status) {
    heading = 'Orders service is temporarily unavailable'
    body = 'The order service is taking a break. Retry in a few seconds or check system status.'
  } else {
    body = 'Order data could not be displayed right now. Retry or contact support if the issue persists.'
  }

  return (
    <tr>
      <td colSpan={7}>
        <div style={{ padding: '64px 32px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, textAlign: 'center' }}>
          <div style={{ fontSize: 48 }}>⚠️</div>
          <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-primary)' }}>{heading}</div>
          <div style={{ color: 'var(--text-secondary)', maxWidth: 380, fontSize: 15, lineHeight: 1.7 }}>{body}</div>
          <div style={{ color: 'var(--text-muted)', fontFamily: 'var(--mono)', fontSize: 13, maxWidth: 420, wordBreak: 'break-word' }}>{message}</div>
          <button onClick={onRetry} style={{ padding: '12px 24px', borderRadius: '999px', border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text-primary)', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>
            Retry loading orders
          </button>
        </div>
      </td>
    </tr>
  )
}

function EmptyState({ hasFilters, totalOrders, onClearFilters }) {
  return (
    <tr>
      <td colSpan={7}>
        <div style={{ padding: '72px 32px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 18, textAlign: 'center' }}>
          <div style={{ fontSize: 50 }}>📭</div>
          <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-primary)' }}>
            {hasFilters ? 'No orders match your filter' : 'No orders to display'}
          </div>
          <div style={{ color: 'var(--text-secondary)', maxWidth: 420, fontSize: 15, lineHeight: 1.7 }}>
            {hasFilters
              ? `There are no orders that match the selected status. Showing 0 of ${totalOrders} total orders.`
              : 'There are currently no orders in the system. If you expect orders, refresh the page or check for a different status filter.'}
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
            <button onClick={onClearFilters} style={{ padding: '12px 24px', borderRadius: '999px', border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text-primary)', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>
              Clear filters
            </button>
            <button onClick={onClearFilters} style={{ padding: '12px 24px', borderRadius: '999px', border: 'none', background: 'var(--accent)', color: '#000', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>
              Refresh view
            </button>
          </div>
        </div>
      </td>
    </tr>
  )
}

export default function OrdersDashboard() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [selectedStatus, setSelectedStatus] = useState('All')

  const loadOrders = () => {
    setLoading(true)
    setError(null)
    setOrders([])

    fetchOrders()
      .then(data => {
        setOrders(data)
        setLoading(false)
      })
      .catch(err => {
        setError(err.message)
        setLoading(false)
      })
  }

  useEffect(() => {
    loadOrders()
  }, [])

  const filteredOrders = useMemo(() => {
    if (selectedStatus === 'All') return orders
    return orders.filter(order => order.status === selectedStatus)
  }, [orders, selectedStatus])

  const totalRevenue = filteredOrders.reduce((sum, order) => sum + (order.status !== 'Cancelled' ? order.amount : 0), 0)
  const statusCounts = {
    Pending:    orders.filter(order => order.status === 'Pending').length,
    Processing: orders.filter(order => order.status === 'Processing').length,
    Shipped:    orders.filter(order => order.status === 'Shipped').length,
    Delivered:  orders.filter(order => order.status === 'Delivered').length,
    Cancelled:  orders.filter(order => order.status === 'Cancelled').length,
  }

  const pendingCount = statusCounts.Pending + statusCounts.Processing
  const totalOrders = orders.length
  const visibleOrders = filteredOrders.length
  const hasFilters = selectedStatus !== 'All'

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '40px 32px' }}>

      {/* ── PAGE HEADER ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 40 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
            <div style={{ width: 38, height: 38, background: 'var(--accent)', borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>📦</div>
            <h1 style={{ fontSize: 28, fontWeight: 700, letterSpacing: '-0.5px', color: 'var(--text-primary)' }}>Orders</h1>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>Manage and track all customer orders in one place.</p>
        </div>
        <button onClick={loadOrders} style={{
          padding: '10px 20px', background: 'var(--accent)', color: '#000',
          border: 'none', borderRadius: 'var(--radius)', fontSize: 14,
          fontWeight: 600, cursor: 'pointer',
        }}>
          ↻ Refresh
        </button>
      </div>

      {/* ── STAT CARDS ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 16, marginBottom: 20 }}>
        {[
          { label: 'Total Orders', value: loading ? '—' : totalOrders, icon: '🧾', color: 'var(--accent)' },
          { label: 'Total Revenue', value: loading ? '—' : `₹${totalRevenue.toLocaleString()}`, icon: '💰', color: 'var(--green)' },
          { label: 'Delivered', value: loading ? '—' : statusCounts.Delivered, icon: '✅', color: 'var(--blue)' },
          { label: 'Needs Attention', value: loading ? '—' : pendingCount, icon: '⏳', color: 'var(--purple)' },
        ].map((card, i) => (
          <div key={i} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '24px 28px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <span style={{ fontSize: 13, color: 'var(--text-secondary)', fontWeight: 500 }}>{card.label}</span>
              <span style={{ fontSize: 20 }}>{card.icon}</span>
            </div>
            <div style={{ fontSize: 30, fontWeight: 700, color: card.color, fontFamily: 'var(--mono)' }}>{card.value}</div>
          </div>
        ))}
      </div>

      {!loading && !error && totalOrders > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', marginBottom: 28 }}>
          {Object.entries(statusCounts).map(([status, count]) => (
            <span key={status} style={{ padding: '8px 14px', borderRadius: 999, background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text-secondary)', fontSize: 13, fontWeight: 600 }}>
              {status}: {count}
            </span>
          ))}
        </div>
      )}

      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
        <div style={{ padding: '20px 28px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <h2 style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)', marginBottom: 8 }}>
              Recent Orders
              {!loading && !error && (
                <span style={{ marginLeft: 10, fontSize: 13, color: 'var(--text-muted)', fontWeight: 400 }}>
                  Showing {visibleOrders} of {totalOrders}
                </span>
              )}
            </h2>
            {!loading && !error && hasFilters && (
              <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>
                Filter applied: <strong>{selectedStatus}</strong>
              </div>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-secondary)', fontSize: 13 }}>
              <span>Status filter</span>
              <select value={selectedStatus} onChange={e => setSelectedStatus(e.target.value)} style={{ padding: '10px 12px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text-primary)', fontSize: 13, minWidth: 160 }}>
                {['All', 'Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map(status => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </label>
            {hasFilters && (
              <button onClick={() => setSelectedStatus('All')} style={{ padding: '10px 18px', borderRadius: 'var(--radius)', border: '1px solid var(--border)', background: 'transparent', color: 'var(--text-primary)', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>
                Clear filter
              </button>
            )}
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                {['Order ID', 'Customer', 'Product', 'Amount', 'Status', 'Priority', 'Date'].map(h => (
                  <th key={h} style={{ textAlign: 'left', padding: '12px 20px', fontSize: 11, fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 6 }).map((_, index) => <SkeletonRow key={index} />)
              ) : error ? (
                <ErrorState message={error} onRetry={loadOrders} />
              ) : filteredOrders.length === 0 ? (
                <EmptyState hasFilters={hasFilters} totalOrders={totalOrders} onClearFilters={() => setSelectedStatus('All')} />
              ) : (
                filteredOrders.map(order => <OrderRow key={order.id} order={order} />)
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Shimmer animation keyframes */}
      <style>{`
        @keyframes shimmer {
          0%   { background-position: -200% 0 }
          100% { background-position:  200% 0 }
        }
      `}</style>
    </div>
  )
}
