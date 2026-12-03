(function(){
  var svgns, handleSize, brush;
  svgns = "http://www.w3.org/2000/svg";
  handleSize = 6;
  brush = function(opt){
    opt == null && (opt = {});
    this.dir = opt.dir === 'y' ? 'y' : 'x';
    this._extent = [[0, 0], [1, 1]];
    this._sel = null;
    this._g = null;
    this.evtHandler = {};
    return this;
  };
  brush.prototype = import$(Object.create(Object.prototype), {
    on: function(n, cb){
      var this$ = this;
      return (Array.isArray(n)
        ? n
        : [n]).map(function(n){
        var ref$;
        return ((ref$ = this$.evtHandler)[n] || (ref$[n] = [])).push(cb);
      });
    },
    fire: function(n){
      var v, res$, i$, to$, ref$, len$, cb, results$ = [];
      res$ = [];
      for (i$ = 1, to$ = arguments.length; i$ < to$; ++i$) {
        res$.push(arguments[i$]);
      }
      v = res$;
      for (i$ = 0, len$ = (ref$ = this.evtHandler[n] || []).length; i$ < len$; ++i$) {
        cb = ref$[i$];
        results$.push(cb.apply(this, v));
      }
      return results$;
    },
    extent: function(e){
      if (!arguments.length) {
        return this._extent;
      }
      this._extent = e;
      this._render();
      return this;
    },
    selection: function(){
      if (this._sel) {
        return this._sel.slice();
      } else {
        return null;
      }
    },
    attached: function(){
      return !!this._g;
    },
    _span: function(){
      var i;
      i = this.dir === 'x' ? 0 : 1;
      return [this._extent[0][i], this._extent[1][i]];
    },
    _emit: function(type, evt){
      return this.fire(type, {
        type: type,
        selection: this.selection(),
        sourceEvent: evt || null,
        target: this
      });
    },
    move: function(sel, evt){
      var this$ = this;
      this._sel = sel != null ? [+sel[0], +sel[1]] : null;
      this._render();
      ['start', 'brush', 'end'].map(function(it){
        return this$._emit(it, evt);
      });
      return this;
    },
    clear: function(evt){
      return this.move(null, evt);
    },
    attach: function(g){
      var mk, ends, cursor, this$ = this;
      if (this._g !== g) {
        if (this._g) {
          this.detach();
        }
        if (g.__brush && g.__brush !== this) {
          g.__brush.detach();
        }
        g.__brush = this;
        this._g = g;
        g.setAttribute('fill', 'none');
        g.setAttribute('pointer-events', 'all');
        if (((typeof navigator != 'undefined' && navigator !== null) && navigator.maxTouchPoints) || 'ontouchstart' in g) {
          g.style.touchAction = 'none';
          g.style.setProperty('-webkit-tap-highlight-color', "rgba(0,0,0,0)");
        }
        mk = function(cls, type, attrs){
          var n, k, v;
          attrs == null && (attrs = {});
          n = g.querySelector(":scope > rect." + cls.split(' ').join('.')) || g.appendChild(document.createElementNS(svgns, 'rect'));
          n.setAttribute('class', cls);
          n.__data__ = {
            type: type
          };
          for (k in attrs) {
            v = attrs[k];
            n.setAttribute(k, v);
          }
          return n;
        };
        ends = this.dir === 'x'
          ? ['w', 'e']
          : ['n', 's'];
        cursor = this.dir === 'x' ? 'ew-resize' : 'ns-resize';
        this._n = {
          overlay: mk('overlay', 'overlay', {
            "pointer-events": 'all',
            cursor: 'crosshair'
          }),
          selection: mk('selection', 'selection', {
            cursor: 'move',
            fill: '#777',
            "fill-opacity": 0.3,
            stroke: '#fff',
            "shape-rendering": 'crispEdges'
          }),
          handle: ends.map(function(t){
            return mk("handle handle--" + t, t, {
              cursor: cursor
            });
          })
        };
        g.addEventListener('pointerdown', this._down = function(e){
          return this$._start(e);
        });
      }
      this._render();
      return this;
    },
    detach: function(){
      var i$, ref$, len$, n;
      if (!this._g) {
        return;
      }
      this._g.removeEventListener('pointerdown', this._down);
      for (i$ = 0, len$ = (ref$ = [this._n.overlay, this._n.selection].concat(this._n.handle)).length; i$ < len$; ++i$) {
        n = ref$[i$];
        if (n.parentNode) {
          n.parentNode.removeChild(n);
        }
      }
      if (this._g.__brush === this) {
        this._g.__brush = null;
      }
      return this._g = null;
    },
    _render: function(){
      var ref$, ref1$, x0, y0, x1, y1, x$, i$, len$, n, a, b, sx0, sy0, sx1, sy1, y$, h, this$ = this;
      if (!this._g) {
        return;
      }
      ref$ = this._extent, ref1$ = ref$[0], x0 = ref1$[0], y0 = ref1$[1], ref1$ = ref$[1], x1 = ref1$[0], y1 = ref1$[1];
      x$ = this._n.overlay;
      x$.setAttribute('x', x0);
      x$.setAttribute('y', y0);
      x$.setAttribute('width', x1 - x0);
      x$.setAttribute('height', y1 - y0);
      if (!this._sel) {
        for (i$ = 0, len$ = (ref$ = [this._n.selection].concat(this._n.handle)).length; i$ < len$; ++i$) {
          n = ref$[i$];
          n.style.display = 'none';
          ['x', 'y', 'width', 'height'].map(fn$);
        }
        return;
      }
      ref$ = this._sel, a = ref$[0], b = ref$[1];
      ref$ = this.dir === 'x'
        ? [a, y0, b, y1]
        : [x0, a, x1, b], sx0 = ref$[0], sy0 = ref$[1], sx1 = ref$[2], sy1 = ref$[3];
      y$ = this._n.selection;
      y$.style.display = '';
      y$.setAttribute('x', sx0);
      y$.setAttribute('y', sy0);
      y$.setAttribute('width', sx1 - sx0);
      y$.setAttribute('height', sy1 - sy0);
      h = handleSize / 2;
      return this._n.handle.map(function(n, i){
        n.style.display = '';
        if (this$.dir === 'x') {
          n.setAttribute('x', (i ? sx1 : sx0) - h);
          n.setAttribute('y', sy0 - h);
          n.setAttribute('width', handleSize);
          return n.setAttribute('height', sy1 - sy0 + handleSize);
        } else {
          n.setAttribute('x', sx0 - h);
          n.setAttribute('y', (i ? sy1 : sy0) - h);
          n.setAttribute('width', sx1 - sx0 + handleSize);
          return n.setAttribute('height', handleSize);
        }
      });
      function fn$(it){
        return n.removeAttribute(it);
      }
    },
    _pos: function(e){
      var m, p;
      m = this._g.getScreenCTM();
      if (!m) {
        return 0;
      }
      p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
      if (this.dir === 'x') {
        return p.x;
      } else {
        return p.y;
      }
    },
    _start: function(e){
      var type, ref$, lo, hi, clamp, p0, s0, mode, moved, upd, mv, up, this$ = this;
      if (e.button != null && e.button !== 0) {
        return;
      }
      type = (e.target.__data__ || {}).type;
      if (!type) {
        return;
      }
      e.stopImmediatePropagation();
      e.preventDefault();
      ref$ = this._span(), lo = ref$[0], hi = ref$[1];
      clamp = function(v){
        var ref$;
        return (ref$ = v > lo ? v : lo) < hi ? ref$ : hi;
      };
      p0 = this._pos(e);
      s0 = this._sel ? this._sel.slice() : null;
      mode = type === 'selection'
        ? 'move'
        : (type === 'w' || type === 'n') && s0
          ? 'lo'
          : (type === 'e' || type === 's') && s0 ? 'hi' : 'new';
      if (mode === 'new') {
        p0 = clamp(p0);
      }
      moved = false;
      this._emit('start', e);
      upd = function(e){
        var p, d, ref$, ref1$, ref2$, anchor;
        p = this$._pos(e);
        if (mode === 'move') {
          d = p - p0;
          d = (ref$ = d > (ref2$ = lo - s0[0]) ? d : ref2$) < (ref1$ = hi - s0[1]) ? ref$ : ref1$;
          this$._sel = [s0[0] + d, s0[1] + d];
        } else {
          anchor = mode === 'new'
            ? p0
            : mode === 'lo'
              ? s0[1]
              : s0[0];
          p = clamp(p);
          this$._sel = [Math.min(anchor, p), Math.max(anchor, p)];
        }
        this$._render();
        return this$._emit('brush', e);
      };
      mv = function(e){
        moved = true;
        return upd(e);
      };
      up = function(e){
        var noclick;
        window.removeEventListener('pointermove', mv);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('pointercancel', up);
        if (!moved && mode !== 'move') {
          this$._sel = null;
        }
        if (this$._sel && this$._sel[0] === this$._sel[1]) {
          this$._sel = null;
        }
        this$._render();
        if (moved) {
          noclick = function(e){
            e.stopImmediatePropagation();
            return e.preventDefault();
          };
          window.addEventListener('click', noclick, true);
          setTimeout(function(){
            return window.removeEventListener('click', noclick, true);
          }, 0);
        }
        return this$._emit('end', e);
      };
      window.addEventListener('pointermove', mv);
      window.addEventListener('pointerup', up);
      return window.addEventListener('pointercancel', up);
    }
  });
  if (typeof chart != 'undefined' && chart !== null) {
    (chart.utils || (chart.utils = {})).brush = brush;
  }
  function import$(obj, src){
    var own = {}.hasOwnProperty;
    for (var key in src) if (own.call(src, key)) obj[key] = src[key];
    return obj;
  }
}).call(this);
