# 500+ Card Performance Analysis

The 520-card seed places realistic activity records in a destination day column. Browser React Profiler/Chrome Performance measurements should be captured while typing a filter, adding a card, and navigating the custom activity window.

The main bottleneck was candidate-card fan-out: every card and every sibling column could render whenever shared itinerary state changed. This was reduced with `React.memo(ActivityCard)`, memoized filter and rollup selectors, stable callback props, and custom 30-card windowing. The window also avoids mounting 500+ articles; only the active window and day headers remain in the DOM. Lazy detail and conflict modals further keep the initial JavaScript bundle small.

Filter typing is isolated to an `App` memoized activity selector, so unrelated day headers do not recalculate totals. Drag operations update only the moved card's day assignment and reorder order, while derived day totals recompute from memoized state.
