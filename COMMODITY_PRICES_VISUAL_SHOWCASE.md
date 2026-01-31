# 🎨 Commodity Market Prices - Visual Showcase

## Feature Overview

The Commodity Market Prices feature brings live agricultural commodity tracking to your AgriAI platform. This document showcases the visual elements and user interface.

---

## 📊 Dashboard Widget

### Location: Main Dashboard
The widget appears on your dashboard, providing quick access to commodity prices.

```
┌─────────────────────────────────────────────────────┐
│  📈 Commodity Prices             [View All]         │
│  Live market prices                                 │
├─────────────────────────────────────────────────────┤
│  ┌───────────────────────────────────────────────┐  │
│  │ Corn                           $245.67  ▲ 1.4%│  │
│  │ CORN                                          │  │
│  └───────────────────────────────────────────────┘  │
│  ┌───────────────────────────────────────────────┐  │
│  │ Wheat                          $312.45  ▼ 0.8%│  │
│  │ WHEAT                                         │  │
│  └───────────────────────────────────────────────┘  │
│  ┌───────────────────────────────────────────────┐  │
│  │ Soybeans                       $428.90  ▲ 2.1%│  │
│  │ SOYBEAN                                       │  │
│  └───────────────────────────────────────────────┘  │
│  ┌───────────────────────────────────────────────┐  │
│  │ Rice                           $189.23  ▲ 0.5%│  │
│  │ RICE                                          │  │
│  └───────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────┘
```

**Features:**
- ✅ Shows top 4 commodities
- ✅ Current price with currency
- ✅ Change percentage with color coding
- ✅ Click "View All" for detailed page

---

## 📈 Market Prices Page - Header

### Navigation: Reports → Market Prices

```
┌────────────────────────────────────────────────────────────┐
│  Commodity Market Prices                [USD ▼] [🔄 Refresh]│
│  Live agricultural commodity prices and market trends       │
│  Last updated: Jan 31, 2026, 10:30 AM                      │
└────────────────────────────────────────────────────────────┘
```

**Features:**
- Currency selector (USD, EUR, GBP, INR)
- Refresh button with spinning animation
- Last update timestamp

---

## 📊 Market Statistics Cards

```
┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐
│ Total Commodities│  │ Gainers      ⬆️  │  │ Losers       ⬇️  │  │ Avg Change   📈  │
│                  │  │                  │  │                  │  │                  │
│      8          │  │      5          │  │      3          │  │    +1.23%       │
│                  │  │                  │  │                  │  │                  │
│ Tracked commodit.│  │ Price increased  │  │ Price decreased  │  │ Market average   │
└──────────────────┘  └──────────────────┘  └──────────────────┘  └──────────────────┘
```

**Color Scheme:**
- Gainers: Green (#16a34a)
- Losers: Red (#dc2626)
- Neutral: Gray/Blue

---

## 🎯 Market Overview Tab

### Left Panel: Current Prices

```
┌───────────────────────────────────────┐
│ Current Prices                        │
│ Real-time commodity prices            │
├───────────────────────────────────────┤
│ ┌─────────────────────────────────┐   │
│ │ 🌽 Corn            $245.67  ▲1.4%│ ← Selected
│ │    CORN                         │   │
│ └─────────────────────────────────┘   │
│ ┌─────────────────────────────────┐   │
│ │ 🌾 Wheat           $312.45  ▼0.8%│   │
│ │    WHEAT                        │   │
│ └─────────────────────────────────┘   │
│ ┌─────────────────────────────────┐   │
│ │ 🫘 Soybeans        $428.90  ▲2.1%│   │
│ │    SOYBEAN                      │   │
│ └─────────────────────────────────┘   │
│ (scroll for more...)                  │
└───────────────────────────────────────┘
```

**Interactive Features:**
- Click any commodity to view its chart
- Hover for highlight effect
- Scroll for all 8 commodities

### Right Panel: Price Trend Chart

```
┌──────────────────────────────────────────────────┐
│ Corn Price Trend                                 │
│ [Last 7 days ▼] [30 days] [90 days] [6 months]  │
├──────────────────────────────────────────────────┤
│                                                  │
│  280 ┤                          ╱╲              │
│      │                        ╱    ╲            │
│  260 ┤                      ╱        ╲          │
│      │                    ╱            ╲        │
│  240 ┤         ╱╲       ╱                ╲      │
│      │       ╱    ╲   ╱                    ╲    │
│  220 ┤─────╱────────╲╱──────────────────────╲── │
│      │                                          │
│      └──────────────────────────────────────────│
│      Jan 24  Jan 26  Jan 28  Jan 30  Feb 1     │
│                                                  │
└──────────────────────────────────────────────────┘
```

**Chart Features:**
- Area chart with gradient fill
- Interactive tooltip on hover
- Date range selector
- Smooth animations

---

## 📊 Volume Chart

```
┌──────────────────────────────────────────────────┐
│ Trading Volume                                   │
│ Daily trading volume for Corn                    │
├──────────────────────────────────────────────────┤
│                                                  │
│  100k ┤     ▓▓▓                 ▓▓▓             │
│       │     ▓▓▓    ▓▓▓          ▓▓▓    ▓▓▓      │
│   80k ┤▓▓▓  ▓▓▓    ▓▓▓    ▓▓▓   ▓▓▓    ▓▓▓      │
│       │▓▓▓  ▓▓▓    ▓▓▓    ▓▓▓   ▓▓▓    ▓▓▓  ▓▓▓ │
│   60k ┤▓▓▓  ▓▓▓    ▓▓▓    ▓▓▓   ▓▓▓    ▓▓▓  ▓▓▓ │
│       │▓▓▓  ▓▓▓    ▓▓▓    ▓▓▓   ▓▓▓    ▓▓▓  ▓▓▓ │
│   40k ┤▓▓▓  ▓▓▓    ▓▓▓    ▓▓▓   ▓▓▓    ▓▓▓  ▓▓▓ │
│       └──────────────────────────────────────────│
│       Jan 24  Jan 26  Jan 28  Jan 30  Feb 1     │
│                                                  │
└──────────────────────────────────────────────────┘
```

**Features:**
- Bar chart visualization
- Green bars for volume
- Tooltip shows exact numbers

---

## 📋 Detailed Analysis Tab

### Full Price Table

```
┌────────────────────────────────────────────────────────────────────────────┐
│ Commodity Price Details                                                    │
│ Comprehensive price information and analytics                              │
├────────────┬────────────┬────────────┬────────────┬──────────────────────┤
│ Commodity  │ Current    │ Change     │ Change %   │ Status               │
│            │ Price      │            │            │                      │
├────────────┼────────────┼────────────┼────────────┼──────────────────────┤
│ Corn       │ $245.67    │ +$3.45     │ +1.43%     │ [Bullish]            │
│ CORN       │            │            │            │                      │
├────────────┼────────────┼────────────┼────────────┼──────────────────────┤
│ Wheat      │ $312.45    │ -$2.50     │ -0.79%     │ [Bearish]            │
│ WHEAT      │            │            │            │                      │
├────────────┼────────────┼────────────┼────────────┼──────────────────────┤
│ Soybeans   │ $428.90    │ +$8.85     │ +2.10%     │ [Bullish]            │
│ SOYBEAN    │            │            │            │                      │
├────────────┼────────────┼────────────┼────────────┼──────────────────────┤
│ ...        │ ...        │ ...        │ ...        │ ...                  │
└────────────┴────────────┴────────────┴────────────┴──────────────────────┘
```

**Features:**
- Sortable columns
- Hover highlight on rows
- Status badges (Bullish/Bearish)
- Color-coded changes

---

## 📈 Compare Commodities Tab

### Multi-Line Comparison Chart

```
┌──────────────────────────────────────────────────────────────────┐
│ Commodity Comparison                                             │
│ Compare price trends across multiple commodities                │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│  500 ┤                    ━━━ Soybeans (blue)                   │
│      │                   ╱                                       │
│  400 ┤              ━━━╱                                         │
│      │             ╱    ━━━ Wheat (green)                       │
│  300 ┤        ━━━╱━━━━━━                                         │
│      │       ╱    ━━━ Corn (orange)                             │
│  200 ┤━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━                        │
│      │                                                           │
│      └───────────────────────────────────────────────────────────│
│      Jan 1    Jan 10    Jan 20    Jan 30                        │
│                                                                  │
│  Legend: ━━━ Corn   ━━━ Wheat   ━━━ Soybeans                   │
└──────────────────────────────────────────────────────────────────┘
```

**Features:**
- Up to 5 commodities displayed
- Color-coded lines
- Interactive legend
- Synchronized tooltips

---

## 🎨 Color Scheme

### Main Colors
- **Primary Green**: #16a34a (positive changes, gainers)
- **Danger Red**: #dc2626 (negative changes, losers)
- **Primary Blue**: #3b82f6 (neutral, info)
- **Warning Orange**: #f59e0b (alerts)
- **Purple**: #8b5cf6 (charts, accents)

### Chart Colors
1. **Line 1**: #8884d8 (Blue)
2. **Line 2**: #82ca9d (Green)
3. **Line 3**: #ffc658 (Orange)
4. **Line 4**: #ff7c7c (Red)
5. **Line 5**: #a78bfa (Purple)

---

## 📱 Mobile View

### Responsive Layout

```
┌─────────────────────────┐
│  📈 Commodity Prices    │
│  [USD ▼]  [🔄]          │
│  Last: 10:30 AM         │
├─────────────────────────┤
│  Total: 8  ⬆️5  ⬇️3    │
├─────────────────────────┤
│  Corn      $245.67 ▲1.4%│
│  CORN                   │
├─────────────────────────┤
│  Wheat     $312.45 ▼0.8%│
│  WHEAT                  │
├─────────────────────────┤
│  [View Chart] ▼         │
│  ┌─────────────────────┐│
│  │      Chart Area     ││
│  │      (scrollable)   ││
│  └─────────────────────┘│
├─────────────────────────┤
│ [Overview] [Details]    │
│ [Compare]               │
└─────────────────────────┘
```

**Mobile Features:**
- Stacked layout
- Touch-friendly controls
- Swipeable charts
- Collapsible sections

---

## 🖱️ Interactive Elements

### Hover Effects
- **Cards**: Subtle shadow increase
- **Buttons**: Color transition
- **Rows**: Background highlight
- **Charts**: Tooltip display

### Click Actions
- **Commodity Card**: Select and show chart
- **Refresh Button**: Reload data (with spinner)
- **Time Range**: Update chart period
- **Currency**: Recalculate all prices
- **View All**: Navigate to full page

### Animations
- **Price Updates**: Smooth number transitions
- **Chart Rendering**: Fade-in effect
- **Loading**: Skeleton loaders
- **Refresh**: Spinning icon

---

## 🎯 User Flow Diagram

```
Dashboard
    │
    ├─→ View Widget (Quick Prices)
    │       │
    │       └─→ Click "View All"
    │               ↓
    └─→ Reports → Market Prices
                    │
                    ├─→ View Current Prices
                    │       └─→ Click Commodity
                    │               └─→ View Chart
                    │
                    ├─→ Change Time Range
                    │       └─→ Update Chart
                    │
                    ├─→ Switch Currency
                    │       └─→ Recalculate Prices
                    │
                    └─→ Explore Tabs
                            ├─→ Overview
                            ├─→ Details
                            └─→ Compare
```

---

## 💡 Design Highlights

### Glassmorphism
- Backdrop blur effects
- Semi-transparent backgrounds
- Subtle border highlights
- Modern, clean appearance

### Dark Mode Support
- Automatic theme detection
- Consistent color mapping
- Readable in all lighting
- Eye-friendly for night use

### Accessibility
- High contrast ratios
- Clear label text
- Keyboard navigation
- Screen reader friendly

---

## 🚀 Performance Features

### Optimizations
- ✅ Lazy loading of charts
- ✅ Memoized components
- ✅ Efficient re-rendering
- ✅ Cached API responses
- ✅ Debounced updates

### Loading States
```
┌─────────────────────────┐
│ Loading prices...       │
│ ▓▓▓▓▓▓░░░░░░░░░░░░      │
│ [Skeleton loaders]      │
└─────────────────────────┘
```

---

## 📐 Layout Specifications

### Desktop Breakpoints
- **Large (1024px+)**: 2-column layout
- **Medium (768px+)**: 1-column stacked
- **Small (<768px)**: Mobile view

### Card Dimensions
- **Widget**: Full width, auto height
- **Stats Cards**: 1/4 width each
- **Charts**: Responsive, min-height 300px
- **Table**: Full width, scrollable

---

This visual showcase provides a comprehensive overview of the Commodity Market Prices feature's UI/UX design. The actual implementation uses React components with Tailwind CSS for styling and Recharts for data visualization.
