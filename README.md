# Ember - Obsidian Plugin

**Visualize your vault's activity through dynamic heat tracking**

Ember tracks how you interact with your notes and creates a beautiful visual representation of your vault's usage patterns. Files you access frequently glow brighter, while unused notes cool down over time, helping you understand which notes matter most to your workflow.

---
## Table of Contents

- [Overview](#overview)
- [Installation](#installation)
- [Quick Start](#quick-start)
- [Core Concepts](#core-concepts)
- [Features](#features)
  - [Views & Analytics](#views--analytics)
  - [Visualization Modes](#visualization-modes)
  - [Search & Filtering](#search--filtering)
  - [Batch Operations](#batch-operations)
  - [Manual Favorites](#manual-favorites)
  - [Exclusion System](#exclusion-system)
  - [Export/Import](#exportimport)
- [Keyboard Shortcuts](#keyboard-shortcuts)
- [Settings](#settings)
- [Troubleshooting](#troubleshooting)
- [FAQ](#faq)
- [Development](#development)

---

## Overview

Ember is an Obsidian plugin that tracks your note activity and visualizes it through a sophisticated "heat" system. Notes accumulate heat when you open, edit, or return to them. Heat naturally decays over time, creating a dynamic, ever-evolving view of your vault's activity patterns.

### What You Get

- **Visual Heat Tracking**: Files glow with colours representing activity levels
- **Multiple Views**: Statistics dashboard, timeline, popular files, and hot files panels
- **Advanced Analytics**: Activity trends, calendars, and peak time heatmaps
- **Smart Filtering**: Find files by folder, heat range, date range, or favourites
- **Batch Operations**: Manage multiple files at once
- **Keyboard Shortcuts**: Lightning-fast access to all features
- **Non-Invasive**: Stores data in JSON, never modifies your notes

---

## Installation

**Requires Obsidian 1.15 or later** (desktop and mobile).

### From Obsidian Community Plugins

1. Open Obsidian Settings
2. Navigate to **Community Plugins**
3. Click **Browse** and search for "Ember"
4. Click **Install**, then **Enable**

### With BRAT (pre-release builds)

1. Install and enable the **BRAT** community plugin
2. Command Palette → **BRAT: Add a beta plugin for testing**
3. Enter this repository's GitHub path (`owner/Ember`) and choose **latest**

BRAT checks for new releases when Obsidian starts.

### Manual Installation

1. Download `main.js`, `manifest.json`, and `styles.css` from the latest GitHub release
2. Copy them to your vault's `.obsidian/plugins/ember/` folder
3. Reload Obsidian
4. Enable Ember in **Settings → Community Plugins**

---

## Quick Start

### 5-Minute Setup

1. **Install and enable** Ember from Community Plugins
2. **Check visualization is enabled**:
   - Settings → Ember → Visualization
   - Ensure "Apply to File Explorer" and "Apply to Tabs" are ON
   - Default mode is **Emergence** (beautiful gradient)
3. **Start using Obsidian normally** - heat accumulates automatically!
4. **Open views**:
   - Ribbon: **activity** icon → Popular Files, **flame** → Hot Files, **bar chart** → Statistics, **history** → Timeline
   - Use Command Palette (Ctrl/Cmd+P) → Search "Ember"

### First Steps

- **Explore the Statistics Dashboard**: See your vault's activity at a glance
- **Try the Popular Files view**: Find your most-accessed notes
- **Mark a favorite**: Right-click any file → "★ Mark as favorite"
- **Search for files**: Use the search box in Popular/Hot Files views
- **Customize colors**: Settings → Ember → Standard mode (shown when the visualization mode is Standard)

---

## Core Concepts

### How Heat Works

#### Heat Accumulation

Files gain heat through normal usage:

| Action | Heat Gained |
|--------|-------------|
| Opening a file | +5 heat |
| Editing a file | +10 heat |
| Quick return (within 5 min) | +3 heat |
| Session duration | Based on time spent |
| Manual favorite | +50 permanent boost |

#### Heat Decay

Heat naturally cools over time:

- **Default rate**: 5% every 30 minutes
- **Differential decay**: Hotter files cool faster (realistic cooling)
- **Pause for favorites**: Optionally prevent favorites from cooling
- **Background calculation**: Works even when Obsidian is closed

#### Heat Levels

Files are categorized by heat score (0-100):

- 🔥 **Blazing** (90-100): Extremely active
- 🔥 **Hot** (70-89): Very active
- ☀️ **Warm** (40-69): Moderately active
- ❄️ **Cool** (20-39): Less active
- ❄️ **Cold** (0-19): Rarely used

---

## Features

### Views & Analytics

#### 📊 Statistics Dashboard

Comprehensive analytics for your entire vault:

**Overview Cards:**
- Total tracked files
- Average heat score
- Hottest file in vault
- Number of favorited files

**Heat Distribution:**
- Visual breakdown by heat level (Blazing/Hot/Warm/Cool/Cold)
- Count and percentage for each level
- Color-coded badges

**Activity Trends (7-Day Chart):**
- Daily file access bar chart
- Momentum indicators (Heating Up ↗️, Stable ━, Cooling Down ↘️)
- Hover for exact counts

**Activity Calendar (30-Day Heatmap):**
- GitHub-style contribution graph
- 5 intensity levels with blue gradient
- Hover to see date and file count
- "Less to More" legend

**Peak Activity Times (24-Hour Heatmap):**
- Hourly activity patterns
- Orange gradient intensity
- Identifies your peak productivity hour

**Top Folders by Activity:**
- Most active folders ranked
- File count and average heat per folder

**Recent Activity:**
- Files accessed today, this week, this month

**Access**: Click the bar chart ribbon icon or use Command Palette → "Open statistics"

---

#### 📋 Popular Files View

Your most-accessed notes across all time:

- Ranked by total heat score
- Heat level badges (Hot/Warm/Cool)
- Favorite indicators (★)
- Click to open file
- Auto-updates every 5 seconds
- Configurable list length (default: 20)

**Features:**
- **Search**: Fuzzy matching to find files
- **Filters**: Folder, heat range, date range, favorites
- **Batch Operations**: Favorite/unfavorite/reset multiple files
- **Sort by**: Access count, heat score, last accessed

**Access**: Click the activity ribbon icon or Command Palette → "Open popular files"

---

#### 🔥 Hot Files View

Recently active files showing current focus areas:

- Shows files from last 7 days (configurable)
- **Momentum indicators**:
  - ↗️ **Heating Up**: Increasing activity
  - ↘️ **Cooling Down**: Decreasing activity
  - ━ **Stable**: Consistent activity
- Ranked by recent heat, not all-time popularity
- Perfect for tracking current projects

**Access**: Click the flame ribbon icon or Command Palette → "Open hot files"

---

#### ⏮️ Timeline View

Navigate through historical heat data:

**Snapshot Archival:**
- Automatically save heat snapshots
- Choose frequency: Hourly, Daily, or Weekly
- Retention: 90 days (configurable)
- Max snapshots: 100 (configurable)

**Timeline Navigation:**
- Previous/Next buttons to browse
- Jump to current state instantly
- Date picker for quick access

**Snapshot Management:**
- Load any historical snapshot
- Preview vault state at any point in time
- Return to current with one click
- Export snapshots for archival

**Use Cases:**
- Review project phases
- Analyze how focus shifted over time
- Recover from accidental heat resets
- Track long-term usage patterns

**Configure**: Settings → Ember → History snapshots

**Access**: Command Palette → "Open Timeline"

---

### Visualization Modes

Four modes to visualize your vault's heat:

#### Emergence Mode (Default) ✨

**Best for**: Beautiful, full-spectrum visualization

- All files colored along gradient: Blue → Green → Yellow → Orange → Red
- Cold files (blue) through hot files (red)
- Font weight increases for hotter files
- Reveals usage patterns across entire vault
- Most visually engaging

#### Standard Mode

**Best for**: Clear distinction between active/inactive

- Hot files (top 20%): Red glow with intensity bar
- Cold files (bottom 20%): Blue tint with fade
- Neutral files (middle): No coloring (optional)
- Clean, minimal visual style

#### Analytical Mode

**Best for**: Power users and pattern analysis

- Colors each file by its dominant activity pattern: frequency, recency, duration or edits
- Font weight increases with overall heat

#### Minimal Mode

**Best for**: Accessibility and distraction-free vaults

- No colors or icons, only a subtle opacity fade
- Hot notes stay at full opacity; cold notes fade (never below 30%)

**Switch Modes:**
- Settings → Ember → Visualization Mode
- Command Palette → "Cycle visualization mode" (assign a hotkey in Settings → Hotkeys)

**Applies To:**
- File Explorer
- Tab Headers
- Editor Background (subtle glow)

**Customize:**
- Hot/cold colors (color picker, Standard mode)
- Threshold adjustments (top/bottom percentages, Standard mode)
- Visual opacity (10-100%)
- Animation toggle

---

### Search & Filtering

#### Quick Search

Available in Popular Files and Hot Files views:

**Features:**
- **Fuzzy Matching**: "prf" matches "**P**opula**r** **F**iles.md"
- **Path Search**: Search by folder or filename
- **Real-time**: Results update as you type
- **Persistent**: Maintained during auto-refresh
- **Case-insensitive**: No exact capitalization needed

**How to Use:**
1. Open Popular Files or Hot Files view
2. Type in search box below header
3. Results filter instantly
4. Empty state shows "No files match [query]"

---

#### Advanced Filtering (Popular Files)

Multi-criteria filtering with AND logic:

**Filter Types:**

1. **Folder Path Filter**
   - Text input with partial matching
   - Example: "projects/" shows only files in projects folder

2. **Heat Range Filter**
   - Set minimum heat (0-100)
   - Set maximum heat (0-100)
   - Inclusive range

3. **Date Range Filter**
   - All time (default)
   - Today (last 24 hours)
   - This Week (last 7 days)
   - This Month (last 30 days)
   - Custom (specify dates)

4. **Favorites Only**
   - Toggle to show only favorited files

**Quick Filters:**

One-click buttons for common scenarios:
- Today
- This Week
- This Month
- Favorites Only

**Filter UI:**
- **Toggle Button**: Show/Hide advanced filters
- **Active Badge**: Shows count of active filters
- **Clear All**: Reset all criteria instantly
- **Expanded Panel**: Detailed controls

**How It Works:**
- All active filters use AND logic (all must match)
- Combines with search functionality
- Non-destructive (doesn't modify data)
- Works with batch operations

**Access**: Popular Files view → "Show Filters" button

---

### Batch Operations

Perform bulk actions on multiple files:

**Available In:**
- Popular Files view
- Hot Files view

**Operations:**

1. **Batch Favorite** ⭐
   - Mark multiple files as favorites at once
   - Adds +50 heat boost to each
   - Success notification shows count

2. **Batch Unfavorite** ⭐
   - Remove favorite status from multiple files
   - Removes heat boost
   - Preserves accumulated heat

3. **Batch Reset Heat** 🔄
   - Reset heat metrics to zero for multiple files
   - Preserves favorite status
   - Useful for archived projects

**How to Use:**

1. Click **"Batch Operations"** button
2. Checkboxes appear next to each file
3. Select files individually or click **"Select All"**
4. Choose operation from batch controls
5. Instant feedback via notifications
6. Click **"Exit Batch Mode"** when done

**Features:**
- Selection counter shows "X selected"
- Selections persist during auto-refresh
- Works with search and filters (batch only affects filtered results)
- Non-destructive (can undo by exiting)

---

### Manual Favorites

Mark important files to keep them hot:

**What It Does:**
- Permanent +50 heat boost (configurable)
- Optional: Pause decay for favorites
- Favorite indicator (★) in all views
- Files stay hot even if not accessed

**How to Favorite:**
- Right-click file → "★ Mark as favorite"
- Command Palette → "Toggle favorite for current file"
- Batch operations (multiple files at once)

**Use Cases:**
- MOCs (Maps of Content) you reference constantly
- Daily notes template
- Project dashboards
- Reference materials
- Index notes
- Important resources

**Configure**: Settings → Ember → Heat increments → **Favorite boost**, and Decay → **Pause decay for favorites**

---

### Exclusion System

Prevent certain files from accumulating heat:

#### Exclusion Types

**1. Path-Based**

Exclude specific files or folders:
- Example: `Archive/` excludes entire folder
- Example: `scratch.md` excludes single file
- Example: `Templates/` excludes templates folder

**2. Glob Patterns**

Wildcard matching:
- Example: `*.excalidraw` excludes all Excalidraw files
- Example: `drafts/**/*.md` excludes all markdown in drafts
- Example: `*.canvas` excludes all canvas files

**3. Tag-Based**

Frontmatter tags:
- Example: `#archive` excludes files with archive tag
- Example: `#template` excludes templates
- Works with every frontmatter tag format (list, comma- or space-separated)
- Supports with or without `#` prefix; matching is case-insensitive, like Obsidian tags

#### Quick Exclude

Right-click any file → "👁️ Exclude from Ember tracking"

#### Manage Exclusions

Settings → Ember → Path / Glob pattern / Tag exclusions

- Click **+** on a list to add a rule (the path dialog can pick an existing folder or note)
- Toggle a rule to enable or disable it
- Delete a rule with its delete button or Backspace
- Duplicate rules are rejected

---

### Export/Import

Save and restore your heat data:

#### Export Features

- Export complete heat database to JSON
- Includes metadata:
  - Export date
  - Plugin version
  - Vault name
  - File count
- Preserves all heat metrics and history
- Automatic timestamped filename

#### Import Features

- Import previously exported data
- Validates data structure before import
- Choose a strategy: **Merge** (keep higher heat, add new), **Replace** (clear and import), or **Skip** (only add new files)
- Optional backup before import (on by default)

#### Use Cases

- **Transfer** data between vaults
- **Backup** before major changes
- **Share** heat data with team members
- **Migrate** to new device
- **Archive** historical snapshots

**Access**: Settings → Ember → Export & import

---

## Keyboard Shortcuts

All commands available via **Command Palette** (Ctrl/Cmd+P)

Assign custom hotkeys in **Settings → Hotkeys → Search "Ember"**

### View Commands

- `Ember: Open Popular Files` - Opens Popular Files view
- `Ember: Open Hot Files` - Shows recently active files
- `Ember: Open Statistics` - Opens analytics dashboard
- `Ember: Open Timeline` - Browse historical snapshots

### File Operations

- `Ember: Toggle favorite for current file` ⭐ - Mark/unmark as favorite
- `Ember: Reset heat for current file` 🔄 - Reset all heat metrics to zero
- `Ember: Show heat info for current file` 📊 - Display detailed heat info

### Global Settings

- `Ember: Cycle visualization mode` 🎨 - Cycle through visualization modes
- `Ember: Toggle visual effects on/off` ✨ - Enable/disable all visual effects

### Suggested Hotkey Assignments

Ember sets no default hotkeys. Some suggestions:

| Command | Suggested Hotkey | Description |
|---------|------------------|-------------|
| Toggle favorite | `Ctrl+Shift+F` | Quick favorite toggle |
| Show heat info | `Ctrl+Shift+I` | Display file stats |
| Reset heat | `Ctrl+Shift+R` | Reset current file |
| Open Statistics | `Ctrl+Shift+S` | Open dashboard |
| Cycle viz mode | `Ctrl+Shift+V` | Change visualization |
| Toggle effects | `Ctrl+Shift+E` | Enable/disable visuals |

### Context Menu (Right-Click)

Right-click any file in File Explorer:

- ⭐ **Mark/Remove as favorite** - Toggle favorite status
- 🔥 **Reset Ember heat** - Reset heat metrics
- 👁️ **Exclude/Include from tracking** - Toggle tracking

---

## Settings

All Ember settings appear in Obsidian's settings search: type "decay", "exclusion" or "snapshot" in the settings search box. Changes take effect immediately, without reloading.

### Storage

- **Storage mode**: JSON only (default), Frontmatter properties only, or Both
- **Property name**: Frontmatter property for the heat score (default: `ember-heat`)
- **Number of backups**: Heat-data backups to keep (default: 3)

### Property storage & Dataview

- **Migrate to properties** / **Remove all properties** (asks for confirmation)
- **Conflict strategy** and **Resolve conflicts** (when a storage mode uses properties)
- Dataview query examples using your property name

### Metric weights

Should add up to 100; the total is shown live.
- Frequency: 30% - Total access count
- Recency: 40% - Recent access weighted higher
- Succession: 10% - Quick returns to the same file
- Duration: 15% - Time spent in note
- Edits: 5% - Modification activity

### Heat increments

- File open: +5 (default)
- File edit: +10 (default)
- Quick return (within 5 minutes): +3 (default)
- Favorite boost: +50 (default)

### Decay

- **Decay interval**: How often decay runs (default: 30 min)
- **Decay rate**: Share of heat removed per cycle (default: 5%)
- **Differential decay**: Hot files cool faster (on by default)
- **Pause decay for favorites** (on by default)
- **Calculate decay while closed** (on by default)

### Visualization

- **Visualization mode**: Minimal, Standard, Emergence (default), or Analytical
- **Enable animations** (on by default)
- **Visual opacity**: Strength of heat bars and glows (default: 70%)
- **Apply to file explorer** / **Apply to tabs** (on by default)

**Standard mode** (shown when Standard is selected):
- Hot color (default: red #dc2626) and Cold color (default: blue #3b82f6)
- Hot threshold (top X%, default: 20%) and Cold threshold (bottom X%, default: 20%)

### Exclusions

- Separate lists for path, glob pattern, and tag exclusions
- Add with **+**, toggle each rule, delete with the delete button or Backspace

### Interface

- **Show status bar** (on)
- **Show ribbon icons** (on)
- **Show heat in editor**: Heat banner under the note title (off)
- **Use heat icons** (on) and **Color text with icons** (on)
- **Flame effect for max heat** (on)
- **Popular files count** (default: 20)
- **Hot files time window** (default: 7 days)
- **Enable context menus** (on)

### History snapshots

- **Enable snapshots** (off by default)
- **Snapshot frequency**: Hourly, Daily, or Weekly
- **Retention period** (default: 90 days)
- **Maximum snapshots** (default: 100)
- **Create snapshot now**, plus snapshot statistics

### Export & import

- Export to JSON or CSV
- Import from JSON with a Merge / Replace / Skip strategy and optional backup

### Advanced

- **Debug logging** (off by default)
- **Save delay**: Wait after activity before saving heat data (default: 5 s)
- **Reset to defaults**: Resets every setting; heat data and exclusion rules are kept (asks for confirmation)

---

## Troubleshooting

### Heat colors aren't showing

**Solution:**
1. Settings → Ember → Visualization
2. Enable "Apply to File Explorer" and "Apply to Tabs"
3. Ensure mode is "Emergence" or "Standard"
4. Try toggling: Command Palette → "Toggle visual effects"

### Files aren't accumulating heat

**Check:**
1. Files aren't excluded:
   - Settings → Ember → Exclusions
   - Right-click file → Verify not "Excluded from tracking"
2. Plugin is enabled:
   - Settings → Community Plugins → Ember is ON

### Timeline shows no snapshots

**Solution:**
1. Enable snapshots: Settings → Ember → History snapshots → **Enable snapshots**
2. Set snapshot frequency (daily recommended)
3. The first snapshot is created right away; or use **Create snapshot now**

### Search isn't finding files

**Note:** Search only looks in visible files:
- Popular Files: Top N files (configurable count)
- Hot Files: Recently active files (configurable window)

**Solution:** Increase display count in settings

### Batch operations aren't working

**Checklist:**
1. Click "Batch Operations" button first
2. Select files using checkboxes
3. Choose operation (Favorite/Unfavorite/Reset)
4. Check console for errors (Ctrl+Shift+I)

### Heat decaying too fast/slow

**Adjust:**
- Settings → Ember → Decay
- **Slower**: Lower decay rate (try 3%)
- **Faster**: Higher decay rate (try 10%)
- **Less frequent**: Increase interval (try 60 min)
- **Protect favorites**: Enable "Pause Decay for Favorites"

---

## FAQ

### Performance

**Q: Will this slow down my vault?**

A: No. Ember is optimized for vaults with 10,000+ notes:
- CPU usage: <3% when active
- Visual updates: <50ms
- Debounced event handling
- Lazy data loading

**For large vaults (5,000+ files):**
- Increase **Save delay** to 10 s: Settings → Ember → Advanced
- Reduce Popular/Hot Files display count to 10-15
- Use exclusion rules for template folders, archives

**For better visual performance:**
- Reduce opacity to 50-60%
- Disable animations
- Use Standard mode instead of Emergence

### Data & Privacy

**Q: Does Ember modify my notes?**

A: No. By default, heat data is stored in the plugin's own data file (`.obsidian/plugins/ember/data.json`). Notes are never modified unless you choose a storage mode that uses frontmatter properties.

**Q: How do I backup my heat data?**

A: Three options:
1. Export via Settings → Ember → Export & import
2. Copy `.obsidian/plugins/ember/data.json` manually (it holds both settings and heat data)
3. Enable snapshot archival for automatic historical backups

**Q: How do I reset all heat data?**

A: Batch reset: Popular Files → Batch Operations → Select All → Reset Heat.

(**Reset to defaults** in Settings → Advanced resets settings only; it keeps heat data.)

**Q: Can I transfer heat data to another vault?**

A: Yes! Export from source vault, import into destination:
- Export: Settings → Ember → Export & import → **Export JSON**
- Import: Settings → Ember → Export & import → **Import JSON** (in destination vault)

### Features

**Q: What's the difference between Popular Files and Hot Files?**

A:
- **Popular Files**: All-time most accessed (ranked by total heat)
- **Hot Files**: Recently active (last 7 days, shows momentum)

**Q: Can I customize the colors?**

A: Yes. Switch to Standard mode, then Settings → Ember → Standard mode → Hot color / Cold color

**Q: How do I exclude template files?**

A: Settings → Ember → Glob pattern exclusions → **+**:
- Pattern: `Templates/**/*.md`
- Or add `Templates/` under Path exclusions

**Q: Can I see heat for a specific file?**

A: Yes! Command Palette → "Show heat info for current file"
Or check the Status Bar widget at the bottom

---

## Support & Resources

- **Documentation**: [FEATURES.md](FEATURES.md) - Quick feature reference
- **Issues**: [GitHub Issues](https://github.com/danrhodes/ember/issues)
- **Discussions**: [GitHub Discussions](https://github.com/danrhodes/ember/discussions)
- **Author**: Dan Rhodes ([@danrhodes](https://github.com/danrhodes))

---

## Development

Requires Node.js 22.22+ (or 24.15+ / 26+).

```bash
npm ci          # install dependencies
npm run dev     # rebuild main.js on every change
npm run build   # type-check and build main.js
npm run lint    # eslint-plugin-obsidianmd rules
```

Copy `main.js`, `manifest.json` and `styles.css` into a test vault's `.obsidian/plugins/ember/` folder to try a build.

**Releasing:** `npm version <x.y.z>` updates `package.json`, `manifest.json` and `versions.json` and creates a matching tag. Pushing the tag runs the release workflow, which builds, lints, attests and publishes `main.js`, `manifest.json` and `styles.css` as a GitHub release.

---

## License

MIT License - See [LICENSE](LICENSE) file for details

---

## Status

![Completion](https://img.shields.io/badge/status-stable-brightgreen)
![License](https://img.shields.io/badge/license-MIT-green)
![Obsidian](https://img.shields.io/badge/obsidian-1.15.0%2B-purple)
![TypeScript](https://img.shields.io/badge/typescript-5.9-blue)
![Features](https://img.shields.io/badge/features-40%2B-blue)

**Ember is feature-complete, extensively tested, and production-ready.**


#obsidian
