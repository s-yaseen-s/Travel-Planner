# 500+ Card Performance Analysis

I recorded a 25.7-second Chrome Performance trace with 522 activities loaded. The timeline includes repeated browser activity during the session, while the app shows the seeded itinerary, an overpacked-day rollup, and a newly added activity. In this recording, Chrome reported the JavaScript heap changing from 13.6 MB to 25.4 MB, DOM nodes from 1,817 to 3,333, and listeners from 341 to 1,102. These are whole-page measurements and include browser and developer-tools overhead, so they should not be read as React-only costs.

The largest rendering risk in the planner is mounting hundreds of cards in one column. Custom 30-card windowing limits the number of activity cards mounted at once; Previous and Next controls expose the remaining cards. `React.memo(ActivityCard)` avoids unnecessary card renders when props remain unchanged, and memoized filtering and rollups avoid recomputing derived data on unrelated updates. Lazy-loaded detail and conflict dialogs keep their code out of the initial modal path.

The trace demonstrates why bounded rendering matters: repeated interaction with a large itinerary can increase page-level node and heap counts. The current windowing keeps only the visible page of cards in the DOM, trading continuous scrolling for explicit page controls and avoiding an additional virtualization dependency.
