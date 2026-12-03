(function(){
  var ceNS, axis;
  ceNS = function(it){
    return document.createElementNS("http://www.w3.org/2000/svg", it);
  };
  axis = function(opt){
    var n, x$, y$, this$ = this;
    opt == null && (opt = {});
    this.dir = {
      "bottom": 0,
      "left": 2
    }[opt.direction || 'bottom'];
    this.name = opt.name || 'axis';
    this.layout = opt.layout || new layout({
      root: this.root
    });
    this._gridName = opt.grid || 'view';
    this._ticks = [];
    this._scale = opt.scale || function(it){
      return it;
    };
    this._format = chart.utils.format.simple;
    this._config(opt.cfg);
    this._map = {};
    this._n = n = {
      root: ceNS('g'),
      layout: this.layout.getNode(this.name),
      render: this.layout.getGroup(this.name),
      wrap: null,
      domain: ceNS('path')
    };
    n.render.appendChild(n.root);
    n.root.appendChild(n.domain);
    n.label = ceNS('text');
    n.label.textContent = '';
    x$ = n.label;
    x$.setAttribute('dominant-baseline', 'hanging');
    x$.setAttribute('text-anchor', 'middle');
    n.root.appendChild(n.label);
    n.sideNote = [0, 1].map(function(i){
      var ret, x$;
      ret = ceNS('text');
      ret.textContent = '';
      x$ = ret;
      x$.setAttribute('dominant-baseline', 'hanging');
      x$.setAttribute('text-anchor', ['start', 'end'][i]);
      return n.root.appendChild(ret);
    });
    this.wrapper();
    y$ = this.layout;
    y$.on('update', function(){
      return this$.update();
    });
    y$.on('render', function(){
      return this$.render();
    });
    return this;
  };
  axis.prototype = import$(Object.create(Object.prototype), {
    wrapper: function(){
      var n, ref$;
      n = this._n;
      if (n.wrap && n.wrap.parentNode) {
        n.wrap.parentNode.removeChild(n.wrap);
      }
      n.wrap = document.createElement('div');
      import$((ref$ = n.wrap.style, ref$.visibility = 'hidden', ref$.position = 'absolute', ref$.top = 0, ref$.left = 0, ref$.pointerEvents = 'none', ref$.userSelect = 'none', ref$.zIndex = 0, ref$.wordBreak = "break-all", ref$.lineHeight = '.95em', ref$), this.dir < 2 && this.cfg.textWidth != null
        ? {
          whiteSpace: 'wrap',
          width: ((ref$ = this.cfg.textWidth) > 1 ? ref$ : 1) + "em"
        }
        : {
          whiteSpace: 'pre',
          width: '4em'
        });
      return n.layout.appendChild(n.wrap);
    },
    _config: function(c){
      var ref$, this$ = this;
      c == null && (c = {});
      this.cfg = {
        grid: {},
        tick: {
          inner: 8
        },
        baseline: {},
        label: {
          padding: 1,
          direction: 'horizontal',
          gap: 1.5,
          strategy: 'stride',
          tolerance: 0.2,
          shrink: false,
          minSize: 8
        },
        caption: {
          padding: 1
        },
        enabled: c.enabled,
        sideNoteStart: {
          padding: 1
        },
        sideNoteEnd: {
          padding: 1
        }
      };
      ['grid', 'tick', 'baseline', 'label', 'caption', 'sideNoteStart', 'sideNoteEnd'].map(function(n){
        return import$(this$.cfg[n], c[n] || {});
      });
      (ref$ = this.cfg.label).font || (ref$.font = {});
      (ref$ = this.cfg.caption).font || (ref$.font = {});
      (ref$ = this.cfg.sideNoteStart).font || (ref$.font = {});
      (ref$ = this.cfg.sideNoteEnd).font || (ref$.font = {});
      return this.format(this.cfg.label.format);
    },
    config: function(c){
      if (!(c != null)) {
        return this.cfg;
      }
      this._config(c);
      return this.wrapper();
    },
    format: function(f){
      if (!(f != null)) {
        return this._format;
      }
      return this._format = typeof f === 'string'
        ? chart.utils.format.from(f)
        : f || chart.utils.format.simple;
    },
    scale: function(it){
      if (it != null) {
        return this._scale = it;
      } else {
        return this._scale;
      }
    },
    caption: function(it){
      if (arguments.length) {
        this._caption = it;
      }
      if (!this.cfg.enabled || (this.cfg.caption.show != null && !this.cfg.caption.show)) {
        return this._n.label.textContent = '';
      } else {
        return this._n.label.textContent = this.cfg.caption.text || this._caption || '';
      }
    },
    update: function(){},
    ticks: function(ticks){
      /* (v)alue -> (c)oordinate -> (t)ext -> (n)odes: { g(group), p(path), t(text) } */
      var map, size, unit, count, itr, ref$, ends, k, v, this$ = this;
      map = {};
      size = this._n.layout.getBoundingClientRect()[this.dir < 2 ? 'width' : 'height'];
      unit = this.dir < 2 && (this.cfg.label.direction || 'horizontal') === 'horizontal'
        ? 25
        : (this._n.wrap.style.fontSize = this.cfg.label.font.size ? this.cfg.label.font.size + "" : '', 1.1 * (parseFloat(getComputedStyle(this._n.wrap).fontSize) || 12));
      count = Math.round(4 * size / unit);
      itr = (ref$ = Math.ceil(ticks.length / (count > 1 ? count : 1))) > 1 ? ref$ : 1;
      ends = this.cfg.label.strategy === 'ends';
      this._ticks = ticks.filter(function(d, i){
        return !(i % itr) || (ends && i === ticks.length - 1);
      }).map(function(o){
        var ref$, key$;
        if (typeof o !== 'object') {
          o = {
            v: o
          };
        }
        return map[o.v] = import$((ref$ = this$._map)[key$ = o.v] || (ref$[key$] = {}), o);
      });
      for (k in ref$ = this._map) {
        v = ref$[k];
        if (!map[k]) {
          v.n.g.parentNode.removeChild(v.n.g);
        }
      }
      this._map = map;
      return this._ticks.filter(function(o){
        return !o.n;
      }).map(function(o){
        o.n = {
          g: ceNS('g'),
          p: ceNS('path'),
          t: ceNS('g')
        };
        o.n.g.appendChild(o.n.p);
        o.n.g.appendChild(o.n.t);
        this$._n.root.appendChild(o.n.g);
        if (isNaN(+o.v)) {
          return o.t = o.v;
        }
      });
    },
    render: function(){
      var n, isHorizon, wrap, ticks, ref$, box, draw, mm3, md3, x$, yoff, stacked, d, i, gap, min, over, em, size, i$, h, this$ = this;
      n = this._n;
      isHorizon = this.dir < 2;
      wrap = n.wrap;
      wrap.style.fontSize = this.cfg.label.font.size ? this.cfg.label.font.size + "" || '' : void 8;
      wrap.setAttribute('class', (this.cfg.label.font.family || {}).className || '');
      ticks = this._ticks;
      if (this.cfg.enabled != null && !this.cfg.enabled) {
        if (isHorizon) {
          ref$ = n.layout.style;
          ref$.height = "0px";
          ref$.paddingTop = "0";
          ref$.paddingBottom = "0";
        } else {
          ref$ = n.layout.style;
          ref$.width = "0px";
          ref$.paddingLeft = "0";
          ref$.paddingRight = "0";
        }
        n.domain.style.display = 'none';
        ticks.map(function(o){
          return o.n.g.style.display = 'none';
        });
        return;
      } else {
        if (isHorizon) {
          ref$ = n.layout.style;
          ref$.height = "";
          ref$.paddingTop = "";
          ref$.paddingBottom = "";
        } else {
          ref$ = n.layout.style;
          ref$.width = "";
          ref$.paddingLeft = "";
          ref$.paddingRight = "";
        }
        n.domain.style.display = '';
        ticks.map(function(o){
          return o.n.g.style.display = '';
        });
      }
      box = n.layout.getBoundingClientRect();
      ref$ = n.domain.style;
      ref$.strokeWidth = 1;
      ref$.stroke = 'currentColor';
      ref$.fill = 'none';
      draw = function(){
        var fontSize;
        fontSize = getComputedStyle(wrap).fontSize;
        return ticks.map(function(o, idx){
          var pos;
          pos = !idx
            ? 0
            : idx === ticks.length - 1 ? 2 : 1;
          wrap.textContent = o._t;
          wrap.style.textAlign = isHorizon
            ? ['left', 'center', 'right'][pos]
            : ['right', 'left'][this$.dir - 2];
          o.n.tt = wrapSvgText({
            node: wrap
          });
          o.n.t.style.fontSize = fontSize;
          o.n.t.style.fill = this$.cfg.label.color;
          o.n.t.textContent = '';
          o.n.t.appendChild(o.n.tt);
          return o.n.t.setAttribute('class', (this$.cfg.label.font || {}).className || '');
        });
      };
      ticks.map(function(o, idx){
        var ref$;
        o._c = o.c != null
          ? o.c
          : this$._scale(o.v) + (this$._scale.bandwidth ? this$._scale.bandwidth() / 2 : 0);
        o._t = o.t != null
          ? o.t
          : this$._format(o.v);
        return ref$ = o.n.p.style, ref$.strokeWidth = 1, ref$.stroke = 'currentColor', ref$.fill = 'none', ref$;
      });
      draw();
      ticks.sort(function(a, b){
        return a._c - b._c;
      });
      n.domain.style.stroke = this.cfg.baseline.show ? this.cfg.baseline.color : 'none';
      mm3 = (this.cfg.caption.position || 0) % 3;
      md3 = Math.floor((this.cfg.caption.position || 0) / 3);
      x$ = n.label;
      x$.setAttribute('text-anchor', ['start', 'middle', 'end'][mm3]);
      x$.setAttribute('dominant-baseline', ['baseline', 'hanging'][md3]);
      n.sideNote.map(function(n, i){
        var pos;
        pos = (this$.cfg[['sideNoteStart', 'sideNoteEnd'][i]] || {}).position || 0;
        return n.setAttribute('dominant-baseline', ['baseline', 'hanging'][pos]);
      });
      if (isHorizon) {
        n.domain.setAttribute('d', "M0 0L" + box.width + " 0Z");
        n.label.setAttribute('x', box.width / 2);
        n.label.setAttribute('x', [2, box.width / 2, box.width - 2][mm3]);
      } else {
        n.domain.setAttribute('d', "M0 0L0 " + box.height + "Z");
        yoff = [2, box.height / 2, box.height - 2][mm3];
        n.label.setAttribute("transform", "translate(0," + yoff + ") rotate(90)");
      }
      ticks.map(function(o){
        return o.box = o.n.t.getBBox();
      });
      stacked = !isHorizon || this.cfg.label.direction === 'vertical';
      if (this.cfg.label.shrink && stacked && ticks.length > 1) {
        d = Math.min.apply(Math, (function(){
          var i$, to$, results$ = [];
          for (i$ = 0, to$ = ticks.length - 1; i$ < to$; ++i$) {
            i = i$;
            results$.push(Math.abs(ticks[i + 1]._c - ticks[i]._c));
          }
          return results$;
        }()));
        gap = 0.15 * (this.cfg.label.gap != null ? this.cfg.label.gap : 1.5);
        min = this.cfg.label.minSize != null ? this.cfg.label.minSize : 8;
        over = function(em){
          return Math.max.apply(Math, ticks.map(function(it){
            if (isHorizon) {
              return it.box.width;
            } else {
              return it.box.height;
            }
          })) + gap * em - d;
        };
        em = parseFloat(getComputedStyle(wrap).fontSize) || 16;
        size = em;
        for (i$ = 0; i$ < 12; ++i$) {
          i = i$;
          if (over(size) <= 0 || size <= min) {
            break;
          }
          h = over(size) + d - gap * size;
          size = Math.max(min, Math.floor(10 * Math.min(size - 0.5, size * d / (h + gap * size))) / 10);
          wrap.style.fontSize = size + "px";
          draw();
          ticks.map(fn$);
        }
      }
      return this.adjust();
      function fn$(o){
        return o.box = o.n.t.getBBox();
      }
    },
    adjust: function(){
      var ticks, isHorizon, em, gapOf, gap, fits, place, modes, allIdx, res$, i$, to$, i, len$, mode, sel, k, tol, ref$, lo, hi, pick, even, p, idx, picked, shown, mm3, md3, size, delta, box, xoff, yoff, this$ = this;
      ticks = this._ticks;
      isHorizon = this.dir < 2;
      em = parseFloat(getComputedStyle(this._n.wrap).fontSize) || 16;
      gapOf = function(mode){
        var stacked;
        stacked = !isHorizon || mode === 'vertical';
        return em * (this$.cfg.label.gap != null ? this$.cfg.label.gap : 1.5) * (stacked ? 0.15 : 1);
      };
      gap = gapOf(isHorizon ? 'horizontal' : 'stacked');
      fits = function(idx){
        var prev, i$, len$, i, tick;
        prev = null;
        for (i$ = 0, len$ = idx.length; i$ < len$; ++i$) {
          i = idx[i$];
          tick = ticks[i];
          if (prev != null && tick._start - (prev._start + prev._size) < gap) {
            return false;
          }
          prev = tick;
        }
        return true;
      };
      place = function(tick, idx, mode){
        var vertical, angled, ang, ref$, cos, sin, pos, coord, box, offset, doOffset, r, toff;
        vertical = isHorizon && mode === 'vertical';
        angled = isHorizon && mode === 'angled';
        ang = this$.cfg.label.angle != null ? this$.cfg.label.angle : 45;
        ref$ = [Math.cos(ang * Math.PI / 180), Math.sin(ang * Math.PI / 180)], cos = ref$[0], sin = ref$[1];
        pos = !idx
          ? 0
          : idx === ticks.length - 1 ? 2 : 1;
        coord = tick._c;
        box = tick.box;
        offset = {
          x: -box.x,
          y: -box.y
        };
        doOffset = this$._scale.bandwidth
          ? false
          : this$.cfg.tick.boundaryOffset != null
            ? !!this$.cfg.tick.boundaryOffset
            : this$.dir < 2 ? true : false;
        r = vertical
          ? 1 / 2
          : doOffset
            ? pos / 2
            : 1 / 2;
        if (vertical) {
          offset.x -= box.width;
          offset.y -= box.height * r;
        } else if (angled) {
          offset.x -= box.width;
        } else if (isHorizon) {
          offset.x -= box.width * r;
        } else {
          offset.y -= box.height * r;
        }
        tick.n.tt.setAttribute('transform', "translate(" + offset.x + "," + offset.y + ")");
        tick._size = vertical
          ? box.height
          : angled
            ? box.width * cos + box.height * sin
            : box[isHorizon ? 'width' : 'height'];
        tick._sizeAlt = vertical
          ? box.width
          : angled
            ? box.width * sin + box.height * cos
            : box[isHorizon ? 'height' : 'width'];
        tick._start = angled
          ? coord - box.width * cos
          : coord - tick._size * r;
        if (isHorizon) {
          tick.n.g.setAttribute('transform', "translate(" + coord + ",0)");
          tick.n.p.setAttribute('d', "M0 0L0 " + this$.cfg.tick.inner);
          toff = this$.cfg.tick.inner + this$.cfg.label.padding;
          tick.n.t.setAttribute('transform', ("translate(0," + toff + ")") + (vertical
            ? " rotate(-90)"
            : angled ? " rotate(" + (-ang) + ")" : ""));
        } else {
          tick.n.g.setAttribute('transform', "translate(0," + coord + ")");
          tick.n.p.setAttribute('d', "M0 0L-" + this$.cfg.tick.inner + " 0");
          tick.n.t.setAttribute('transform', "translate(" + (-this$.cfg.tick.inner - tick._sizeAlt - 1 - this$.cfg.label.padding) + ",0)");
        }
        return tick.n.p.style.stroke = this$.cfg.tick.color || '';
      };
      modes = isHorizon && this.cfg.label.direction === 'auto'
        ? ['horizontal', 'angled', 'vertical']
        : [this.cfg.label.direction || 'horizontal'];
      res$ = [];
      for (i$ = 0, to$ = ticks.length; i$ < to$; ++i$) {
        i = i$;
        res$.push(i);
      }
      allIdx = res$;
      for (i$ = 0, len$ = modes.length; i$ < len$; ++i$) {
        mode = modes[i$];
        gap = gapOf(mode);
        ticks.map(fn$);
        if (fits(allIdx)) {
          break;
        }
      }
      sel = [0];
      if (ticks.length > 1) {
        if (this.cfg.label.strategy !== 'ends') {
          k = 1;
          while (k < ticks.length && !fits((fn1$()))) {
            k++;
          }
          res$ = [];
          for (i$ = 0, to$ = ticks.length; k < 0 ? i$ > to$ : i$ < to$; i$ += k) {
            i = i$;
            res$.push(i);
          }
          sel = res$;
        } else {
          tol = this.cfg.label.tolerance != null ? this.cfg.label.tolerance : 0.2;
          ref$ = [ticks[0]._c, ticks[ticks.length - 1]._c], lo = ref$[0], hi = ref$[1];
          pick = function(p){
            var ret, i$, i, target, best, j$, to$, j;
            ret = [];
            for (i$ = 0; i$ <= p; ++i$) {
              i = i$;
              target = lo + (hi - lo) * i / p;
              best = 0;
              for (j$ = 1, to$ = ticks.length; j$ < to$; ++j$) {
                j = j$;
                if (Math.abs(ticks[j]._c - target) < Math.abs(ticks[best]._c - target)) {
                  best = j;
                }
              }
              if (ret[ret.length - 1] !== best) {
                ret.push(best);
              }
            }
            return ret;
          };
          even = function(idx){
            var mean, i$, to$, i, d;
            if (idx.length < 3) {
              return true;
            }
            mean = (ticks[idx[idx.length - 1]]._c - ticks[idx[0]]._c) / (idx.length - 1);
            if (!mean) {
              return true;
            }
            for (i$ = 0, to$ = idx.length - 1; i$ < to$; ++i$) {
              i = i$;
              d = ticks[idx[i + 1]]._c - ticks[idx[i]]._c;
              if (Math.abs(d - mean) > mean * tol + 0.5) {
                return false;
              }
            }
            return true;
          };
          for (i$ = ticks.length - 1; i$ >= 1; --i$) {
            p = i$;
            idx = pick(p);
            if (idx.length > 1 && even(idx) && fits(idx)) {
              sel = idx;
              break;
            }
          }
        }
      }
      picked = {};
      sel.map(function(it){
        return picked[it] = true;
      });
      ticks.map(function(tick, i){
        return tick.n.t.style.opacity = picked[i] ? 1 : 0;
      });
      this._picked = picked;
      this._gap = gap;
      this._peeked = null;
      shown = ticks.filter(function(tick, i){
        return picked[i];
      });
      this._grid(ticks);
      this._n.label.style.fill = this.cfg.caption.color;
      this._n.label.style.fontSize = this.cfg.caption.font.size ? this.cfg.caption.font.size + "" || '' : void 8;
      this._n.label.setAttribute('class', (this.cfg.caption.font.family || {}).className || '');
      this.caption();
      this._n.sideNote.map(function(n, i){
        var cfg, font;
        cfg = this$.cfg[['sideNoteStart', 'sideNoteEnd'][i]] || {};
        font = cfg.font || {};
        n.textContent = !cfg.show
          ? ''
          : cfg.text || '';
        n.style.fill = cfg.color;
        n.style.fontSize = font.size ? font.size + "" || '' : void 8;
        return n.setAttribute('class', (font.family || {}).className || '');
      });
      mm3 = (this.cfg.caption.position || 0) % 3;
      md3 = Math.floor((this.cfg.caption.position || 0) / 3);
      size = Math.max.apply(Math, [0].concat(shown.map(function(it){
        return it._sizeAlt;
      })));
      delta = this.cfg.tick.inner + this.cfg.label.padding + this.cfg.caption.padding + size;
      if (this.dir < 2) {
        this._n.label.setAttribute('y', [-2, delta][md3]);
        this._n.layout.style.height = (delta + this._n.label.getBoundingClientRect().height) + "px";
        box = this._n.layout.getBoundingClientRect();
        return this._n.sideNote.map(function(n, i){
          var cfg, pos;
          cfg = this$.cfg[['sideNoteStart', 'sideNoteEnd'][i]] || {};
          pos = cfg.position || 0;
          n.setAttribute('x', [2, box.width - 2][i]);
          return n.setAttribute('y', [-2 - cfg.padding, delta + cfg.padding][pos]);
        });
      } else {
        this._n.label.setAttribute('x', 0);
        this._n.label.setAttribute('y', 0);
        this._n.layout.style.width = (delta + this._n.label.getBoundingClientRect().width) + "px";
        box = this._n.layout.getBoundingClientRect();
        xoff = [2, -delta - 2][md3];
        yoff = [2, box.height / 2, box.height - 2][mm3];
        this._n.label.setAttribute('transform', "translate(" + xoff + "," + yoff + ") rotate(90)");
        this._n.root.setAttribute('transform', "translate(" + (box.width - 1) + ",0)");
        return this._n.sideNote.map(function(n, i){
          var cfg, pos, xoff, yoff;
          cfg = this$.cfg[['sideNoteStart', 'sideNoteEnd'][i]] || {};
          pos = cfg.position || 0;
          xoff = [2 + cfg.padding, -delta - 2 - cfg.padding][pos];
          yoff = [2, box.height - 2][i];
          return n.setAttribute('transform', "translate(" + xoff + "," + yoff + ") rotate(90)");
        });
      }
      function fn$(tick, i){
        return place(tick, i, mode);
      }
      function fn1$(){
        var i$, step$, to$, results$ = [];
        for (i$ = 0, to$ = ticks.length, step$ = k; step$ < 0 ? i$ > to$ : i$ < to$; i$ += step$) {
          i = i$;
          results$.push(i);
        }
        return results$;
      }
    }
  });
  axis.prototype.peek = function(v){
    var ticks, hit, gap, overlap, this$ = this;
    ticks = this._ticks;
    if (!(ticks && ticks.length && this._picked)) {
      return;
    }
    hit = v != null ? ticks.find(function(t){
      return t.v === v || t.v + "" === v + "";
    }) : null;
    if (hit && this._picked[ticks.indexOf(hit)]) {
      hit = null;
    }
    if (hit === this._peeked) {
      return;
    }
    this._peeked = hit;
    gap = this._gap || 0;
    overlap = function(a, b){
      return !(a._start + a._size + gap <= b._start || b._start + b._size + gap <= a._start);
    };
    return ticks.map(function(t, i){
      return t.n.t.style.opacity = !hit
        ? this$._picked[i] ? 1 : 0
        : t === hit
          ? 1
          : !this$._picked[i]
            ? 0
            : overlap(t, hit) ? 0 : 1;
    });
  };
  axis.prototype._grid = function(ticks){
    var cfg, g, box, abox, ref$, ox, oy, i$, len$, tick, n, x1, y1, x2, y2, results$ = [];
    cfg = this.cfg.grid || {};
    g = cfg.show ? (function(){
      try {
        return this.layout.getGroup(this._gridName);
      } catch (e$) {}
    }.call(this)) : null;
    box = g ? (function(){
      try {
        return this.layout.getBox(this._gridName);
      } catch (e$) {}
    }.call(this)) : null;
    if (!(g && box && box.width && box.height)) {
      if (this._n.grid && this._n.grid.parentNode) {
        this._n.grid.parentNode.removeChild(this._n.grid);
      }
      return;
    }
    if (!this._n.grid) {
      this._n.grid = ceNS('g');
      this._n.grid.setAttribute('data-type', 'grid');
      this._n.grid.style.pointerEvents = 'none';
    }
    if (this._n.grid.parentNode !== g) {
      g.insertBefore(this._n.grid, g.firstChild);
    }
    this._n.grid.textContent = '';
    abox = this.layout.getBox(this.name);
    ref$ = [abox.x - box.x, abox.y - box.y], ox = ref$[0], oy = ref$[1];
    for (i$ = 0, len$ = ticks.length; i$ < len$; ++i$) {
      tick = ticks[i$];
      n = ceNS('line');
      ref$ = this.dir < 2
        ? [ox + tick._c, 0, ox + tick._c, box.height]
        : [0, oy + tick._c, box.width, oy + tick._c], x1 = ref$[0], y1 = ref$[1], x2 = ref$[2], y2 = ref$[3];
      n.setAttribute('x1', x1);
      n.setAttribute('y1', y1);
      n.setAttribute('x2', x2);
      n.setAttribute('y2', y2);
      import$(n.style, {
        stroke: cfg.color || 'currentColor',
        strokeWidth: cfg.width != null ? cfg.width : 1,
        opacity: cfg.opacity != null ? cfg.opacity : 0.12
      });
      if (cfg.dash) {
        n.style.strokeDasharray = cfg.dash;
      }
      results$.push(this._n.grid.appendChild(n));
    }
    return results$;
  };
  if (typeof chart != 'undefined' && chart !== null) {
    (chart.utils || (chart.utils = {})).axis = axis;
  }
  function import$(obj, src){
    var own = {}.hasOwnProperty;
    for (var key in src) if (own.call(src, key)) obj[key] = src[key];
    return obj;
  }
}).call(this);
