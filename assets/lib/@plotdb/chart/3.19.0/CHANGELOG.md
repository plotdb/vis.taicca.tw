# Change Logs

## v3.19.0

 - `axis`: new `label.shrink` ( default off ) and `label.minSize` ( px, default 8 ): when stacked labels ( a
   vertical axis, or `label.direction: vertical` ) don't fit, shrink the font until they do, down to `minSize`,
   before hiding any. e.g. 20 names on 10.65px bars with 10px text all show at ~8.5px instead of every 2nd one


## v3.18.0

 - `axis`: labels stacked along the axis ( a vertical axis, or `label.direction: vertical` ) only keep 0.15 x
   `label.gap` apart ( 1.5em -> 0.225em ). the 1.5em is for horizontal labels side by side; on a band axis it hid
   labels that fit, e.g. 12px names on 21px bars showed every 2nd one. angled labels keep the full gap
 - `axis`: the node limit before `adjust` ( a safety valve against huge tick counts ) only kicks in past ~4 labels per
   label slot, measured in em on a vertical axis instead of a fixed 25px. it used to drop half of a dense band axis
   before `adjust` even ran
 - `axis`: new `peek(v)` - shows the label of tick `v` while it is hidden for lack of room ( and hides the shown
   neighbors it would collide with ); `peek()` restores. for charts to call on hover


## v3.17.2

 - `tint`: names without a predefined color ( palette `tag` / `maps` ) take the next index not reserved by the
   predefined ones. before, a tag on the first color didn't reserve it ( the next name got the same color ), and a
   tag on a later color made other names skip the colors before it


## v3.17.1

 - `mod.tabinfo`: the core fills in `font` sections ( from `preset.font`, found in default / axis / common and
   more ) that the chart doesn't describe - the top-level `font` as the chart's default font, others as the font of
   that section's text. see `chart.font-tabinfo`


## v3.17.0

 - new `mod.tabinfo`: section ( tab ) descriptions, keyed by the section path ( `xaxis/tick` ), for the editor
   to pass to konfig as `tab` ( konfig >= 4.12.0, `autotab: 'path'` ). a section can't carry `desc` in
   `mod.config` like an item does. see `doc/spec.md` "Section Descriptions"
   - the core merges in `chart.common-tabinfo`, the `common` sections, so every chart has them
   - `utils.config.preset-tabinfo` describes the preset sections ( axis / legend / tip / label / bin ), and
     `utils.config.tabinfo(map)` mounts them under the chart's own keys
 - only describes; no change to how charts behave


## v3.16.1

 - add `desc` ( `{en, "zh-TW"}` ) to the shared config items ( `utils.config.preset`: default / tip / label /
   legend / bin / axis, and `common-config`: animation / subset / empty / brush / annotation ). the makechart
   style panel shows it under the label. items whose name already says it ( e.g. color, enabled ) have none
 - note: `font` is shared by many sections, so it has no `desc`


## v3.16.0

 - new `chart.interactions()`: which user action emits a filter on which dimensions, as
   `{click, brush, legend}` -> dimension names ( e.g. line: `{brush: ['order'], legend: ['value']}` ).
   `filterDims` says which dimensions a chart filters on, but not what the user does to make it, so a host
   can't tell users how to filter a chart from it ( e.g. bar and line both have a brush, and from outside
   it's unclear whether clicking a data element filters too ). declared by `mod.interactions`, a
   function like `filterDims` since it depends on config. lists only actions the chart handles itself, not
   dimensions a host drives with `select`. returns `null` when undeclared - the host decides, we don't guess
 - doc: `spec.md` documents `filterDims` and `interactions`


## v3.15.0

 - axis: `grid` ( `show`, `color`, `opacity`, `width`, `dash` ) draws one line per tick across the
   plot area. three decisions worth stating:
   - the config lives on the axis, because that is where the ticks are, but the drawing happens in
     the plot cell, because that is where the length comes from. the axis takes the cell name as a
     construction option ( `grid`, default `view` - the convention every chart here already
     follows ), so no chart had to change
   - the lines follow the ticks, not the labels. labels that don't fit are only made transparent;
     the ticks stay. a dense faint grid under sparse labels is the normal result and the right one
   - `show` defaults to false. a band axis would draw one line per category, which is noise, so
     which axis deserves a grid is the caller's call - and nothing existing moves by a pixel.
     turning the grid on usually means turning `tick.inner` to 0: a grid and tick marks say the
     same thing twice


## v3.14.0

 - new `utils.labels`: `labels.place(items, {top, bottom, gap})` resolves a set of labels that each
   want to sit next to their own anchor but must not overlap or leave the box. overlapping labels
   are merged into a block and the block is moved to the mean of its members' wanted positions,
   which minimises total displacement - "everyone stays put except the ones that were piled up".
   a plain push-down pass instead accumulates the error onto the last label, pushing it far from
   its own data, which is the one thing this kind of label has to get right. returns `moved` per
   label so the caller only draws a leader where one is needed
 - legend: new `mode` ( `list` | `direct`, default `list` ). `direct` writes each name next to its
   own data instead of stacking a list: the chart supplies the anchors via `legend.anchor(fn)`,
   `utils.labels` resolves the overlaps, and a leader is drawn for each label that had to move.
   falls back to `list` when the chart supplies no anchor or the legend is horizontal, and
   `actions` is off in `direct` ( the two shortcuts would have to sit somewhere fixed, which
   contradicts the whole idea ). `@makechart/line` implements the anchors


## v3.13.0

 - empty state: when there is no data, the core writes one line in the middle of the plot area.
   `common.empty` configures it ( `enabled`, `text`, `color`, `opacity`, `font.size` ), and the
   text falls back through `cfg` -> i18n module -> a built-in dictionary ( en / zh-TW / zh-CN / ja ),
   the same chain the legend uses. drawn by the core rather than by each chart on purpose: each
   chart doing its own would misalign, and alignment is the one thing this kind of hint has to get
   right. the core only ever has one message to give - it sees the raw the host handed it, so it
   cannot tell "there was never any data" from "everything got filtered out", and that is fine:
   the second is also "no data to show". a chart whose backdrop still means something without data
   ( a map, say ) overrides `common.empty.enabled`'s default in its own `mod.config`.
   charts with no empty data are untouched - no node is created at all


## v3.12.0

 - brush: `common.brush` styles the selection rectangle and the handles ( `fill`, `fillOpacity`,
   `stroke`, `strokeOpacity`, `strokeWidth`, `handleFill`, `handleOpacity` ). d3's convention is a
   light fill with a white edge, which on a dark theme reads as a glowing block, and until now the
   only way out was for the host to reach into the chart block's own DOM with CSS. the node
   structure ( `rect.overlay` / `rect.selection` / `rect.handle` ) belongs to `utils.brush`, so the
   core styles it directly and charts pass nothing down. every property defaults to unset and an
   unset property is not touched at all, so the serialized output of a chart that doesn't configure
   it is unchanged - including `@makechart/bar`'s own `shape-rendering` on the selection.
   the handles are transparent by default ( they are hit areas ); `handleFill` makes them visible


## v3.11.0

 - axis: `label.direction` gains `angled` and `auto`, plus `label.angle` ( degrees, default 45 ).
   `angled` anchors each label's end at its tick and trails it down-left, the usual d3 convention;
   the overlap test uses the label's projection along the axis ( `w·cos + h·sin` ) rather than its
   width. `auto` tries horizontal, then angled, then vertical, and only falls back to thinning when
   none of them fit - labels that don't fit horizontally used to be dropped outright, with no way
   to ask for a rotation first. default stays `horizontal`, so nothing moves unless asked
 - annotation: `common.annotation` draws notes and reference lines over the plot area, in two
   deliberately separate coordinate spaces. `notes` are view-space - `{x, y}` are 0..1 of the plot
   area, so they survive a resize and need nothing from the chart. `reference` is data-space -
   `{axis, value, label}` asks the new `space` scope where that value lands, and a chart that
   hasn't implemented the scope simply draws nothing. a reference line outside the current domain
   is skipped rather than drawn over the axis. the two arrays are not in the config schema ( that
   describes scalars, for konfig to build forms from ); only the styling is
 - new `space` scope: `space.x(v)` / `space.y(v)` map a data value to plot-area coordinates, and
   return null by default. the core does not own the scales - every chart builds its own - so this
   is the only general way to ask. charts opt in with `mod.space`. `@makechart/line` implements it
 - legend: new `actions` ( default true ) controls the "select all / none" shortcuts on their own.
   `selectable` used to gate both whether items could be clicked and whether those two buttons
   showed, so "clickable legend without the buttons" was impossible - in a small card the buttons
   wrap and break the layout. `selectable` now only governs clicking


## v3.10.1

 - bin: `bin.parse` skips `size` bindings that use the same field as `value` ( summing the binned field
   itself is meaningless ) and counts instead - editors often auto-bind the only numeric column to `size`
   before the user binds it to `value`. returns `keep`, the indices of the size bindings actually used.


## v3.10.0

 - bin: `utils.bin` groups raw values into bins ( histogram ), no d3. `edges` / `index` / `range` / `label` /
   `count` are pure; `bin.parse` is called from a chart's `parse` ( `bin.parse.call @, opt` ) - it parses
   `@raw` with the current binding, bins subset rows with the same edges and, with dataframes, computes
   edges from all frames. `bin.filter` / `bin.select` convert between bins and range filters.
   rules: auto width is 1 / 2 / 5 x 10^k ( Sturges for the bin count ), edges at `anchor + k * width`,
   `[a, b)` or `(a, b]`, integer data is treated as discrete ( `10–19`, or `5` with width 1 ).
 - config: add `preset.bin` ( `enabled`, `width`, `count`, `anchor`, `closed`, `label`, `format`, `empty` ).
   charts opt in; `enabled` defaults to false since hosts may auto-bind numeric fields to every R dimension.
 - subset: allow configuring the color that unselected parts fade toward
   via `common.subset.background`. defaults to `cfg.background`, then white.


## v3.9.1

 - anim: check "computed style already at target" before writing immediately, so immediate tweens
   ( resize, `document.hidden`, zero duration ) don't leave a redundant inline style like `opacity: 1`.


## v3.9.0

 - anim: `immediate(v)` - while on, `tween` writes the end value directly ( function values as `v(1)` ).
 - resize: renders triggered by container resize ( `ResizeObserver` ) run with `anim.immediate(true)`, so
   tweened marks follow the container while dragging instead of lagging until release. other renders
   still tween.


## v3.8.1

 - move `d3`, `d3-force-boundary`, `@zbryikt/voronoijs`, `choosefont.js`, `@loadingio/ldcolorpicker`,
   `ldpalettepicker`, `ldslider` and `ldcover` to `devDependencies` - core doesn't use them ( only the web
   demos do ).


## v3.8.0

 - frames: `setRaw` accepts a dataframe ( `{frames: [{id, raw}], frameOrder}` ) and plays it -
   `play` / `pause` / `seek` / `position` / `duration`, events `frame` / `progress` / `play` /
   `pause` / `end`. `@frame` scope for charts ( `all()` for domains across frames ).
   `chart.dataframe.split(rows, key)`. see `doc/index.md`.
 - config: `common.animation` ( `transition`, `interval`, `speed`, `loop`, `autoplay` ), merged into
   every chart.
 - anim: `duration` ( base duration; tween durations / delays scale with it ), `speed` ( clock rate,
   also applied to `step` ), `pause` / `resume`, `ago(ms, fn)` for tweens started in the past.
 - frames: resume `chart.anim` when leaving frames with a plain array `setRaw` - pausing before it
   left tweens frozen.


## v3.7.0

 - add `chart.utils.shape`: `arc` ( padAngle / cornerRadius / padRadius / centroid ), `line`, `area`
   and `curve.linear` / `curve.catmullRom`, ported from d3-shape with the same output ( incl. `digits` ).
 - add `chart.utils.color`: `turbo`, `discrete`, `quantize` ( from d3-scale-chromatic / d3-interpolate ).
 - scale: add `pow` / `sqrt` / `symlog` / `point`. continuous scales now support piecewise domain /
   range, `clamp`, and color ranges ( interpolated via `anim.interpolate` ).
 - anim: a function attr value is called per frame with `t` ( like `attrTween` ); `style:<name>` keys
   tween inline styles, skipped when the computed style already equals the target.
   color interpolation clamps alpha and outputs `rgb()` when opaque.
 - anim.join: entering nodes are inserted before the next existing node in data order ( as d3's
   `enter.append` ) instead of always appended, so stacking order matches d3.
 - brush: only set touch related styles when the device is touchable, matching d3-brush DOM.
 - add `tools/verify` and `npm run verify`: compare shape / scale / color against d3 output.


## v3.6.0

 - core no longer depends on d3 or `ld$`: hover detection uses the internal `parent` helper.
 - format: `chart.utils.format` works without d3. it still uses `d3.format` when d3 is present
   ( so host locale overrides keep working ), otherwise falls back to a port of d3-format 3.1.2
   ( en-US locale ), exposed as `format._d3f`. `format.d3(spec)` is available as the entry point.
 - add `chart.utils.anim`: tween + controllable clock replacing d3-transition. `realtime` follows
   requestAnimationFrame; `manual` only advances on `step(dt)` / `seek(t)` and applies tweens
   synchronously, so frames can be captured one by one for recording. also `anim.join` for a
   minimal keyed data join. each chart instance gets `@anim` when this util is loaded.
 - add `chart.utils.scale` ( `linear` / `band` / `ticks`, ported from d3-scale ), `chart.utils.brush`
   ( 1D brush, same DOM as d3-brush ) and `chart.utils.debounce` ( compatible with
   `@loadingio/debounce.js` ).
 - `mod.tick` now receives `(t, dt)`. `dt` is the time since the previous tick, `0` on the first
   tick and on `anim.seek`. while `anim` is manual, the animation loop follows its clock.
 - add `dist/bundle.js` / `bundle.css` ( and minified ): core + all utils in one file with built-in
   debounce, no d3 needed. works when loaded through `@plotdb/rescope`.
 - web: add `/editor/`, a sample editor that plays a keyframe timeline and exports it as video.


## v3.5.0

 - legend: "select all / select none" text is now translated instead of hard-coded Chinese.
   it uses the `i18n` / `t` constructor options if given, otherwise `block.i18n.module` from
   `@plotdb/block`, so existing blocks follow the page language without changes. built-in
   resources ( `en`, `zh-TW`, `zh-CN`, `ja` ) are in `chart.utils.legend.i18n` and are added under
   the `@plotdb/chart.legend` namespace. legend re-renders on `languageChanged`.
 - legend: add `destroy()` to stop listening to language change.


## v3.4.0

 - axis: `label.strategy: ends` no longer insists on perfectly equal gaps. keeping both ends
   and keeping every gap identical is only possible when the stride divides ( tick count - 1 ),
   which on a twelve-month axis left nothing but the two ends. it now cuts the axis into p
   equal spans and takes the tick nearest each cut — by coordinate, not by index, so ticks that
   are themselves unevenly spaced still come out visually even — and accepts the result when
   every gap is within `label.tolerance` of the average.
 - axis: add `label.tolerance` ( default 0.2, i.e. ±20% ). 0 means only perfectly equal gaps
   are accepted, which is the previous behaviour. on a twelve-month axis too narrow for all
   twelve labels: 0 gives 01 / 12, 0.2 gives 01 / 05 / 08 / 12, and 0.4 gives
   01 / 03 / 05 / 08 / 10 / 12.


## v3.3.0

 - axis: add `label.strategy` ( `stride`, the default, or `ends` ). `stride` shows every k-th
   label counting from the first — the most labels that fit, at the cost of the last one not
   being guaranteed. `ends` always shows the first and the last, which is the original idea
   the old bisecting code was after; what the old code got wrong was the spacing, not the
   goal. keeping both ends and keeping every gap identical is only possible when the stride
   divides ( tick count - 1 ), so `ends` picks the smallest such stride that fits. note the
   consequence: with 12 ticks the only strides available are 1 and 11, so an axis too narrow
   for all twelve falls straight to just the two ends. the tick pre-thinning follows the same
   rule, so the last tick survives it under `ends`.


## v3.2.0

 - axis: labels are thinned at a fixed stride now. the old version placed the two ends first
   and then recursed on midpoints, keeping whatever fit — the surviving gaps came out uneven,
   which reads as dropped labels rather than as sampling. the axis now shows every k-th label,
   k being the smallest stride where consecutive labels still have `label.gap` between them.
   the cost is that the last label is no longer forced on ( it used to be kept regardless,
   which was itself a source of uneven gaps ).
 - axis: add `label.gap` ( default 1.5, in em ). two labels count as overlapping unless this
   much space is left between them, so labels no longer sit shoulder to shoulder.
 - axis: implement `label.direction: vertical` for horizontal axes — labels are rotated to
   read bottom-to-top, which usually lets every label be shown instead of thinning. the
   config option was already declared but did nothing.


## v3.1.0

 - add subset channel. a host ( a dashboard, say ) often has two results for the same query:
   the complete raw and the subset left after filtering. both share the same schema, so they
   share the same binding — a chart doesn't have to learn any extra field to know the
   filtering state. `setRaw` now takes `{raw, binding, subset}`, and core aligns the subset
   by the same binding and attaches `d.subset` to each datum before `mod.parse` runs, so mods
   that rebuild data ( pie's rings, for one ) carry it along. how to present it is the chart's
   own business, configured by `cfg.common.subset.mode`: `dim`, `partial` or `shrink`
   ( `shrink` is done by core — it overwrites the numeric dimensions with the subset, so the
   mod doesn't have to know subset exists at all ). charts that are never given a subset are
   unaffected: `d.subset` simply isn't there.
 - add instance scopes. `chart.scopes` is the registry of namespaces core installs on every
   instance, bound to it at construction; today it holds `subset` ( `set`, `mode`, `ratio`,
   `color` ). a mod may override individual functions of a scope via `mod.<scope>.<fn>` —
   merged at construction, so there is nothing to check at run time. only core can declare a
   scope: opening a new one means editing core, and that friction is deliberate. `local` is
   reserved for the chart's own helpers — core guarantees the name is not taken by anyone
   else and manages nothing inside it. this replaces patching the instance from the outside,
   and lets a mod's own helpers be called as `@local.fn()` rather than
   `self.mod.fn.call self, ...`.
 - add `filterDims()` / `canFilter()`. a chart declares which binding dimensions it emits
   filters for via `mod.filterDims`; core falls back to `['name']` when a mod has `filter`
   but no declaration. a host uses this to decide which dimension still needs the `select`
   event to stand in for a filter.


## v3.0.2

 - fix bug: chart never inits in a background tab. init waited for the first resizeObserver
   callback, but chrome skips the whole "update the rendering" step for a non-rendered
   document, so ResizeObserver ( and rAF ) never fire there — `attach` simply never resolved.
   measured: RO 0 calls in 1.2s while getBoundingClientRect returned the correct size all
   along; the notification was missing, the size never was. init now measures the root
   first and only waits when the measurement tells it nothing. the measurement uses
   offsetWidth / offsetHeight rather than getBoundingClientRect: the latter is the visual
   box, so an in-flight ancestor transform ( a dashboard revealing panels with a rotate
   transition, say ) reports a squeezed or even zero width.
 - fix bug: force-init charts ( and charts on invisible nodes ) were never observed for
   resize at all — `resizeObserver.add` lives inside the lock, and those paths returned
   before running it, so the node was never registered for the rest of its life.


## v3.0.1

 - fix bug: mod.resize / mod.render may be called before mod.init when set-raw or resize
   is triggered while init is still waiting for resizeObserver ( e.g. slow load with cold cache ),
   causing exceptions in mods that access init-created resources.
   chart now gates set-raw / set-bind / resize / render until init is finished;
   raw / binding arrived early are stored and rendered by init tail.


## v3.0.0

 - upgrade d3 dependencies from v4 to v7
 - support alternative value in tooltip


## v2.1.39

 - fix bug: no default value in axis sideNoteStart / sideNoteEnd, causing NaN in generated SVG


## v2.1.38

 - axis, config utilities: support side note
 - fix bug: chart doesn't render correctly when passing raw / binding via constructor option
 - upgrade dependencies


## v2.1.37
 
 - support configurable axis caption position
 - support centered axis configuration
 - legend: reset container's height before accessing parent's height to prevent incorrect size calculation


## v2.1.36

 - bar chart: fix bug: incorrect palette binding 
 - curved bar: tweak layout, config and dynamic
 - base chart: check resize function existence before calling it


## v2.1.35

 - `pie` chart: fix bug: consider invalid data as `0`
 - `bar` chart:
   - hide brush layer if brush is not enabled to make tips work again
   - separate style into standalone file
 - `voronoi-treemap` chart: fix legend layout issue


## v2.1.34

 - reset legend container height explicitly in horizontal direction to prevent side effect
   after config updated from vertical direction


## v2.1.33

 - `line` chart: use default 0 with `cutoff` to prevent NaN when rendering
 - chart.utils.legend
   - add sort.direction and sort.mode option for legend sorting feature,
     which providing more consistent result and simpler chart implementation
   - programmatically update legend container height in vertical layout direction
     for resolving potential layout issue in grid container


## v2.1.32

 - gracefully fails when @plotdb/konfit font widget is not found with warning message, in base block
 - add bundler tool and required libraries.


## v2.1.31

 - upgrade dependencies
 - `utils.axis`
   - use correct config for label / caption font size and family
   - remove unit in label font size
 - `pictogram` widget:
   - use alternative implementation (by potracing)
   - fix bug: `_idx` is missing
   - pending for previous Promise
   - correctly support legend position
   - support tip
   - support file object from konfig upload widget
 - `pie` widget:
   - tweak layout algorithm to preserve layout correctness
     when resizing canvas and relayouting legend
   - tweak code layout
   - bug fix: NaN in path d attribute if no value is bound, causing refresh failure.
 - `voronoi-treemap` widget:
   - tweak layout algorithm to preserve layout correctness
     when resizing canvas and relayouting legend
   - add an flag as explicit ticking indicator for determine should init code to be rendered.
 - `bar` widget:
   - add `sort.dimension` for choosing the dimension to sort
 - `taiwan-map` widget:
   - update data by replacing `臺` with `台`.
   - rename `legend.exp` to `legend.ticking.exp`
   - check `name` emptiness before working on it
 - `line` widget:
   - beautify sample data
   - bug fix: exception when mouse hovers on nonexisted line hidden by legend toggling in streamgraph mode

## v2.1.30

 - fix bug: `gauge` widget: prevent issue when no binding available
 - `taiwan-map` widget: support abbreviation feature name is we are working in a submap.
 - rename `scatter` to `delaunay` widget
 - add a new `scatter` widget
 - config: add `format` in tip config.
 - support `tip.format` config in `bubble`, `line`, `taiwan-map` and `pie` widgets
 - `pictogram` widget:
   - support input data without `cat` or `value`.
   - correctly support uploaded files.


## v2.1.29

 - fix bug: `taiwan-map` chart: `bottom` position of legend is incorrectly layouted


## v2.1.28

 - use `format` widget instead of `text` for formatting configs


## v2.1.27

 - taiwan-map chart:
   - remove redundant palette configuration
   - support generic configurations (background, color, margin, etc)
 - base chart: support chart margin (by setting padding of root)


## v2.1.26

 - chart.utils.tick:
   - refine tick gapping for better ticking resolution
   - calculate `delta` based on prettified extent to prevent orphan data
   - proper rounding to prevent floating point issue
   - keep original extent to remove empty ticks


## v2.1.25

 - chart.utils.tick: better tick gapping to prevent unused ticks.


## v2.1.24

 - line chart
   - support customized color for dot filling
   - correctly support linecap
   - support linejoin
   - tweak view size based on line stroke width
 - gauge chart
   - support better animation
   - support correct label rendering
   - auto resizing label
   - support unit customization
 - base chart
   - correctly support font position by also setting font family in root element
   - correctly config font size by setting font size separatedly


## v2.1.23

 - tweak axis padding range from 0 to 10 to 0 to 100


## v2.1.22

 - reset option of `tint.set` now depends on the given palette's signature if omitted.


## v2.1.21

 - fix bug: number parsing fails with non-string input


## v2.1.20

 - correctly parse numbers based on locale (default `en-US` and currently not customizable)
 - fix bug: bubble chart: color extent should be converted to number before calculation
 - fix bug: bubble chart: color of legend should be based on binding key so user can customize the mapping.
 - fix bug: bubble chart: reference of undefined variable when looking for area key


## v2.1.19

 - enable font rendering based on `cfg.font` field in base chart.


## v2.1.18

 - fix bug: `config` extend all objects instead of considering meta settings, leading incorrect palette length


## v2.1.17

 - bar chart: fix bug: prevent exception even if no name is bound
 - always normalize binding for multiple dimensions
 - also consider current config before applying default configuration for partially config


## v2.1.16

 - line chart:
   - support y axis cutoff
   - tweak sample data for testing y axis cutoff
 - utils.tint: add support of tag in color of palette.


## v2.1.15

 - pie chart: correctly support different legend position
 - percent-list: make label also selectable ( with event )
 - init `data` field with an empty array so we will have a dummy data even if parse failed to run.
 - audit fix to fix dependencies vulnerabilities


## v2.1.14

 - utils.tip: add `group` handler
 - bubble chart: show `group` in tip


## v2.1.13

 - bubble chart:
   - support label wrapping
   - explicitly add an id for each data for old / new bubble pairing
   - cache getBoundingClientRect! result
   - use correct key function in `g.label` binding
   - remove useless code
   - add sample code for hiding overwrapped text


## v2.1.12

 - add config preset `font`
 - bubble chart:
   - support label overflow tolerance
   - support adaptive label size
   - add `font` and `overflow` config for label
   - use variant length string in sample data for adapative label testing


## v2.1.11

 - support binding normalization based on `multiple` value of dimension definition.
 - pie chart: use chart.utils.config.from for configuration
 - rewrite parser which generates data based on dimension instead of binding
   to prevent unwanted data injected, and ensure array from dimensions with multiple flag


## v2.1.10

 - base chart: support font lib loading from konfig font widget
 - bubble chart: support removing animation
 - utils.axis: prepare caption.padding default value to prevent from SVG value NaN error
 - utils.legend: ensure flex box wrap
 - line chart:
   - ensure rank for even undefined data
   - correct y domain for bump chart with missing data


## v2.1.9

 - bubble chart:
   - tweak pie legend order in bottom position
   - add `contrast` option for pie wedges coloring
 - utils.axis / utils.config
   - add `padding` in caption config


## v2.1.8

 - utils.tint:
   - fix bug: incorrect variable name used in color idx in continuous mode
   - fix bug: incorrect continuous mapping function in boundary
   - remove useless code
 - utils.legend:
   - fix bug: layout.getNode called with incorrect name
   - support get data by calling data without parameter
 - utils.config:
   - add `tip` preset
 - utils.axis:
   - fix bug: caption still shows even if axis.enabled is false.
 - line chart:
   - fix bug: legend position doesn't work correctly
   - use chart.utils.config.from for configuration
   - proper popup formatting
   - tweak boundary by dot sizing
   - tweak layout in different legend position
 - fix bug: bar chart legend position doesn't work correctly
 - treemap chart
   - fix bug: treemap chart `unit-position` config typo
   - tweak unit label style when legend is in bottom position
   - proper support label formatting
   - tweak css for chart layout
 - bubble chart
   - use chart.utils.config.from for configuration
   - remove useless code
   - add unit in sample binding
   - support unit position option
   - unify unit value
   - tweak label position based on presence of name bind
   - extend pie colorscheme to `lightness`, `dark to light` and `light to dark`
   - add `pie-legend` for legend of wedges.
   - replace `d3.format` with `chart.utils.format`
   - correctly color bubbles based on color binding
   - show dimension name in tip if multiple wedges are shown
 - percent-list: use `chart.utils.config.from`


## v2.1.7

 - chart.utils.config: add label config
 - voronoi-treemap
   - try to hide outlier shape
   - add label config for label number format


## v2.1.6

 - line chart: add xaxis and yaxis configs
 - bar chart: fix bug: legend data should be update before `is-selected` is called.


## v2.1.5

 - support `position` and `enabled` option in `chart.utils.config.preset.legend`
 - voronoi treemap:
   - support default and legend options
   - add additional options in voronoi treemap to prevent lagging
 - bubble chart:
   - use default font config
   - tweak wedges colors
 - line chart:
   - tweak config
   - reset revision
 - rename various config in charts and utils
   - `tick-count` to `tick.count`
   - `tick-boundary-offset` to `tick.boundary-offset`
   - `dot-size` to `dot.size`
 - apply default config automatically when `config` is called.
 - support multiple config object in `config` api calls


## v2.1.4

 - bug fix: line chart
 - bug fix: in utils.legend: `_range` should be checked only if available
 - bug fix: in utils.axis: offset vertical legend by -1
 - upgrade modules for vulnerability fixing
 - support `ranges` mode in tint util
 - support exponential ticking
 - support ranges ticking in taiwan map
 - support additional configs in axis
 - enable additional configs in bar chart
 - bar chart:
   - check element before dancing
   - support legend toggling
   - support exit animation
 - set default options if they are available in base block
 - sync chart text for font
 - add default options in pie chart and percent list chart
 - use `willReadFrequently` to speedup wordcloud canvas rendering
 - bug fix: `force-init` boolean test should be `or` instead of `and` to make it work without other condition


## v2.1.3

 - wordcloud: support text-based color


## v2.1.2

 - bar chart:
   - correctly swap brush based on chart type
   - ignore `s` class rect from brush in tip handler. still disable tip since we can't make it work for now


## v2.1.1

 - bar chart:
   - support bi-direction brush
   - re-enable tip but ignore tip accessor from selection or brush overlay
   - separate g.bar and brush / selection into their own group to prevent potential issue
   - consider chart brush config as default enabled


## v2.1.0

 - bar & pie chart: also support `C` as name field type
 - make wordcloud work. also support font picker
 - voronoi-treemap: fix rendering issue when there is no data
 - support sunburst
 - `chart.utils.tint`: support discrete and continuous value mode
 - `chart.utils.legend`: prevent label wrapping
 - add `chart.utils.tick`, helper for generating ticks.
 - rewrite `taiwancounty` for better color mapping and labeling
 - fix bug: line chart: prevent exception when order is not bound
 - line chart: support additional mode:
   - layered area chart
   - full stacked area chart
   - multiple area chart
 - bubble chart:
   - support pie bubble
   - support legend toggling
   - tweak label
   - tweak coloring
 - curve bar: support additional configuration


## v2.0.1

 - update documentation
 - upgrade dependencies
 - use `ctx()` to replace `setCtx()` in `utils/tip.ls`


## v2.0.0

 - further minimize generated js file with mangling and compression
 - add `browser` field in `package.json`.
 - add `style` in `package.json`
 - upgrade modules
 - patch test code to make it work with upgraded modules
 - release with compact directory structure


## v1.0.3

 - fix bug: axis ticks still show even if axis is disabled
 - enhancement: allow non-array binding even if corresponding dimension is defined with multiple as true.
 - fix bug: tips in line streamgraph mode work incorrectly


## v1.0.2

 - release necessary files only
 - add `main` field in `package.json`.


## v1.0.1

 - dont `postinstall npx fedep` since it may lead to installation failure.


## v1.0.0

 - adopt `@plotdb/block` v4 syntax


## v0.0.3

 - upgrade @plotdb/block and related modules. add @loadingio/vscroll
 - support Promise-based sample function
 - change context of `sample` so we can access `cfg` directly in `sample`
 - add taiwancounty chart


## v0.0.2

 - use `palette` instead of `pal` in all charts, configurations and utils
 - rename `Chart` to `chart`.
 - rename `Aniloop` to `aniloop`
 - export to `window` only if `module` is not defined.
 - add config preset.
 - update pie bubble chart
 - tweak init and config flow. default config is now available.
