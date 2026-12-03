(function(){
var debounce;
debounce = function(f, o){
  var ref$, l, ret;
  if (typeof f === 'number' && !(o != null)) {
    return new Promise(function(res){
      return setTimeout(res, f);
    });
  }
  if (typeof o === 'function') {
    ref$ = [o, f], f = ref$[0], o = ref$[1];
  }
  o = o || {};
  ref$ = typeof f === 'object'
    ? [f.func, f]
    : [
      f, {
        delay: typeof o === 'object' ? o.delay || 750 : o
      }
    ], f = ref$[0], o = ref$[1];
  l = {};
  ret = function(){
    var args, res$, i$, to$, used, delay, p, this$ = this;
    res$ = [];
    for (i$ = 0, to$ = arguments.length; i$ < to$; ++i$) {
      res$.push(arguments[i$]);
    }
    args = res$;
    used = false;
    delay = ret.delay.value || o.delay || 750;
    ret.delay.value = 0;
    p = new Promise(function(res, rej){
      if (used) {
        return;
      }
      if (l.h) {
        ret.clear();
      }
      l.res = res;
      l.rej = rej;
      return l.h = setTimeout(function(){
        var r;
        r = f.apply(this$, args);
        if (r && typeof r.then === 'function') {
          r.then(function(){
            var a, res$, i$, to$;
            res$ = [];
            for (i$ = 0, to$ = arguments.length; i$ < to$; ++i$) {
              res$.push(arguments[i$]);
            }
            a = res$;
            return res.apply(null, a);
          });
        } else {
          res(r);
        }
        return l.res = null, l.rej = null, l.h = 0, l;
      }, delay);
    });
    p.now = function(){
      used = true;
      ret.clear();
      return f.apply(this$, args);
    };
    p.cancel = function(){
      return ret.clear();
    };
    return p;
  };
  ret.clear = function(){
    clearTimeout(l.h);
    if (l.res) {
      l.res(null);
    }
    return l.h = 0, l.res = null, l.rej = null, l;
  };
  ret.delay = function(it){
    ret.delay.value = it;
    return ret;
  };
  return ret;
};
if (typeof chart != 'undefined' && chart !== null) {
  (chart.utils || (chart.utils = {})).debounce = debounce;
}
var module = {exports: {}};
(function(){
  var svgns, _np, _nparse, _snum, _isNumeric, _alignDim, _parseSubset, _isDataframe, _isNum, _isDate, _frameList, _rgb, bindScope, parent, aniloop, visibilityObserver, resizeObserver, withDefault, defaultConfig, chart, fillFontTabinfo;
  svgns = "http://www.w3.org/2000/svg";
  _np = function(lc){
    var format, parts, numerals, index;
    format = new Intl.NumberFormat(lc);
    parts = format.formatToParts(12345.6);
    numerals = Array.from({
      length: 10
    }).map(function(_, i){
      return format.format(i);
    });
    index = new Map(numerals.map(function(d, i){
      return [d, i];
    }));
    this._group = new RegExp("[" + parts.find(function(d){
      return deepEq$(d.type, 'group', '===');
    }).value + "]", 'g');
    this._decimal = new RegExp("[" + parts.find(function(d){
      return deepEq$(d.type, 'decimal', '===');
    }).value + "]");
    this._numeral = new RegExp("[" + numerals.join("") + "]", "g");
    this._index = function(d){
      return index.get(d);
    };
    return this;
  };
  _np = new _np("en-US");
  _nparse = function(str){
    str == null && (str = "");
    str = (str + "").trim().replace(_np._group, "").replace(_np._decimal, '.').replace(_np._numeral, _np._index);
    if (str) {
      return +str;
    } else {
      return NaN;
    }
  };
  _snum = function(v){
    if (typeof v === 'number') {
      return v;
    } else {
      if ((!v && v !== 0) || isNaN(+v)) {
        return 0;
      } else {
        return +v;
      }
    }
  };
  _isNumeric = function(d){
    d == null && (d = {});
    return !!(/[RIT]/.exec(d.type || '') && !/[CN]/.exec(d.type || ''));
  };
  _alignDim = function(dim){
    var ks, res$, k, i$, ref$, len$;
    dim == null && (dim = {});
    res$ = [];
    for (k in dim) {
      res$.push(k);
    }
    ks = res$;
    for (i$ = 0, len$ = (ref$ = ['name', 'order']).length; i$ < len$; ++i$) {
      k = ref$[i$];
      if (dim[k] && !_isNumeric(dim[k])) {
        return k;
      }
    }
    return ks.filter(function(k){
      return !_isNumeric(dim[k]);
    })[0];
  };
  _parseSubset = function(){
    var dim, kd, rows, hash, this$ = this;
    dim = (this.mod || {}).dimension || {};
    if (!this._subset) {
      this.data.map(function(it){
        var ref$;
        return ref$ = it.subset, delete it.subset, ref$;
      });
      return;
    }
    kd = _alignDim(dim);
    rows = this._subset.map(function(r){
      var ret, k, ref$, v, b;
      ret = {};
      for (k in ref$ = dim) {
        v = ref$[k];
        if (!(b = this$.binding[k])) {
          continue;
        }
        ret[k] = !v.multiple
          ? r[b.key]
          : (b.map
            ? b
            : [b]).map(fn$);
        if (_isNumeric(v)) {
          ret[k] = Array.isArray(ret[k])
            ? ret[k].map(_snum)
            : _snum(ret[k]);
        }
      }
      return ret;
      function fn$(it){
        return r[it.key];
      }
    });
    hash = {};
    if (kd) {
      rows.map(function(r){
        return hash[r[kd] + ""] = r;
      });
    }
    this.data.map(function(d, i){
      var src, subset, k, ref$, v;
      src = kd
        ? hash[d[kd] + ""]
        : rows[i];
      subset = {};
      for (k in ref$ = dim) {
        v = ref$[k];
        if (!_isNumeric(v)) {
          continue;
        }
        subset[k] = v.multiple
          ? (d[k] || []).map(fn$)
          : src ? _snum(src[k]) : 0;
      }
      return d.subset = subset;
      function fn$(x, j){
        if (src) {
          return _snum((src[k] || [])[j]);
        } else {
          return 0;
        }
      }
    });
    if ((((this.cfg || {}).common || {}).subset || {}).mode === 'shrink') {
      return this.data.map(function(d){
        var k, ref$, v, results$ = [];
        for (k in ref$ = dim) {
          v = ref$[k];
          if (_isNumeric(v)) {
            results$.push(d[k] = d.subset[k]);
          }
        }
        return results$;
      });
    }
  };
  _isDataframe = function(o){
    return !!(o && !Array.isArray(o) && Array.isArray(o.frames));
  };
  _isNum = function(v){
    return typeof v === 'number' || (typeof v === 'string' && v.trim() && !isNaN(+v));
  };
  _isDate = function(v){
    return v instanceof Date || (typeof v === 'string' && !isNaN(Date.parse(v)));
  };
  _frameList = function(df){
    var list, order, hash, ret, ids, t;
    df == null && (df = {});
    list = (df.frames || []).map(function(f, i){
      return {
        id: f.id != null ? f.id : i,
        raw: f.raw || []
      };
    });
    order = df.frameOrder;
    if (Array.isArray(order) && order.length) {
      hash = {};
      list.map(function(f){
        return hash[f.id + ""] = f;
      });
      ret = order.map(function(it){
        return hash[it + ""];
      }).filter(function(it){
        return it;
      });
      return ret.concat(list.filter(function(it){
        return !in$(it, ret);
      }));
    }
    ids = list.map(function(it){
      return it.id;
    });
    if (ids.length && ids.every(_isNum)) {
      return list.map(function(f, i){
        return {
          f: f,
          i: i
        };
      }).sort(function(a, b){
        return +a.f.id - +b.f.id || a.i - b.i;
      }).map(function(it){
        return it.f;
      });
    }
    if (ids.length && ids.every(_isDate)) {
      t = function(v){
        if (v instanceof Date) {
          return v.getTime();
        } else {
          return Date.parse(v);
        }
      };
      return list.map(function(f, i){
        return {
          f: f,
          i: i
        };
      }).sort(function(a, b){
        return t(a.f.id) - t(b.f.id) || a.i - b.i;
      }).map(function(it){
        return it.f;
      });
    }
    return list;
  };
  _rgb = function(c){
    var m, x, v;
    if (typeof c !== 'string') {
      return null;
    }
    c = c.trim();
    if (m = /^#([0-9a-f]{3})$/i.exec(c)) {
      return (function(){
        var i$, ref$, len$, results$ = [];
        for (i$ = 0, len$ = (ref$ = m[1].split('')).length; i$ < len$; ++i$) {
          x = ref$[i$];
          results$.push(parseInt(x + x, 16));
        }
        return results$;
      }());
    }
    if (m = /^#([0-9a-f]{6})$/i.exec(c)) {
      return [0, 1, 2].map(function(i){
        return parseInt(m[1].substr(i * 2, 2), 16);
      });
    }
    if (m = /^rgba?\(([^)]+)\)$/i.exec(c)) {
      v = m[1].split(',').slice(0, 3).map(function(it){
        return parseFloat(it.trim());
      });
      return v.length === 3 && v.every(function(it){
        return !isNaN(it);
      }) ? v : null;
    }
    return null;
  };
  bindScope = function(self, tbl, over){
    var ret, k, ref$, f;
    tbl == null && (tbl = {});
    over == null && (over = {});
    ret = {};
    for (k in ref$ = import$(import$({}, tbl), over || {})) {
      f = ref$[k];
      ret[k] = typeof f === 'function' ? f.bind(self) : f;
    }
    return ret;
  };
  parent = function(n, s, e){
    var m;
    m = n;
    while (n && n !== e) {
      n = n.parentNode;
    }
    if (n !== e) {
      return null;
    }
    if (!s) {
      return n;
    }
    n = m;
    while (n && n !== e && (!n.matches || (n.matches && !n.matches(s)))) {
      n = n.parentNode;
    }
    if (n === e && (!e.matches || !e.matches(s))) {
      return null;
    }
    return n;
  };
  aniloop = function(){
    this.running = false;
    this.time = {
      now: 0,
      last: 0
    };
    this.fps(60);
    this.evtHandler = {};
    return this;
  };
  aniloop.prototype = import$(Object.create(Object.prototype), {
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
    reset: function(){
      return this.time = {
        now: 0
      };
    },
    setTime: function(t){
      return this.time.now = t;
    },
    getTime: function(){
      return this.time.now;
    },
    isRunning: function(){
      return this.running;
    },
    toggle: function(it){
      if (it != null) {
        this.running = !it;
      }
      if (this.running) {
        return this.pause();
      } else {
        return this.run();
      }
    },
    pause: function(){
      return this.running = false;
    },
    render: function(dt){
      dt == null && (dt = 0);
      return this.fire('tick', this.time.now, dt);
    },
    run: function(fps){
      var this$ = this;
      if (fps != null) {
        this.fps(fps);
      }
      if (this.running) {
        return;
      }
      this.running = true;
      return requestAnimationFrame(function(t){
        return this$.handler(this$.time.last = t, true);
      });
    },
    throttle: function(v){
      v == null && (v = true);
      return this.isThrottled = v;
    },
    fps: function(it){
      if (!(it != null)) {
        return this._fps_val;
      }
      this._fps_val = it > 0.01 ? it : 0.01;
      return this._fps_delay = 1000 / this._fps_val;
    },
    handler: function(t, force){
      var delay, ref$, dt, this$ = this;
      force == null && (force = false);
      if (!this.running) {
        return;
      }
      if (this.external && this.external()) {
        this.time.last = t;
        return requestAnimationFrame(function(t){
          return this$.handler(t, false);
        });
      }
      this.time.now = t;
      delay = this.isThrottled
        ? (ref$ = this._fps_delay) > 1000 ? ref$ : 1000
        : this._fps_delay;
      if (force || (dt = this.time.now - this.time.last) >= delay) {
        this.time.last = t;
        this.render(force ? 0 : dt);
      }
      return requestAnimationFrame(function(t){
        return this$.handler(t, false);
      });
    }
  });
  visibilityObserver = {
    list: [],
    init: function(){
      var ref$, h, vc, this$ = this;
      this.inited = true;
      ref$ = document.hidden != null
        ? ['hidden', 'visibilitychange']
        : document.msHidden != null
          ? ['hidden', 'visibilitychange']
          : document.webkiHidden != null
            ? ['webkitHidden', 'webkitvisibilitychange']
            : ['hidden', 'visibilitychange'], h = ref$[0], vc = ref$[1];
      return document.addEventListener(vc, debounce(150, function(){
        var th;
        th = !!document[h];
        return this$.list.map(function(it){
          return it.throttle(th);
        });
      }, false));
    },
    add: function(aniloop){
      if (!this.inited) {
        this.init();
      }
      return this.list.push(aniloop);
    }
  };
  resizeObserver = {
    wm: new WeakMap(),
    ro: new ResizeObserver(function(list){
      return list.map(function(n){
        var ret;
        ret = resizeObserver.wm.get(n.target);
        return ret._resize();
      });
    }),
    add: function(node, obj){
      this.wm.set(node, obj);
      return this.ro.observe(node);
    },
    'delete': function(it){
      this.ro.unobserve(it);
      return this.wm['delete'](it);
    }
  };
  withDefault = function(cfg, defcfg, meta){
    var _;
    cfg == null && (cfg = {});
    defcfg == null && (defcfg = {});
    meta == null && (meta = {});
    defcfg = JSON.parse(JSON.stringify(defcfg));
    _ = function(cfg, defcfg, meta){
      var k, v;
      for (k in defcfg) {
        v = defcfg[k];
        if (!(cfg[k] != null)) {
          cfg[k] = v;
        } else if (typeof cfg[k] === 'object' && typeof v === 'object' && !(meta[k] && meta[k].type)) {
          withDefault(cfg[k], defcfg[k], meta[k]);
        }
      }
      return cfg;
    };
    return _(cfg, defcfg, meta);
  };
  defaultConfig = function(cfg){
    var _;
    _ = function(meta, ret){
      var ctrls, that, id, v;
      ret == null && (ret = {});
      ctrls = (that = meta.child) ? that : meta;
      for (id in meta) {
        v = meta[id];
        if (!v.type) {
          _(v, ret[id] || (ret[id] = {}));
        } else if (v['default']) {
          ret[id] = v['default'];
        }
      }
      return ret;
    };
    return _(cfg);
  };
  chart = function(opt){
    var ref$, name, ref1$, tbl, this$ = this;
    opt == null && (opt = {});
    this.root = typeof opt.root === 'string'
      ? document.querySelector(opt.root)
      : opt.root;
    this.useSample = opt.useSample != null ? opt.useSample : true;
    this.autoSelect = opt.autoSelect != null ? opt.autoSelect : true;
    this.forceInit = opt.forceInit ? opt.forceInit : false;
    this.prepareSvg = opt.prepareSvg != null ? opt.prepareSvg : true;
    this.layoutOpt = opt.layout != null ? opt.layout : true;
    this.delayRender = opt.delayRender || false;
    this.dataAccessor = opt.dataAccessor != null
      ? opt.dataAccessor
      : function(it){
        if (it) {
          return it.data._raw;
        } else {
          return null;
        }
      };
    this.data = [];
    this.raw = opt.raw || null;
    this.mod = opt.mod || {};
    this.cfg = opt.config || {};
    this.seed = opt.seed || Math.random();
    this.binding = opt.binding || {};
    this._normalizeBinding();
    this.evtHandler = {};
    this._subset = opt.subset || null;
    this._frames = null;
    this._player = {
      playing: false,
      pos: 0,
      origin: 0,
      raf: null
    };
    if (_isDataframe(this.raw)) {
      this._setFrames(this.raw);
      this.raw = ((ref$ = this._frames.list[this._frames.index]) != null ? ref$.raw : void 8) || [];
    }
    for (name in ref1$ = chart.scopes) {
      tbl = ref1$[name];
      if (this[name] != null) {
        throw new Error("[@plotdb/chart] scope name `" + name + "` is already taken.");
      }
      this[name] = bindScope(this, tbl, this.mod[name]);
    }
    if (this.local != null) {
      throw new Error("[@plotdb/chart] scope name `local` is already taken.");
    }
    this.local = bindScope(this, {}, this.mod.local);
    if ((chart.utils || (chart.utils = {})).anim && !(this.anim != null)) {
      this.anim = new chart.utils.anim();
    }
    if (this.anim) {
      this.anim.on('step', function(){
        if (this$._player.playing) {
          return this$._playerTick();
        }
      });
    }
    this.init = proxise.once(function(){
      return this$._init();
    });
    this._resize = null;
    this._inited = false;
    if (this.autoSelect) {
      this.root.addEventListener('click', this._select = function(e){
        var p;
        if (!(p = parent(e.target, '.data', this$.root))) {
          return;
        }
        return this$.fire('select', [{
          data: this$.dataAccessor(p),
          node: p
        }]);
      });
      this.root.addEventListener('mouseover', this._hover = function(e){
        var p;
        if (!(p = parent(e.target, '.data', this$.root))) {
          return;
        }
        return this$.fire('hover', [{
          data: this$.dataAccessor(p),
          node: p
        }]);
      });
    }
    return this;
  };
  chart.prototype = import$(Object.create(Object.prototype), {
    _init: function(){
      var layoutRoot, ref$, r, p, this$ = this;
      if (window.getComputedStyle(this.root).position === 'static') {
        this.root.style.position = 'relative';
      }
      layoutRoot = this.layoutOpt ? typeof this.layoutOpt !== 'object'
        ? this.root.querySelector('.pdl-layout')
        : typeof this.layoutOpt.root === 'string'
          ? this.root.querySelector(this.layoutOpt.root)
          : this.layoutOpt.root ? this.layoutOpt.root : null : null;
      if (this.prepareSvg && !(this.svg = this.root.querySelector('svg'))) {
        this.svg = document.createElementNS(svgns, "svg");
        ref$ = this.svg.style;
        ref$.width = "100%";
        ref$.height = "100%";
        if (this.layoutOpt) {
          if (!layoutRoot) {
            console.error("[@plotdb/chart] layout enabled yet layout root isn't configured properly. ");
          }
          r = layoutRoot.querySelector('[data-type=render]');
          if (!r) {
            console.warn("[@plotdb/chart] prepareSvg and layout is configured at the same time,\nyet render container for layout is not found. svg is thus appended in the root.");
          }
        }
        (r || this.root).appendChild(this.svg);
      }
      this._aniloop = new aniloop();
      visibilityObserver.add(this._aniloop);
      this._aniloop.on('tick', function(t, dt){
        return this$.tick(t, dt);
      });
      if (this.anim) {
        this._aniloop.external = function(){
          return this$.anim.manual();
        };
        this.anim.on('step', function(t, dt){
          if (!this$._aniloop.isRunning()) {
            return;
          }
          this$._aniloop.setTime(t);
          return this$._aniloop.render(dt);
        });
      }
      return p = Promise.resolve().then(function(){
        var defcfg, ret;
        this$.mod.config = withDefault(this$.mod.config || {}, chart.commonConfig);
        this$.mod.tabinfo = import$(import$({}, JSON.parse(JSON.stringify(chart.commonTabinfo))), this$.mod.tabinfo || {});
        fillFontTabinfo(this$.mod.config, this$.mod.tabinfo);
        this$._defcfg = defcfg = defaultConfig(this$.mod.config);
        withDefault(this$.cfg, defcfg);
        if (this$.raw && Array.isArray(this$.raw)) {
          return {
            raw: this$.raw,
            binding: this$.binding
          };
        }
        if (!this$.useSample || !this$.mod.sample) {
          return;
        }
        ret = this$.mod.sample.apply(this$);
        return ret.then
          ? ret.then()
          : Promise.resolve(ret);
      }).then(function(it){
        var ref$;
        return this$.raw = (ref$ = it || {}).raw, this$.binding = ref$.binding, this$;
      }).then(function(){
        var ref$, _resizeLock, lock;
        if (!this$.raw) {
          this$.raw = [];
        }
        if (this$.layoutOpt) {
          if (!(typeof layout != 'undefined' && layout !== null)) {
            console.warn("[@plotdb/chart] layout-opt is set yet @plotdb/layout is not found.");
          } else {
            if (!layoutRoot) {
              console.error("[@plotdb/chart] cannot determine root node for @plotdb/layout.");
              console.error("[@plotdb/chart] config layout properly or disable layout by setting layout to false");
            }
            this$.layout = new layout(typeof this$.layoutOpt === 'object'
              ? (ref$ = import$({}, this$.layoutOpt), ref$.watchResize = false, ref$)
              : {
                root: layoutRoot,
                watchResize: false
              });
          }
        }
        _resizeLock = proxise(function(){
          resizeObserver.add(this$.root, this$);
          return null;
        });
        this$._resize = function(){
          return _resizeLock.resolve();
        };
        lock = _resizeLock();
        if (this$.forceInit || !this$.root.offsetParent || window.getComputedStyle(this$.root).display === 'none' || (this$.root.offsetWidth && this$.root.offsetHeight)) {
          _resizeLock.resolve();
        }
        return lock;
      }).then(function(){
        return this$._resize = function(){};
      }).then(function(){
        var init, layoutLock;
        init = function(){
          if (this$.mod.init) {
            return this$.mod.init.apply(this$);
          }
        };
        if (!this$.layout) {
          return init();
        }
        layoutLock = proxise(function(){
          Promise.resolve(this$.layout.init(init));
          return null;
        });
        this$._layout = function(){
          return layoutLock.resolve();
        };
        this$.layout.on('render', function(){
          return this$._layout();
        });
        return layoutLock();
      }).then(function(){
        this$._layout = function(){};
        Promise.resolve().then(function(){
          if (!this$.delayRender || this$._pendingRaw) {
            return;
          }
          this$.renderLock = proxise(function(){});
          return this$.renderLock();
        }).then(function(){
          this$._inited = true;
          this$._resize = function(){
            if (this$.anim) {
              this$.anim.immediate(true);
            }
            try {
              this$.resize();
              return this$.render();
            } finally {
              if (this$.anim) {
                this$.anim.immediate(false);
              }
            }
          };
          this$._layout = function(){
            this$.parse();
            this$.bind();
            this$.resize();
            return this$.render();
          };
          this$.parse();
          this$.bind();
          this$.resize();
          this$.render();
          if (this$._frames) {
            return this$._framesStart();
          }
        });
      });
    },
    parse: function(){
      this.data = this._parseRows(this.raw);
      if (this._frames) {
        this._frames.all = null;
      }
      _parseSubset.apply(this);
      if (this.mod.parse) {
        return this.mod.parse.apply(this);
      }
    },
    _parseRows: function(rows){
      var dim, ref$, bind;
      rows == null && (rows = []);
      dim = (ref$ = this.mod).dimension || (ref$.dimension = {});
      bind = this.binding;
      return rows.map(function(r, i){
        var ret, k, ref$, v, b;
        ret = {};
        for (k in ref$ = dim) {
          v = ref$[k];
          if (!(b = bind[k])) {
            if (v.multiple) {
              ret[k] = [];
            }
            continue;
          }
          ret[k] = !v.multiple
            ? r[b.key]
            : (b.map
              ? b
              : [b]).map(fn$);
          if (/[RIT]/.exec(v.type) && !/[CN]/.exec(v.type)) {
            ret[k] = Array.isArray(ret[k])
              ? ret[k].map(fn1$)
              : _nparse(ret[k]);
          }
        }
        ret._raw = r;
        ret._idx = i;
        return ret;
        function fn$(it){
          return r[it.key];
        }
        function fn1$(it){
          return _nparse(it);
        }
      });
    },
    bind: function(){
      if (this.mod.bind) {
        return this.mod.bind.apply(this);
      }
    },
    start: function(){
      this._aniloop.run();
      if (this.mod.start) {
        return this.mod.start.apply(this);
      }
    },
    stop: function(){
      this._aniloop.pause();
      if (this.mod.stop) {
        return this.mod.stop.apply(this);
      }
    },
    resize: function(){
      if (!this._inited) {
        return;
      }
      if (this.layout) {
        this.layout.update(false);
      }
      this.box = this.root.getBoundingClientRect();
      if (this.mod.resize) {
        return this.mod.resize.apply(this);
      }
    },
    tick: function(t, dt){
      if (this.mod.tick) {
        return this.mod.tick.apply(this, [t, dt]);
      }
    },
    render: function(){
      if (!this._inited) {
        return;
      }
      this._syncAnim();
      if (this.mod.render) {
        this.mod.render.apply(this);
      }
      this._brushStyle();
      this._empty();
      return this._anno();
    },
    _emptyText: function(){
      var cfg, k, i, r, lng, res;
      cfg = ((this.cfg || {}).common || {}).empty || {};
      if (cfg.text) {
        return cfg.text;
      }
      k = chart.i18nNs + ":text";
      i = (typeof block != 'undefined' && block !== null) && block.i18n && block.i18n.module ? block.i18n.module : null;
      if (i && i.t && (r = i.t(k)) && r !== k && r !== 'text') {
        return r;
      }
      lng = (i ? i.language || i.lng : null) || (typeof document != 'undefined' && document !== null ? document.documentElement.lang : '') || 'en';
      res = chart.i18n[lng] || chart.i18n[lng.split('-')[0]] || (/^zh/i.exec(lng) ? chart.i18n[/cn|hans|sg/i.exec(lng) ? 'zh-CN' : 'zh-TW'] : void 8) || chart.i18n.en;
      return res.text;
    },
    _empty: function(){
      var cfg, show, box, t;
      cfg = ((this.cfg || {}).common || {}).empty || {};
      show = (cfg.enabled != null ? !!cfg.enabled : true) && !(this.data || []).length;
      if (!this.svg) {
        return;
      }
      if (!show) {
        if (this._emptyG && this._emptyG.parentNode) {
          this._emptyG.parentNode.removeChild(this._emptyG);
        }
        return;
      }
      if (!this._emptyG) {
        this._emptyG = document.createElementNS(svgns, 'g');
        this._emptyG.setAttribute('data-type', 'empty');
        this._emptyG.style.pointerEvents = 'none';
      }
      this.svg.appendChild(this._emptyG);
      this._emptyG.textContent = '';
      box = this._annoBox();
      t = document.createElementNS(svgns, 'text');
      t.setAttribute('x', box.x + box.width / 2);
      t.setAttribute('y', box.y + box.height / 2);
      t.setAttribute('text-anchor', 'middle');
      t.setAttribute('dominant-baseline', 'middle');
      t.style.fill = cfg.color || 'currentColor';
      t.style.opacity = cfg.opacity != null ? cfg.opacity : 0.45;
      if ((cfg.font || {}).size) {
        t.style.fontSize = cfg.font.size + "";
      }
      t.textContent = this._emptyText();
      return this._emptyG.appendChild(t);
    },
    _brushStyle: function(){
      var cfg, set, i$, ref$, len$, n, results$ = [];
      cfg = ((this.cfg || {}).common || {}).brush || {};
      if (!this.svg) {
        return;
      }
      set = function(n, k, v){
        if (v != null && v !== '') {
          return n.setAttribute(k, v);
        }
      };
      for (i$ = 0, len$ = (ref$ = this.svg.querySelectorAll('rect.selection')).length; i$ < len$; ++i$) {
        n = ref$[i$];
        set(n, 'fill', cfg.fill);
        set(n, 'fill-opacity', cfg.fillOpacity);
        set(n, 'stroke', cfg.stroke);
        set(n, 'stroke-opacity', cfg.strokeOpacity);
        set(n, 'stroke-width', cfg.strokeWidth);
      }
      for (i$ = 0, len$ = (ref$ = this.svg.querySelectorAll('rect.handle')).length; i$ < len$; ++i$) {
        n = ref$[i$];
        set(n, 'fill', cfg.handleFill);
        results$.push(set(n, 'fill-opacity', cfg.handleOpacity));
      }
      return results$;
    },
    _annoBox: function(){
      var b;
      if (this.layout) {
        try {
          b = this.layout.getBox('view');
          if (b && b.width && b.height) {
            return b;
          }
        } catch (e$) {}
      }
      return {
        x: 0,
        y: 0,
        width: (this.box || {}).width || 0,
        height: (this.box || {}).height || 0
      };
    },
    _anno: function(){
      var cfg, enabled, notes, refs, box, font, textOf, i$, len$, n, x, y, r, dir, v, e, ln, ref$, x1, y1, x2, y2, lx, ly, anchor, baseline, this$ = this, results$ = [];
      cfg = ((this.cfg || {}).common || {}).annotation || {};
      enabled = cfg.enabled != null ? !!cfg.enabled : true;
      notes = enabled
        ? cfg.notes || []
        : [];
      refs = enabled
        ? cfg.reference || []
        : [];
      if (!this.svg) {
        return;
      }
      if (!(notes.length || refs.length)) {
        if (this._annoG && this._annoG.parentNode) {
          this._annoG.parentNode.removeChild(this._annoG);
        }
        return;
      }
      if (!this._annoG) {
        this._annoG = document.createElementNS(svgns, 'g');
        this._annoG.setAttribute('data-type', 'annotation');
        this._annoG.style.pointerEvents = 'none';
      }
      this.svg.appendChild(this._annoG);
      this._annoG.textContent = '';
      box = this._annoBox();
      font = cfg.font || {};
      textOf = function(o, x, y, anchor, baseline){
        var t;
        t = document.createElementNS(svgns, 'text');
        t.setAttribute('x', x);
        t.setAttribute('y', y);
        t.setAttribute('text-anchor', anchor);
        t.setAttribute('dominant-baseline', baseline);
        t.style.fill = o.color || cfg.color || 'currentColor';
        if (o.size || font.size) {
          t.style.fontSize = (o.size || font.size) + "";
        }
        t.style.opacity = o.opacity != null
          ? o.opacity
          : cfg.opacity != null ? cfg.opacity : 1;
        t.textContent = o.text + "";
        this$._annoG.appendChild(t);
        return t;
      };
      for (i$ = 0, len$ = notes.length; i$ < len$; ++i$) {
        n = notes[i$];
        if (!(n && n.text != null)) {
          continue;
        }
        x = box.x + box.width * (n.x != null ? n.x : 0.5);
        y = box.y + box.height * (n.y != null ? n.y : 0.5);
        textOf(n, x, y, n.align || 'middle', n.baseline || 'middle');
      }
      for (i$ = 0, len$ = refs.length; i$ < len$; ++i$) {
        r = refs[i$];
        if (!r) {
          continue;
        }
        dir = r.axis === 'x' ? 'x' : 'y';
        v = (fn$.call(this));
        if (!(v != null) || isNaN(v)) {
          continue;
        }
        if (v < 0 || v > (dir === 'y'
          ? box.height
          : box.width)) {
          continue;
        }
        ln = document.createElementNS(svgns, 'line');
        ref$ = dir === 'y'
          ? [box.x, box.y + v, box.x + box.width, box.y + v]
          : [box.x + v, box.y, box.x + v, box.y + box.height], x1 = ref$[0], y1 = ref$[1], x2 = ref$[2], y2 = ref$[3];
        ln.setAttribute('x1', x1);
        ln.setAttribute('y1', y1);
        ln.setAttribute('x2', x2);
        ln.setAttribute('y2', y2);
        import$(ln.style, {
          stroke: r.color || cfg.color || 'currentColor',
          strokeWidth: r.width != null ? r.width : 1,
          strokeDasharray: r.dash != null ? r.dash : '4 3',
          opacity: r.opacity != null
            ? r.opacity
            : cfg.opacity != null ? cfg.opacity : 0.6
        });
        this._annoG.appendChild(ln);
        if (r.label != null) {
          ref$ = dir === 'y'
            ? [box.x + box.width - 2, box.y + v - 3, 'end', 'auto']
            : [box.x + v + 3, box.y + 2, 'start', 'hanging'], lx = ref$[0], ly = ref$[1], anchor = ref$[2], baseline = ref$[3];
          results$.push(textOf({
            text: r.label,
            color: r.color,
            size: r.size,
            opacity: r.opacity
          }, lx, ly, anchor, baseline));
        }
      }
      return results$;
      function fn$(){
        try {
          return this.space[dir](r.value);
        } catch (e$) {
          e = e$;
          return null;
        }
      }
    },
    destroy: function(){
      var this$ = this;
      return Promise.resolve().then(function(){
        if (this$._select) {
          this$.root.removeEventListener('click', this$._select);
        }
        if (this$._hover) {
          this$.root.removeEventListener('mouseover', this$._hover);
        }
        resizeObserver['delete'](this$.root);
        if (this$.layout) {
          this$.layout.destroy();
        }
        this$.pause();
        this$.stop();
        if (this$.mod.destroy) {
          return this$.mod.destroy.apply(this$);
        }
      });
    },
    config: function(){
      var args, o, i$, to$, i;
      if (!(args = arguments).length) {
        return this.cfg;
      }
      o = {};
      for (i$ = 0, to$ = arguments.length; i$ < to$; ++i$) {
        i = i$;
        withDefault(o, arguments[i], this.mod.config);
      }
      withDefault(o, this.cfg, this.mod.config);
      withDefault(o, this._defcfg, this.mod.config);
      return import$(this.cfg, o);
    },
    _normalizeBinding: function(k){
      var k, res$, i$, len$, n, d, b, a, results$ = [];
      if (k == null) {
        res$ = [];
        for (k in this.mod.dimension || {}) {
          res$.push(k);
        }
        k = res$;
      }
      if (!Array.isArray(k)) {
        k = [k];
      }
      for (i$ = 0, len$ = k.length; i$ < len$; ++i$) {
        n = k[i$];
        d = (this.mod.dimension || {})[n] || {};
        b = this.binding[n];
        a = Array.isArray(b);
        if (!d.multiple !== !a && (d.multiple || a)) {
          results$.push(this.binding[n] = a
            ? b[0]
            : b
              ? [b]
              : []);
        }
      }
      return results$;
    },
    setBind: function(n, b){
      this.binding[n] = b;
      this._normalizeBinding([n]);
      if (!this._inited) {
        return;
      }
      this.parse();
      this.bind();
      this.resize();
      return this.render();
    },
    setRaw: function(raw, binding, reinit){
      var ref$;
      reinit == null && (reinit = false);
      if (raw && !Array.isArray(raw) && !_isDataframe(raw)) {
        if ('subset' in raw) {
          this._subset = raw.subset || null;
        }
        ref$ = raw, raw = ref$.raw, binding = ref$.binding, reinit = ref$.reinit;
      }
      if (_isDataframe(raw)) {
        this._setFrames(raw);
        raw = ((ref$ = this._frames.list[this._frames.index]) != null ? ref$.raw : void 8) || [];
      } else if (raw != null && this._frames) {
        this.pause();
        this._frames = null;
        this._player.pos = 0;
        if (this.anim) {
          this.anim.resume();
        }
      }
      if (raw != null) {
        this.raw = raw;
      }
      if (binding != null) {
        this.binding = binding;
        this._normalizeBinding();
      }
      if (this.renderLock) {
        this.renderLock.resolve();
        return this.renderLock = null;
      } else if (!this._inited) {
        return this._pendingRaw = true;
      } else {
        if (reinit && this.mod.init) {
          this.mod.init.apply(this);
        }
        this.parse();
        this.bind();
        this.resize();
        this.render();
        if (this._frames) {
          return this._framesStart();
        }
      }
    },
    _animCfg: function(){
      return ((this.cfg || {}).common || {}).animation || {};
    },
    _syncAnim: function(){
      var c;
      if (!this.anim) {
        return;
      }
      c = this._animCfg();
      if (c.transition != null) {
        this.anim.duration(c.transition);
      }
      return this.anim.speed(c.speed != null ? c.speed : 1);
    },
    _setFrames: function(df){
      var list, ref$, ref1$;
      list = _frameList(df);
      this._frames = {
        list: list,
        index: 0,
        all: null
      };
      return this._frames.index = this._frameAt((ref$ = this._player.pos) < (ref1$ = this.duration()) ? ref$ : ref1$);
    },
    _interval: function(){
      return +this._animCfg().interval || 1000;
    },
    _clock: function(){
      if (this.anim) {
        return this.anim.time();
      } else {
        if (typeof performance != 'undefined' && performance !== null) {
          return performance.now();
        } else {
          return Date.now();
        }
      }
    },
    _frameAt: function(t){
      var n, ref$, ref1$, ref2$;
      n = this._frames ? this._frames.list.length : 0;
      if (!n) {
        return 0;
      }
      return (ref$ = (ref2$ = Math.floor(t / this._interval())) > 0 ? ref2$ : 0) < (ref1$ = n - 1) ? ref$ : ref1$;
    },
    _framesStart: function(){
      this.fire('frame', {
        index: this._frames.index,
        id: this.frame.id()
      });
      if (this._animCfg().autoplay && !this._player.playing) {
        return this.play();
      }
    },
    _goto: function(i, late){
      var f, ref$, ref1$, this$ = this;
      late == null && (late = 0);
      f = this._frames;
      if (!f || !f.list.length) {
        return;
      }
      i = (ref$ = i > 0 ? i : 0) < (ref1$ = f.list.length - 1) ? ref$ : ref1$;
      f.index = i;
      this.raw = f.list[i].raw;
      if (!this._inited) {
        return;
      }
      this.parse();
      this.bind();
      this.resize();
      if (this.anim && late > 0) {
        this.anim.ago(late, function(){
          return this$.render();
        });
      } else {
        this.render();
      }
      return this.fire('frame', {
        index: i,
        id: f.list[i].id
      });
    },
    duration: function(){
      if (this._frames) {
        return this._frames.list.length * this._interval();
      } else {
        return 0;
      }
    },
    position: function(){
      var p;
      p = this._player;
      if (p.playing) {
        return this._clock() - p.origin;
      } else {
        return p.pos;
      }
    },
    playing: function(){
      return this._player.playing;
    },
    play: function(){
      var p;
      p = this._player;
      if (!this._frames || p.playing || !this._frames.list.length) {
        return;
      }
      if (p.pos >= this.duration()) {
        p.pos = 0;
      }
      this._syncAnim();
      if (this.anim) {
        this.anim.resume();
      }
      p.origin = this._clock() - p.pos;
      p.playing = true;
      this.fire('play');
      return this._playerLoop();
    },
    pause: function(){
      var p;
      p = this._player;
      if (!p.playing) {
        return;
      }
      p.pos = this.position();
      p.playing = false;
      if (p.raf) {
        cancelAnimationFrame(p.raf);
      }
      p.raf = null;
      if (this.anim) {
        this.anim.pause();
      }
      return this.fire('pause');
    },
    seek: function(t){
      var iv, ref$, ref1$, ref2$, i, late, tr, p;
      if (!this._frames || !this._frames.list.length) {
        return;
      }
      iv = this._interval();
      if (t && typeof t === 'object') {
        t = ((t.frame || 0) + (t.progress || 0)) * iv;
      }
      t = (ref$ = (ref2$ = +t || 0) > 0 ? ref2$ : 0) < (ref1$ = this.duration()) ? ref$ : ref1$;
      i = this._frameAt(t);
      late = t - i * iv;
      tr = (ref$ = +this._animCfg().transition || 0) < iv ? ref$ : iv;
      if (i > 0 && late < tr) {
        this._goto(i - 1);
        if (this.anim) {
          this.anim.flush();
        }
        this._goto(i, late);
      } else {
        this._goto(i);
        if (this.anim) {
          this.anim.flush();
        }
      }
      p = this._player;
      p.pos = t;
      if (p.playing) {
        p.origin = this._clock() - t;
      }
      return this.fire('progress', {
        time: t,
        duration: this.duration(),
        index: i
      });
    },
    _playerLoop: function(){
      var p, step, this$ = this;
      p = this._player;
      if (p.raf || !(typeof requestAnimationFrame != 'undefined' && requestAnimationFrame !== null)) {
        return;
      }
      step = function(){
        p.raf = null;
        if (!p.playing) {
          return;
        }
        if (!(this$.anim && this$.anim.manual())) {
          this$._playerTick();
        }
        if (p.playing) {
          return p.raf = requestAnimationFrame(step);
        }
      };
      return p.raf = requestAnimationFrame(step);
    },
    _playerTick: function(){
      var p, f, dur, t, i;
      p = this._player;
      f = this._frames;
      if (!f || !f.list.length) {
        return;
      }
      dur = this.duration();
      t = this.position();
      if (t >= dur) {
        if (this._animCfg().loop) {
          t = t % dur;
          p.origin = this._clock() - t;
        } else {
          p.pos = dur;
          p.playing = false;
          this.fire('progress', {
            time: dur,
            duration: dur,
            index: f.index
          });
          this.fire('end');
          return;
        }
      }
      i = this._frameAt(t);
      if (i !== f.index) {
        this._goto(i, t - i * this._interval());
      }
      return this.fire('progress', {
        time: t,
        duration: dur,
        index: i
      });
    },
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
    filter: function(filters, internal){
      var bs, k, ref$, v, u;
      filters == null && (filters = {});
      internal == null && (internal = false);
      bs = [];
      for (k in ref$ = this.binding) {
        v = ref$[k];
        u = Array.isArray(v)
          ? v
          : [v];
        u = u.map(fn$);
        bs = bs.concat(u);
      }
      for (k in filters) {
        v = filters[k];
        bs.filter(fn1$).map(fn2$);
      }
      if (internal) {
        this.fire('filter', filters);
      }
      if (this.mod.filter) {
        this.mod.filter.apply(this, [filters, internal]);
      }
      this.parse();
      this.bind();
      this.resize();
      return this.render();
      function fn$(v){
        return {
          k: k,
          v: v
        };
      }
      function fn1$(it){
        return it.k === k;
      }
      function fn2$(it){
        return it.v.filter = v;
      }
    },
    sample: function(){
      if (this.mod.sample) {
        return this.mod.sample.apply(this);
      } else {
        return {
          raw: [],
          binding: {}
        };
      }
    },
    filterDims: function(){
      var that;
      if (that = (this.mod || {}).filterDims) {
        return that.call(this);
      } else if ((this.mod || {}).filter) {
        return ['name'];
      } else {
        return [];
      }
    },
    canFilter: function(){
      return !!this.filterDims().length;
    },
    interactions: function(){
      var ret, k, v;
      if (!(this.mod || {}).interactions) {
        return null;
      }
      ret = this.mod.interactions.call(this) || {};
      return Object.fromEntries((function(){
        var ref$, results$ = [];
        for (k in ref$ = ret) {
          v = ref$[k];
          if (v && v.length) {
            results$.push([k, v]);
          }
        }
        return results$;
      }()));
    }
  });
  chart.commonConfig = {
    common: {
      animation: {
        transition: {
          type: 'number',
          'default': 350,
          min: 0,
          max: 5000,
          step: 10,
          desc: {
            en: "duration of the transition when data changes, in ms",
            "zh-TW": "資料更換時轉場動畫的長度 ( 毫秒 )"
          }
        },
        interval: {
          type: 'number',
          'default': 1000,
          min: 100,
          max: 20000,
          step: 50,
          desc: {
            en: "how long each frame stays when playing frames ( dataframe ), in ms",
            "zh-TW": "播放多個畫面 ( dataframe ) 時每格停留的時間 ( 毫秒 )"
          }
        },
        speed: {
          type: 'number',
          'default': 1,
          min: 0.1,
          max: 10,
          step: 0.1,
          desc: {
            en: "playback speed; scales both transitions and frame time",
            "zh-TW": "播放速度倍率，轉場與每格停留的時間一起縮放"
          }
        },
        loop: {
          type: 'boolean',
          'default': true,
          desc: {
            en: "start over after the last frame",
            "zh-TW": "播完最後一格後從頭再播"
          }
        },
        autoplay: {
          type: 'boolean',
          'default': true,
          desc: {
            en: "start playing frames when the chart loads",
            "zh-TW": "圖表載入後自動開始播放"
          }
        }
      },
      subset: {
        mode: {
          type: 'choice',
          values: ['dim', 'partial', 'shrink'],
          'default': 'dim',
          desc: {
            en: "how filtered-out data looks: dim lowers its opacity, partial greys out the unselected part of each mark, shrink draws only the selected part",
            "zh-TW": "被篩掉的資料怎麼呈現：dim 變淡，partial 把每個圖形未選的部分變灰，shrink 只畫選中的部分"
          }
        },
        opacity: {
          type: 'number',
          'default': 0.2,
          min: 0,
          max: 1,
          step: 0.05,
          desc: {
            en: "opacity of filtered-out data in dim mode",
            "zh-TW": "dim 模式下被篩掉的資料的透明度"
          }
        },
        fade: {
          type: 'number',
          'default': 0.72,
          min: 0,
          max: 1,
          step: 0.01,
          desc: {
            en: "in partial mode, how far the unselected part fades toward the background ( 0 to 1 )",
            "zh-TW": "partial 模式下未選部分往背景色淡化的程度 ( 0 到 1 )"
          }
        },
        background: {
          type: 'color',
          'default': 'transparent',
          desc: {
            en: "color the unselected part fades toward; set it on a dark background, or it turns light grey",
            "zh-TW": "未選部分往哪個顏色淡化；深色底的圖要設定，否則會是亮灰色"
          }
        }
      },
      empty: {
        enabled: {
          type: 'boolean',
          'default': true,
          desc: {
            en: "show a message in the middle when there is no data",
            "zh-TW": "沒有資料時在繪圖區中間顯示一行字"
          }
        },
        text: {
          type: 'text',
          'default': '',
          desc: {
            en: "the message; empty uses the default, No data to show",
            "zh-TW": "要顯示的文字；空白用預設的「沒有可顯示的資料」"
          }
        },
        color: {
          type: 'color',
          'default': 'currentColor'
        },
        opacity: {
          type: 'number',
          'default': 0.45,
          min: 0,
          max: 1,
          step: 0.05
        },
        font: {
          size: {
            type: 'quantity',
            'default': '',
            units: [{
              name: 'em',
              max: 10,
              step: 0.01,
              'default': 1
            }]
          }
        }
      },
      brush: {
        fill: {
          type: 'color',
          'default': '',
          desc: {
            en: "fill color of the brush selection; empty uses the chart's default",
            "zh-TW": "刷選框的填色；空白用圖表預設"
          }
        },
        fillOpacity: {
          type: 'number',
          'default': '',
          min: 0,
          max: 1,
          step: 0.05
        },
        stroke: {
          type: 'color',
          'default': '',
          desc: {
            en: "outline color of the brush selection; empty uses the chart's default",
            "zh-TW": "刷選框的外框顏色；空白用圖表預設"
          }
        },
        strokeOpacity: {
          type: 'number',
          'default': '',
          min: 0,
          max: 1,
          step: 0.05
        },
        strokeWidth: {
          type: 'number',
          'default': '',
          min: 0,
          max: 20,
          step: 0.5
        },
        handleFill: {
          type: 'color',
          'default': '',
          desc: {
            en: "color of the handles at both ends of the brush",
            "zh-TW": "刷選框兩端握把的顏色"
          }
        },
        handleOpacity: {
          type: 'number',
          'default': '',
          min: 0,
          max: 1,
          step: 0.05
        }
      },
      annotation: {
        enabled: {
          type: 'boolean',
          'default': true,
          desc: {
            en: "show annotations ( notes and reference lines ) on the chart",
            "zh-TW": "顯示圖上的標記 ( 註記與參考線 )"
          }
        },
        color: {
          type: 'color',
          'default': 'currentColor'
        },
        opacity: {
          type: 'number',
          'default': 1,
          min: 0,
          max: 1,
          step: 0.05
        },
        font: {
          size: {
            type: 'quantity',
            'default': '.8em',
            units: [{
              name: 'em',
              max: 10,
              step: 0.01,
              'default': 0.8
            }]
          }
        }
      }
    }
  };
  chart.commonTabinfo = {
    common: {
      desc: {
        en: "options shared by every chart: animation, filtered-out data, the empty state and more",
        "zh-TW": "各種圖表共用的設定：動畫、篩選後的呈現、無資料提示等"
      }
    },
    "common/animation": {
      desc: {
        en: "transitions when data changes, and playback of multiple frames ( dataframe )",
        "zh-TW": "資料更換時的轉場，以及多個畫面 ( dataframe ) 的播放"
      }
    },
    "common/subset": {
      desc: {
        en: "how the chart shows data filtered out by a dashboard or another chart",
        "zh-TW": "被儀表板或其他圖篩掉的資料怎麼呈現"
      }
    },
    "common/empty": {
      desc: {
        en: "the message shown in the middle when there is no data",
        "zh-TW": "沒有資料時，繪圖區中間顯示的提示"
      }
    },
    "common/brush": {
      desc: {
        en: "look of the brush selection box; empty values use the chart's default",
        "zh-TW": "刷選框的外觀；空白表示用圖表預設"
      }
    },
    "common/annotation": {
      desc: {
        en: "look of the notes and reference lines drawn on the chart",
        "zh-TW": "圖上註記與參考線的外觀"
      }
    }
  };
  chart.fontTabinfo = {
    root: {
      desc: {
        en: "default font of all text in the chart",
        "zh-TW": "圖表中所有文字的預設字型"
      }
    },
    section: {
      desc: {
        en: "font of the text in this section",
        "zh-TW": "這個段落中文字的字型"
      }
    }
  };
  fillFontTabinfo = function(meta, tab){
    var _;
    _ = function(meta, ppath){
      var k, ref$, v, p, results$ = [];
      for (k in ref$ = meta.child || meta) {
        v = ref$[k];
        if (!(v && typeof v === 'object') || v.type) {
          continue;
        }
        p = ppath ? ppath + "/" + k : k;
        if (k === 'font' && !tab[p]) {
          tab[p] = JSON.parse(JSON.stringify(chart.fontTabinfo[ppath ? 'section' : 'root']));
        }
        results$.push(_(v, p));
      }
      return results$;
    };
    if (meta && typeof meta === 'object') {
      _(meta, null);
    }
    return tab;
  };
  chart.i18nNs = "@plotdb/chart";
  chart.i18n = {
    en: {
      text: "No data to show"
    },
    "zh-TW": {
      text: "沒有可顯示的資料"
    },
    "zh-CN": {
      text: "没有可显示的数据"
    },
    ja: {
      text: "表示するデータがありません"
    }
  };
  chart.scopes = {
    space: {
      x: function(v){
        return null;
      },
      y: function(v){
        return null;
      }
    },
    frame: {
      active: function(){
        return !!this._frames;
      },
      count: function(){
        if (this._frames) {
          return this._frames.list.length;
        } else {
          return 0;
        }
      },
      index: function(){
        if (this._frames) {
          return this._frames.index;
        } else {
          return -1;
        }
      },
      id: function(i){
        if (!this._frames) {
          return null;
        }
        return (this._frames.list[i != null
          ? i
          : this._frames.index] || {}).id;
      },
      ids: function(){
        if (this._frames) {
          return this._frames.list.map(function(it){
            return it.id;
          });
        } else {
          return [];
        }
      },
      all: function(){
        var ref$, ref1$;
        if (!this._frames) {
          return this._parseRows(this.raw);
        }
        return (ref1$ = (ref$ = this._frames).all) != null
          ? ref1$
          : ref$.all = this._parseRows([].concat.apply([], this._frames.list.map(function(it){
            return it.raw;
          })));
      }
    },
    subset: {
      set: function(raw){
        this._subset = raw || null;
        if (!this._inited) {
          return;
        }
        this.parse();
        this.bind();
        this.resize();
        return this.render();
      },
      mode: function(){
        return (((this.cfg || {}).common || {}).subset || {}).mode || 'dim';
      },
      ratio: function(d, k, i){
        var ref$, v, p, r;
        if (!(d && d.subset)) {
          return null;
        }
        ref$ = i != null
          ? [(d[k] || [])[i], (d.subset[k] || [])[i]]
          : [d[k], d.subset[k]], v = ref$[0], p = ref$[1];
        if (!v) {
          return 0;
        }
        r = p / v;
        if (r < 0) {
          return 0;
        } else if (r > 1) {
          return 1;
        } else {
          return r;
        }
      },
      color: function(color, fade){
        var rgb, g, sub, f, bg, v;
        if (!(rgb = _rgb(color))) {
          return color;
        }
        g = 0.3 * rgb[0] + 0.59 * rgb[1] + 0.11 * rgb[2];
        sub = ((this.cfg || {}).common || {}).subset || {};
        f = fade != null
          ? fade
          : sub.fade;
        f = f != null ? f : 0.72;
        bg = _rgb(sub.background) || _rgb((this.cfg || {}).background) || [255, 255, 255];
        v = [0, 1, 2].map(function(i){
          return Math.round(g + (bg[i] - g) * f);
        });
        return "rgb(" + v.join(',') + ")";
      }
    }
  };
  chart.dataframe = {
    is: _isDataframe,
    split: function(raw, key){
      var hash, frames;
      raw == null && (raw = []);
      hash = {};
      frames = [];
      raw.map(function(r){
        var k;
        k = r[key] + "";
        if (!hash[k]) {
          frames.push(hash[k] = {
            id: r[key],
            raw: []
          });
        }
        return hash[k].raw.push(r);
      });
      return {
        frames: frames
      };
    }
  };
  if (typeof module != 'undefined' && module !== null) {
    module.exports = chart;
  } else if (typeof window != 'undefined' && window !== null) {
    window.chart = chart;
  }
  function deepEq$(x, y, type){
    var toString = {}.toString, hasOwnProperty = {}.hasOwnProperty,
        has = function (obj, key) { return hasOwnProperty.call(obj, key); };
    var first = true;
    return eq(x, y, []);
    function eq(a, b, stack) {
      var className, length, size, result, alength, blength, r, key, ref, sizeB;
      if (a == null || b == null) { return a === b; }
      if (a.__placeholder__ || b.__placeholder__) { return true; }
      if (a === b) { return a !== 0 || 1 / a == 1 / b; }
      className = toString.call(a);
      if (toString.call(b) != className) { return false; }
      switch (className) {
        case '[object String]': return a == String(b);
        case '[object Number]':
          return a != +a ? b != +b : (a == 0 ? 1 / a == 1 / b : a == +b);
        case '[object Date]':
        case '[object Boolean]':
          return +a == +b;
        case '[object RegExp]':
          return a.source == b.source &&
                 a.global == b.global &&
                 a.multiline == b.multiline &&
                 a.ignoreCase == b.ignoreCase;
      }
      if (typeof a != 'object' || typeof b != 'object') { return false; }
      length = stack.length;
      while (length--) { if (stack[length] == a) { return true; } }
      stack.push(a);
      size = 0;
      result = true;
      if (className == '[object Array]') {
        alength = a.length;
        blength = b.length;
        if (first) {
          switch (type) {
          case '===': result = alength === blength; break;
          case '<==': result = alength <= blength; break;
          case '<<=': result = alength < blength; break;
          }
          size = alength;
          first = false;
        } else {
          result = alength === blength;
          size = alength;
        }
        if (result) {
          while (size--) {
            if (!(result = size in a == size in b && eq(a[size], b[size], stack))){ break; }
          }
        }
      } else {
        if ('constructor' in a != 'constructor' in b || a.constructor != b.constructor) {
          return false;
        }
        for (key in a) {
          if (has(a, key)) {
            size++;
            if (!(result = has(b, key) && eq(a[key], b[key], stack))) { break; }
          }
        }
        if (result) {
          sizeB = 0;
          for (key in b) {
            if (has(b, key)) { ++sizeB; }
          }
          if (first) {
            if (type === '<<=') {
              result = size < sizeB;
            } else if (type === '<==') {
              result = size <= sizeB
            } else {
              result = size === sizeB;
            }
          } else {
            first = false;
            result = size === sizeB;
          }
        }
      }
      stack.pop();
      return result;
    }
  }
  function in$(x, xs){
    var i = -1, l = xs.length >>> 0;
    while (++i < l) if (x === xs[i]) return true;
    return false;
  }
  function import$(obj, src){
    var own = {}.hasOwnProperty;
    for (var key in src) if (own.call(src, key)) obj[key] = src[key];
    return obj;
  }
}).call(this);
var chart = module.exports;
(function(){
  var d3f, format;
  d3f = {
    re: /^(?:(.)?([<>=^]))?([+\-( ])?([$#])?(0)?(\d+)?(,)?(\.\d+)?(~)?([a-z%])?$/i,
    prefixes: ['y', 'z', 'a', 'f', 'p', 'n', 'µ', 'm'].concat([''], ['k', 'M', 'G', 'T', 'P', 'E', 'Z', 'Y']),
    locale: {
      decimal: '.',
      thousands: ',',
      grouping: [3],
      currency: ['$', ''],
      minus: '−',
      percent: '%',
      nan: 'NaN'
    },
    parts: function(x, p){
      var i, c;
      if (!isFinite(x) || x === 0) {
        return null;
      }
      x = p
        ? x.toExponential(p - 1)
        : x.toExponential();
      if ((i = x.indexOf('e')) < 0) {
        return null;
      }
      c = x.slice(0, i);
      return [c.length > 1 ? c[0] + c.slice(2) : c, +x.slice(i + 1)];
    },
    rounded: function(x, p){
      var d, c, e;
      if (!(d = d3f.parts(x, p))) {
        return x + "";
      }
      c = d[0], e = d[1];
      if (e < 0) {
        return "0." + new Array(-e).join('0') + c;
      } else if (c.length > e + 1) {
        return c.slice(0, e + 1) + '.' + c.slice(e + 1);
      } else {
        return c + new Array(e - c.length + 2).join('0');
      }
    },
    prefixAuto: function(x, p){
      var d, c, e, i, n;
      if (!(d = d3f.parts(x, p))) {
        d3f._pe = undefined;
        return x.toPrecision(p);
      }
      c = d[0], e = d[1];
      d3f._pe = Math.max(-8, Math.min(8, Math.floor(e / 3))) * 3;
      i = e - d3f._pe + 1;
      n = c.length;
      if (i === n) {
        return c;
      } else if (i > n) {
        return c + new Array(i - n + 1).join('0');
      } else if (i > 0) {
        return c.slice(0, i) + '.' + c.slice(i);
      } else {
        return "0." + new Array(1 - i).join('0') + d3f.parts(x, Math.max(0, p + i - 1))[0];
      }
    },
    decimal: function(x){
      if (Math.abs(x = Math.round(x)) >= 1e21) {
        return x.toLocaleString('en').replace(/,/g, '');
      } else {
        return x.toString(10);
      }
    },
    types: {
      "%": function(x, p){
        return (x * 100).toFixed(p);
      },
      b: function(x){
        return Math.round(x).toString(2);
      },
      c: function(x){
        return x + "";
      },
      d: function(x){
        return d3f.decimal(x);
      },
      e: function(x, p){
        return x.toExponential(p);
      },
      f: function(x, p){
        return x.toFixed(p);
      },
      g: function(x, p){
        return x.toPrecision(p);
      },
      o: function(x){
        return Math.round(x).toString(8);
      },
      p: function(x, p){
        return d3f.rounded(x * 100, p);
      },
      r: function(x, p){
        return d3f.rounded(x, p);
      },
      s: function(x, p){
        return d3f.prefixAuto(x, p);
      },
      X: function(x){
        return Math.round(x).toString(16).toUpperCase();
      },
      x: function(x){
        return Math.round(x).toString(16);
      }
    },
    trim: function(s){
      var ref$, i0, i1, i$, to$, i, c;
      ref$ = [-1, -1], i0 = ref$[0], i1 = ref$[1];
      for (i$ = 1, to$ = s.length; i$ < to$; ++i$) {
        i = i$;
        c = s[i];
        if (c === '.') {
          i0 = i1 = i;
        } else if (c === '0') {
          if (i0 === 0) {
            i0 = i;
          }
          i1 = i;
        } else {
          if (!+c) {
            break;
          }
          if (i0 > 0) {
            i0 = 0;
          }
        }
      }
      if (i0 > 0) {
        return s.slice(0, i0) + s.slice(i1 + 1);
      } else {
        return s;
      }
    },
    group: function(value, width){
      var ref$, grouping, thousands, i, t, j, g, len;
      ref$ = d3f.locale, grouping = ref$.grouping, thousands = ref$.thousands;
      ref$ = [value.length, [], 0, grouping[0], 0], i = ref$[0], t = ref$[1], j = ref$[2], g = ref$[3], len = ref$[4];
      while (i > 0 && g > 0) {
        if (len + g + 1 > width) {
          g = Math.max(1, width - len);
        }
        t.push(value.substring(i -= g, i + g));
        if ((len += g + 1) > width) {
          break;
        }
        g = grouping[j = (j + 1) % grouping.length];
      }
      return t.reverse().join(thousands);
    },
    format: function(spec){
      var m, L, fill, align, sign, symbol, zero, width, comma, precision, trim, type, ref$, prefix, suffix, ft, maybeSuffix;
      if (!(m = d3f.re.exec(spec))) {
        throw new Error("invalid format: " + spec);
      }
      L = d3f.locale;
      fill = m[1] != null ? m[1] : ' ';
      align = m[2] || '>';
      sign = m[3] || '-';
      symbol = m[4] || '';
      zero = !!m[5];
      width = m[6] != null ? +m[6] : undefined;
      comma = !!m[7];
      precision = m[8] ? +m[8].slice(1) : undefined;
      trim = !!m[9];
      type = m[10] || '';
      if (type === 'n') {
        ref$ = [true, 'g'], comma = ref$[0], type = ref$[1];
      } else if (!d3f.types[type]) {
        if (!(precision != null)) {
          precision = 12;
        }
        ref$ = [true, 'g'], trim = ref$[0], type = ref$[1];
      }
      if (zero || (fill === '0' && align === '=')) {
        ref$ = [true, '0', '='], zero = ref$[0], fill = ref$[1], align = ref$[2];
      }
      prefix = symbol === '$'
        ? L.currency[0]
        : symbol === '#' && /[boxX]/.test(type) ? '0' + type.toLowerCase() : '';
      suffix = symbol === '$'
        ? L.currency[1]
        : /[%p]/.test(type) ? L.percent : '';
      ft = d3f.types[type];
      maybeSuffix = /[defgprs%]/.test(type);
      precision = !(precision != null)
        ? 6
        : /[gprs]/.test(type)
          ? Math.max(1, Math.min(21, precision))
          : Math.max(0, Math.min(20, precision));
      return function(value){
        var ref$, vp, vs, neg, i$, to$, i, c, len, padding, h;
        ref$ = [prefix, suffix], vp = ref$[0], vs = ref$[1];
        if (type === 'c') {
          vs = ft(value) + vs;
          value = '';
        } else {
          value = +value;
          neg = value < 0 || 1 / value < 0;
          value = isNaN(value)
            ? L.nan
            : ft(Math.abs(value), precision);
          if (trim) {
            value = d3f.trim(value);
          }
          if (neg && +value === 0 && sign !== '+') {
            neg = false;
          }
          vp = (neg
            ? sign === '('
              ? sign
              : L.minus
            : sign === '-' || sign === '(' ? '' : sign) + vp;
          vs = (type === 's' && !isNaN(value) && d3f._pe != null ? d3f.prefixes[8 + d3f._pe / 3] : '') + vs + (neg && sign === '(' ? ')' : '');
          if (maybeSuffix) {
            for (i$ = 0, to$ = value.length; i$ < to$; ++i$) {
              i = i$;
              c = value.charCodeAt(i);
              if (48 > c || c > 57) {
                vs = (c === 46
                  ? L.decimal + value.slice(i + 1)
                  : value.slice(i)) + vs;
                value = value.slice(0, i);
                break;
              }
            }
          }
        }
        if (comma && !zero) {
          value = d3f.group(value, Infinity);
        }
        len = vp.length + value.length + vs.length;
        padding = len < width ? new Array(width - len + 1).join(fill) : '';
        if (comma && zero) {
          value = d3f.group(padding + value, padding.length ? width - vs.length : Infinity);
          padding = '';
        }
        switch (align) {
        case '<':
          return vp + value + vs + padding;
        case '=':
          return vp + padding + value + vs;
        case '^':
          h = padding.length >> 1;
          return padding.slice(0, h) + vp + value + vs + padding.slice(h);
        default:
          return padding + vp + value + vs;
        }
      };
    }
  };
  format = {
    d3: function(s){
      if ((typeof d3 != 'undefined' && d3 !== null) && d3.format) {
        return d3.format(s);
      } else {
        return d3f.format(s);
      }
    },
    from: function(s){
      var e;
      try {
        return format.d3(s);
      } catch (e$) {
        e = e$;
        return function(it){
          return it;
        };
      }
    },
    auto: function(list){
      var s, intRate, diffs, i, diffAvg, type, size;
      list == null && (list = []);
      return format.d3(".3s");
      list = list.map(function(it){
        return +it;
      }).filter(function(it){
        return !isNaN(it);
      });
      if (!list.length) {
        return format.d3("d");
      }
      list.sort(function(a, b){
        return a - b;
      });
      s = Math.max.apply(Math, list.map(function(it){
        var s, ref$;
        s = 1;
        while (it) {
          if (it % 10) {
            break;
          }
          it = Math.floor(it / 10);
          s++;
        }
        return (ref$ = Math.ceil(Math.log(it || 1) / Math.log(10) - s)) > 0 ? ref$ : 0;
      }));
      intRate = list.filter(function(it){
        return Math.floor(it) === it;
      }).length / list.length;
      diffs = (function(){
        var i$, to$, results$ = [];
        for (i$ = 1, to$ = list.length; i$ < to$; ++i$) {
          i = i$;
          results$.push(Math.abs(list[i] - list[i - 1]));
        }
        return results$;
      }()).map(function(it){
        return Math.log(it ? it : 1) / Math.log(10);
      });
      diffAvg = diffs.reduce(function(a, b){
        return a + b;
      }, 0) / list.length;
      type = intRate > 0.9 ? "s" : "f";
      size = diffAvg >= 0
        ? s > 0 ? s : 0
        : Math.ceil(Math.abs(diffAvg));
      return format.d3("." + size + type);
    },
    simple: function(v){
      if (isNaN(v = +v)) {
        return v;
      }
      return v >= 1000000000
        ? (v / 1000000000).toFixed(0) + "G"
        : v >= 1000000
          ? (v / 1000000).toFixed(0) + "M"
          : v >= 1000
            ? (v / 1000).toFixed(0) + "K"
            : Math.floor(v) === v
              ? v.toFixed(0)
              : v.toFixed(2);
    }
  };
  format._d3f = d3f;
  if (typeof chart != 'undefined' && chart !== null) {
    (chart.utils || (chart.utils = {})).format = format;
  }
}).call(this);
(function(){
  var e10, e5, e2, tickSpec, ticks, identity, interpNumber, interpValue, normalize, bisectRight, piecewise, continuous, linear, transformPow, transformSqrt, transformSquare, pow, sqrt, symlog, band, point, pointish, scale;
  e10 = Math.sqrt(50);
  e5 = Math.sqrt(10);
  e2 = Math.sqrt(2);
  tickSpec = function(start, stop, count){
    var step, power, error, factor, inc, i1, i2;
    step = (stop - start) / Math.max(0, count);
    power = Math.floor(Math.log10(step));
    error = step / Math.pow(10, power);
    factor = error >= e10
      ? 10
      : error >= e5
        ? 5
        : error >= e2 ? 2 : 1;
    if (power < 0) {
      inc = Math.pow(10, -power) / factor;
      i1 = Math.round(start * inc);
      i2 = Math.round(stop * inc);
      if (i1 / inc < start) {
        i1++;
      }
      if (i2 / inc > stop) {
        i2--;
      }
      inc = -inc;
    } else {
      inc = Math.pow(10, power) * factor;
      i1 = Math.round(start / inc);
      i2 = Math.round(stop / inc);
      if (i1 * inc < start) {
        i1++;
      }
      if (i2 * inc > stop) {
        i2--;
      }
    }
    if (i2 < i1 && 0.5 <= count && count < 2) {
      return tickSpec(start, stop, count * 2);
    }
    return [i1, i2, inc];
  };
  ticks = function(start, stop, count){
    var ref$, reverse, i1, i2, inc, n, i$, i, k, results$ = [];
    ref$ = [+start, +stop, +count], start = ref$[0], stop = ref$[1], count = ref$[2];
    if (!(count > 0)) {
      return [];
    }
    if (start === stop) {
      return [start];
    }
    reverse = stop < start;
    ref$ = reverse
      ? tickSpec(stop, start, count)
      : tickSpec(start, stop, count), i1 = ref$[0], i2 = ref$[1], inc = ref$[2];
    if (!(i2 >= i1)) {
      return [];
    }
    n = i2 - i1 + 1;
    for (i$ = 0; i$ < n; ++i$) {
      i = i$;
      k = reverse
        ? i2 - i
        : i1 + i;
      if (inc < 0) {
        results$.push(k / -inc);
      } else {
        results$.push(k * inc);
      }
    }
    return results$;
  };
  identity = function(x){
    return x;
  };
  interpNumber = function(a, b){
    var ref$;
    ref$ = [+a, +b], a = ref$[0], b = ref$[1];
    return function(t){
      return a * (1 - t) + b * t;
    };
  };
  interpValue = function(a, b){
    if (typeof b === 'number') {
      return interpNumber(a, b);
    }
    if (!((typeof chart != 'undefined' && chart !== null) && chart.utils && chart.utils.anim)) {
      return function(){
        return b;
      };
    }
    return chart.utils.anim.interpolate(a, b);
  };
  normalize = function(a, b){
    a = +a;
    b = b - a;
    if (b) {
      return function(x){
        return (x - a) / b;
      };
    } else {
      if (isNaN(b)) {
        return function(){
          return NaN;
        };
      } else {
        return function(){
          return 0.5;
        };
      }
    }
  };
  bisectRight = function(a, x, lo, hi){
    var mid;
    while (lo < hi) {
      mid = lo + hi >>> 1;
      if (x < a[mid]) {
        hi = mid;
      } else {
        lo = mid + 1;
      }
    }
    return lo;
  };
  piecewise = function(dm, rg, ip){
    var j, ref$, d0, d1, r0, r1, n, i, ns, res$, i$, ips;
    j = Math.min(dm.length, rg.length) - 1;
    if (j <= 1) {
      ref$ = [dm[0], dm[1], rg[0], rg[1]], d0 = ref$[0], d1 = ref$[1], r0 = ref$[2], r1 = ref$[3];
      ref$ = d1 < d0
        ? [normalize(d1, d0), ip(r1, r0)]
        : [normalize(d0, d1), ip(r0, r1)], n = ref$[0], i = ref$[1];
      return function(x){
        return i(n(x));
      };
    }
    if (dm[j] < dm[0]) {
      dm = dm.slice().reverse();
      rg = rg.slice().reverse();
    }
    res$ = [];
    for (i$ = 0; i$ < j; ++i$) {
      i = i$;
      res$.push(normalize(dm[i], dm[i + 1]));
    }
    ns = res$;
    res$ = [];
    for (i$ = 0; i$ < j; ++i$) {
      i = i$;
      res$.push(ip(rg[i], rg[i + 1]));
    }
    ips = res$;
    return function(x){
      var i;
      i = bisectRight(dm, x, 1, j) - 1;
      return ips[i](ns[i](x));
    };
  };
  continuous = function(tf, utf){
    var ref$, dm, rg, clamp, out, inp, clamper, rescale, s;
    tf == null && (tf = identity);
    utf == null && (utf = identity);
    ref$ = [[0, 1], [0, 1], false], dm = ref$[0], rg = ref$[1], clamp = ref$[2];
    ref$ = [null, null], out = ref$[0], inp = ref$[1];
    clamper = function(x){
      var ref$, a, b;
      if (!clamp) {
        return x;
      }
      ref$ = [dm[0], dm[Math.min(dm.length, rg.length) - 1]], a = ref$[0], b = ref$[1];
      if (a > b) {
        ref$ = [b, a], a = ref$[0], b = ref$[1];
      }
      return Math.max(a, Math.min(b, x));
    };
    rescale = function(){
      out = null;
      inp = null;
      return s;
    };
    s = function(x){
      if (!(x != null) || isNaN(x = +x)) {
        return undefined;
      }
      if (!out) {
        out = piecewise(dm.map(tf), rg, interpValue);
      }
      return out(tf(clamper(x)));
    };
    s.invert = function(y){
      if (!inp) {
        inp = piecewise(rg, dm.map(tf), interpNumber);
      }
      return clamper(utf(inp(y)));
    };
    s.domain = function(it){
      if (!arguments.length) {
        return dm.slice();
      }
      dm = Array.from(it, function(v){
        return +v;
      });
      return rescale();
    };
    s.range = function(it){
      if (!arguments.length) {
        return rg.slice();
      }
      rg = Array.from(it);
      return rescale();
    };
    s.clamp = function(it){
      if (!arguments.length) {
        return clamp;
      }
      clamp = !!it;
      return rescale();
    };
    s.ticks = function(count){
      count == null && (count = 10);
      return ticks(dm[0], dm[dm.length - 1], count);
    };
    s._transform = function(t, u){
      tf = t;
      utf = u;
      return rescale();
    };
    s._copy = function(c){
      return c.domain(dm).range(rg).clamp(clamp);
    };
    s.copy = function(){
      return s._copy(continuous(tf, utf));
    };
    return s;
  };
  linear = function(){
    return continuous();
  };
  transformPow = function(e){
    return function(x){
      if (x < 0) {
        return -Math.pow(-x, e);
      } else {
        return Math.pow(x, e);
      }
    };
  };
  transformSqrt = function(x){
    if (x < 0) {
      return -Math.sqrt(-x);
    } else {
      return Math.sqrt(x);
    }
  };
  transformSquare = function(x){
    if (x < 0) {
      return -x * x;
    } else {
      return x * x;
    }
  };
  pow = function(){
    var s, e, update;
    s = continuous();
    e = 1;
    update = function(){
      if (e === 1) {
        return s._transform(identity, identity);
      } else if (e === 0.5) {
        return s._transform(transformSqrt, transformSquare);
      } else {
        return s._transform(transformPow(e), transformPow(1 / e));
      }
    };
    s.exponent = function(it){
      if (!arguments.length) {
        return e;
      }
      e = +it;
      return update();
    };
    s.copy = function(){
      return s._copy(pow().exponent(e));
    };
    return s;
  };
  sqrt = function(){
    return pow().exponent(0.5);
  };
  symlog = function(){
    var s, c, update;
    s = continuous();
    c = 1;
    update = function(){
      return s._transform(function(x){
        return Math.sign(x) * Math.log1p(Math.abs(x / c));
      }, function(x){
        return Math.sign(x) * Math.expm1(Math.abs(x)) * c;
      });
    };
    s.constant = function(it){
      if (!arguments.length) {
        return c;
      }
      c = +it;
      return update();
    };
    s.copy = function(){
      return s._copy(symlog().constant(c));
    };
    return update();
  };
  band = function(){
    var ref$, dm, idx, r, pi, po, al, step, bw, vals, rescale, s;
    ref$ = [[], new Map(), [0, 1], 0, 0, 0.5], dm = ref$[0], idx = ref$[1], r = ref$[2], pi = ref$[3], po = ref$[4], al = ref$[5];
    ref$ = [0, 0, []], step = ref$[0], bw = ref$[1], vals = ref$[2];
    rescale = function(){
      var n, r0, r1, reverse, ref$, start, stop, res$, i$, i;
      n = dm.length;
      r0 = r[0], r1 = r[1];
      reverse = r1 < r0;
      ref$ = reverse
        ? [r1, r0]
        : [r0, r1], start = ref$[0], stop = ref$[1];
      step = (stop - start) / Math.max(1, n - pi + po * 2);
      start = start + (stop - start - step * (n - pi)) * al;
      bw = step * (1 - pi);
      res$ = [];
      for (i$ = 0; i$ < n; ++i$) {
        i = i$;
        res$.push(start + step * i);
      }
      vals = res$;
      if (reverse) {
        vals.reverse();
      }
      return s;
    };
    s = function(x){
      if (idx.has(x)) {
        return vals[idx.get(x)];
      } else {
        return undefined;
      }
    };
    s.domain = function(it){
      var ref$, i$, len$, v;
      if (!arguments.length) {
        return dm.slice();
      }
      ref$ = [[], new Map()], dm = ref$[0], idx = ref$[1];
      for (i$ = 0, len$ = it.length; i$ < len$; ++i$) {
        v = it[i$];
        if (!idx.has(v)) {
          idx.set(v, dm.push(v) - 1);
        }
      }
      return rescale();
    };
    s.range = function(it){
      if (!arguments.length) {
        return r.slice();
      }
      r = Array.from(it, function(v){
        return +v;
      });
      return rescale();
    };
    s.bandwidth = function(){
      return bw;
    };
    s.step = function(){
      return step;
    };
    s.paddingInner = function(it){
      if (!arguments.length) {
        return pi;
      }
      pi = Math.min(1, it);
      return rescale();
    };
    s.paddingOuter = function(it){
      if (!arguments.length) {
        return po;
      }
      po = it;
      return rescale();
    };
    s.padding = function(it){
      if (!arguments.length) {
        return pi;
      }
      pi = Math.min(1, po = it);
      return rescale();
    };
    s.align = function(it){
      if (!arguments.length) {
        return al;
      }
      al = Math.max(0, Math.min(1, it));
      return rescale();
    };
    s.copy = function(){
      return band().domain(dm).range(r).paddingInner(pi).paddingOuter(po).align(al);
    };
    return rescale();
  };
  point = function(){
    return pointish(band().paddingInner(1));
  };
  pointish = function(s){
    var copy;
    copy = s.copy;
    s.padding = s.paddingOuter;
    delete s.paddingInner;
    delete s.paddingOuter;
    s.copy = function(){
      return pointish(copy());
    };
    return s;
  };
  scale = {
    linear: linear,
    pow: pow,
    sqrt: sqrt,
    symlog: symlog,
    band: band,
    point: point,
    ticks: ticks
  };
  if (typeof chart != 'undefined' && chart !== null) {
    (chart.utils || (chart.utils = {})).scale = scale;
  }
}).call(this);
(function(){
  var abs, atan2, cos, sin, sqrt, min, max, pi, halfPi, tau, eps, pEps, tauEps, acos, asin, constant, accessor, Path, intersect, cornerTangents, arc, Linear, curveLinear, cardinalPoint, Cardinal, catmullPoint, CatmullRom, catmullRom, custom, curve, asArray, line, area, shape;
  abs = Math.abs, atan2 = Math.atan2, cos = Math.cos, sin = Math.sin, sqrt = Math.sqrt, min = Math.min, max = Math.max;
  pi = Math.PI;
  halfPi = pi / 2;
  tau = 2 * pi;
  eps = 1e-12;
  pEps = 1e-6;
  tauEps = tau - pEps;
  acos = function(x){
    if (x > 1) {
      return 0;
    } else if (x < -1) {
      return pi;
    } else {
      return Math.acos(x);
    }
  };
  asin = function(x){
    if (x >= 1) {
      return halfPi;
    } else if (x <= -1) {
      return -halfPi;
    } else {
      return Math.asin(x);
    }
  };
  constant = function(x){
    return function(){
      return x;
    };
  };
  accessor = function(v){
    if (typeof v === 'function') {
      return v;
    } else {
      return constant(+v);
    }
  };
  Path = function(digits){
    this._x0 = this._y0 = this._x1 = this._y1 = null;
    this._ = '';
    this._k = digits != null && Math.floor(digits) <= 15 ? Math.pow(10, Math.floor(digits)) : null;
    return this;
  };
  Path.prototype = {
    _a: function(cmd){
      var vs, res$, i$, to$, k;
      res$ = [];
      for (i$ = 1, to$ = arguments.length; i$ < to$; ++i$) {
        res$.push(arguments[i$]);
      }
      vs = res$;
      k = this._k;
      return this._ += cmd + (k != null ? vs.map(function(it){
        return Math.round(it * k) / k;
      }) : vs).join(',');
    },
    moveTo: function(x, y){
      this._x0 = this._x1 = +x;
      this._y0 = this._y1 = +y;
      return this._a('M', this._x0, this._y0);
    },
    closePath: function(){
      if (this._x1 !== null) {
        this._x1 = this._x0;
        this._y1 = this._y0;
        return this._ += 'Z';
      }
    },
    lineTo: function(x, y){
      this._x1 = +x;
      this._y1 = +y;
      return this._a('L', this._x1, this._y1);
    },
    bezierCurveTo: function(x1, y1, x2, y2, x, y){
      this._x1 = +x;
      this._y1 = +y;
      return this._a('C', +x1, +y1, +x2, +y2, this._x1, this._y1);
    },
    arc: function(x, y, r, a0, a1, ccw){
      var ref$, dx, dy, x0, y0, cw, da;
      ref$ = [+x, +y, +r, !!ccw], x = ref$[0], y = ref$[1], r = ref$[2], ccw = ref$[3];
      if (r < 0) {
        throw new Error("negative radius: " + r);
      }
      dx = r * cos(a0);
      dy = r * sin(a0);
      x0 = x + dx;
      y0 = y + dy;
      cw = ccw ? 0 : 1;
      da = ccw
        ? a0 - a1
        : a1 - a0;
      if (this._x1 === null) {
        this._a('M', x0, y0);
      } else if (abs(this._x1 - x0) > pEps || abs(this._y1 - y0) > pEps) {
        this._a('L', x0, y0);
      }
      if (!r) {
        return;
      }
      if (da < 0) {
        da = da % tau + tau;
      }
      if (da > tauEps) {
        this._a('A', r, r, 0, 1, cw, x - dx, y - dy);
        this._x1 = x0;
        this._y1 = y0;
        return this._a('A', r, r, 0, 1, cw, this._x1, this._y1);
      } else if (da > pEps) {
        this._x1 = x + r * cos(a1);
        this._y1 = y + r * sin(a1);
        return this._a('A', r, r, 0, da >= pi ? 1 : 0, cw, this._x1, this._y1);
      }
    },
    toString: function(){
      return this._;
    }
  };
  intersect = function(x0, y0, x1, y1, x2, y2, x3, y3){
    var ref$, x10, y10, x32, y32, t;
    ref$ = [x1 - x0, y1 - y0, x3 - x2, y3 - y2], x10 = ref$[0], y10 = ref$[1], x32 = ref$[2], y32 = ref$[3];
    t = y32 * x10 - x32 * y10;
    if (t * t < eps) {
      return;
    }
    t = (x32 * (y0 - y2) - y32 * (x0 - x2)) / t;
    return [x0 + t * x10, y0 + t * y10];
  };
  cornerTangents = function(x0, y0, x1, y1, r1, rc, cw){
    var x01, y01, lo, ox, oy, x11, y11, x10, y10, x00, y00, dx, dy, d2, r, D, d, cx0, cy0, cx1, cy1, dx0, dy0, dx1, dy1;
    x01 = x0 - x1;
    y01 = y0 - y1;
    lo = (cw
      ? rc
      : -rc) / sqrt(x01 * x01 + y01 * y01);
    ox = lo * y01;
    oy = -lo * x01;
    x11 = x0 + ox;
    y11 = y0 + oy;
    x10 = x1 + ox;
    y10 = y1 + oy;
    x00 = (x11 + x10) / 2;
    y00 = (y11 + y10) / 2;
    dx = x10 - x11;
    dy = y10 - y11;
    d2 = dx * dx + dy * dy;
    r = r1 - rc;
    D = x11 * y10 - x10 * y11;
    d = (dy < 0 ? -1 : 1) * sqrt(max(0, r * r * d2 - D * D));
    cx0 = (D * dy - dx * d) / d2;
    cy0 = (-D * dx - dy * d) / d2;
    cx1 = (D * dy + dx * d) / d2;
    cy1 = (-D * dx + dy * d) / d2;
    dx0 = cx0 - x00;
    dy0 = cy0 - y00;
    dx1 = cx1 - x00;
    dy1 = cy1 - y00;
    if (dx0 * dx0 + dy0 * dy0 > dx1 * dx1 + dy1 * dy1) {
      cx0 = cx1;
      cy0 = cy1;
    }
    return {
      cx: cx0,
      cy: cy0,
      x01: -ox,
      y01: -oy,
      x11: cx0 * (r1 / r - 1),
      y11: cy0 * (r1 / r - 1)
    };
  };
  arc = function(){
    var inner, outer, corner, padRadius, start, end, pad, digits, shape;
    inner = function(d){
      return d.innerRadius;
    };
    outer = function(d){
      return d.outerRadius;
    };
    corner = constant(0);
    padRadius = null;
    start = function(d){
      return d.startAngle;
    };
    end = function(d){
      return d.endAngle;
    };
    pad = function(d){
      return d && d.padAngle;
    };
    digits = 3;
    shape = function(){
      var args, ctx, r0, r1, a0, a1, da, cw, ref$, a01, a11, a00, a10, da0, da1, ap, rp, rc, rc0, rc1, p0, p1, x01, y01, x10, y10, x11, y11, x00, y00, oc, ax, ay, bx, by, kc, lc, t0, t1;
      args = arguments;
      ctx = new Path(digits);
      r0 = +inner.apply(this, args);
      r1 = +outer.apply(this, args);
      a0 = start.apply(this, args) - halfPi;
      a1 = end.apply(this, args) - halfPi;
      da = abs(a1 - a0);
      cw = a1 > a0;
      if (r1 < r0) {
        ref$ = [r1, r0], r0 = ref$[0], r1 = ref$[1];
      }
      if (!(r1 > eps)) {
        ctx.moveTo(0, 0);
      } else if (da > tau - eps) {
        ctx.moveTo(r1 * cos(a0), r1 * sin(a0));
        ctx.arc(0, 0, r1, a0, a1, !cw);
        if (r0 > eps) {
          ctx.moveTo(r0 * cos(a1), r0 * sin(a1));
          ctx.arc(0, 0, r0, a1, a0, cw);
        }
      } else {
        ref$ = [a0, a1, a0, a1, da, da], a01 = ref$[0], a11 = ref$[1], a00 = ref$[2], a10 = ref$[3], da0 = ref$[4], da1 = ref$[5];
        ap = pad.apply(this, args) / 2;
        rp = ap > eps && (padRadius
          ? +padRadius.apply(this, args)
          : sqrt(r0 * r0 + r1 * r1));
        rc = min(abs(r1 - r0) / 2, +corner.apply(this, args));
        rc0 = rc;
        rc1 = rc;
        if (rp > eps) {
          p0 = asin(rp / r0 * sin(ap));
          p1 = asin(rp / r1 * sin(ap));
          if ((da0 -= p0 * 2) > eps) {
            p0 *= cw
              ? 1
              : -1;
            a00 += p0;
            a10 -= p0;
          } else {
            da0 = 0;
            a00 = a10 = (a0 + a1) / 2;
          }
          if ((da1 -= p1 * 2) > eps) {
            p1 *= cw
              ? 1
              : -1;
            a01 += p1;
            a11 -= p1;
          } else {
            da1 = 0;
            a01 = a11 = (a0 + a1) / 2;
          }
        }
        x01 = r1 * cos(a01);
        y01 = r1 * sin(a01);
        x10 = r0 * cos(a10);
        y10 = r0 * sin(a10);
        if (rc > eps) {
          x11 = r1 * cos(a11);
          y11 = r1 * sin(a11);
          x00 = r0 * cos(a00);
          y00 = r0 * sin(a00);
          if (da < pi) {
            if (oc = intersect(x01, y01, x00, y00, x11, y11, x10, y10)) {
              ax = x01 - oc[0];
              ay = y01 - oc[1];
              bx = x11 - oc[0];
              by = y11 - oc[1];
              kc = 1 / sin(acos((ax * bx + ay * by) / (sqrt(ax * ax + ay * ay) * sqrt(bx * bx + by * by))) / 2);
              lc = sqrt(oc[0] * oc[0] + oc[1] * oc[1]);
              rc0 = min(rc, (r0 - lc) / (kc - 1));
              rc1 = min(rc, (r1 - lc) / (kc + 1));
            } else {
              rc0 = rc1 = 0;
            }
          }
        }
        if (!(da1 > eps)) {
          ctx.moveTo(x01, y01);
        } else if (rc1 > eps) {
          t0 = cornerTangents(x00, y00, x01, y01, r1, rc1, cw);
          t1 = cornerTangents(x11, y11, x10, y10, r1, rc1, cw);
          ctx.moveTo(t0.cx + t0.x01, t0.cy + t0.y01);
          if (rc1 < rc) {
            ctx.arc(t0.cx, t0.cy, rc1, atan2(t0.y01, t0.x01), atan2(t1.y01, t1.x01), !cw);
          } else {
            ctx.arc(t0.cx, t0.cy, rc1, atan2(t0.y01, t0.x01), atan2(t0.y11, t0.x11), !cw);
            ctx.arc(0, 0, r1, atan2(t0.cy + t0.y11, t0.cx + t0.x11), atan2(t1.cy + t1.y11, t1.cx + t1.x11), !cw);
            ctx.arc(t1.cx, t1.cy, rc1, atan2(t1.y11, t1.x11), atan2(t1.y01, t1.x01), !cw);
          }
        } else {
          ctx.moveTo(x01, y01);
          ctx.arc(0, 0, r1, a01, a11, !cw);
        }
        if (!(r0 > eps) || !(da0 > eps)) {
          ctx.lineTo(x10, y10);
        } else if (rc0 > eps) {
          t0 = cornerTangents(x10, y10, x11, y11, r0, -rc0, cw);
          t1 = cornerTangents(x01, y01, x00, y00, r0, -rc0, cw);
          ctx.lineTo(t0.cx + t0.x01, t0.cy + t0.y01);
          if (rc0 < rc) {
            ctx.arc(t0.cx, t0.cy, rc0, atan2(t0.y01, t0.x01), atan2(t1.y01, t1.x01), !cw);
          } else {
            ctx.arc(t0.cx, t0.cy, rc0, atan2(t0.y01, t0.x01), atan2(t0.y11, t0.x11), !cw);
            ctx.arc(0, 0, r0, atan2(t0.cy + t0.y11, t0.cx + t0.x11), atan2(t1.cy + t1.y11, t1.cx + t1.x11), cw);
            ctx.arc(t1.cx, t1.cy, rc0, atan2(t1.y11, t1.x11), atan2(t1.y01, t1.x01), !cw);
          }
        } else {
          ctx.arc(0, 0, r0, a10, a00, cw);
        }
      }
      ctx.closePath();
      return ctx.toString() || null;
    };
    shape.centroid = function(){
      var r, a;
      r = (+inner.apply(this, arguments) + +outer.apply(this, arguments)) / 2;
      a = (+start.apply(this, arguments) + +end.apply(this, arguments)) / 2 - pi / 2;
      return [cos(a) * r, sin(a) * r];
    };
    shape.innerRadius = function(it){
      if (!arguments.length) {
        return inner;
      }
      inner = accessor(it);
      return shape;
    };
    shape.outerRadius = function(it){
      if (!arguments.length) {
        return outer;
      }
      outer = accessor(it);
      return shape;
    };
    shape.cornerRadius = function(it){
      if (!arguments.length) {
        return corner;
      }
      corner = accessor(it);
      return shape;
    };
    shape.padRadius = function(it){
      if (!arguments.length) {
        return padRadius;
      }
      padRadius = it != null ? accessor(it) : null;
      return shape;
    };
    shape.startAngle = function(it){
      if (!arguments.length) {
        return start;
      }
      start = accessor(it);
      return shape;
    };
    shape.endAngle = function(it){
      if (!arguments.length) {
        return end;
      }
      end = accessor(it);
      return shape;
    };
    shape.padAngle = function(it){
      if (!arguments.length) {
        return pad;
      }
      pad = accessor(it);
      return shape;
    };
    shape.digits = function(it){
      if (!arguments.length) {
        return digits;
      }
      digits = it != null ? Math.floor(it) : null;
      return shape;
    };
    return shape;
  };
  Linear = function(ctx){
    this._context = ctx;
    return this;
  };
  Linear.prototype = {
    areaStart: function(){
      return this._line = 0;
    },
    areaEnd: function(){
      return this._line = NaN;
    },
    lineStart: function(){
      return this._point = 0;
    },
    lineEnd: function(){
      if (this._line || (this._line !== 0 && this._point === 1)) {
        this._context.closePath();
      }
      return this._line = 1 - this._line;
    },
    point: function(x, y){
      var ref$;
      ref$ = [+x, +y], x = ref$[0], y = ref$[1];
      if (this._point === 0) {
        this._point = 1;
        if (this._line) {
          return this._context.lineTo(x, y);
        } else {
          return this._context.moveTo(x, y);
        }
      } else {
        this._point = 2;
        return this._context.lineTo(x, y);
      }
    }
  };
  curveLinear = function(ctx){
    return new Linear(ctx);
  };
  cardinalPoint = function(o, x, y){
    var k;
    k = o._k;
    return o._context.bezierCurveTo(o._x1 + k * (o._x2 - o._x0), o._y1 + k * (o._y2 - o._y0), o._x2 + k * (o._x1 - x), o._y2 + k * (o._y1 - y), o._x2, o._y2);
  };
  Cardinal = function(ctx, tension){
    this._context = ctx;
    this._k = (1 - tension) / 6;
    return this;
  };
  Cardinal.prototype = {
    areaStart: function(){
      return this._line = 0;
    },
    areaEnd: function(){
      return this._line = NaN;
    },
    lineStart: function(){
      this._x0 = this._x1 = this._x2 = this._y0 = this._y1 = this._y2 = NaN;
      return this._point = 0;
    },
    lineEnd: function(){
      if (this._point === 2) {
        this._context.lineTo(this._x2, this._y2);
      } else if (this._point === 3) {
        cardinalPoint(this, this._x1, this._y1);
      }
      if (this._line || (this._line !== 0 && this._point === 1)) {
        this._context.closePath();
      }
      return this._line = 1 - this._line;
    },
    point: function(x, y){
      var ref$;
      ref$ = [+x, +y], x = ref$[0], y = ref$[1];
      if (this._point === 0) {
        this._point = 1;
        if (this._line) {
          this._context.lineTo(x, y);
        } else {
          this._context.moveTo(x, y);
        }
      } else if (this._point === 1) {
        this._point = 2;
        this._x1 = x;
        this._y1 = y;
      } else {
        this._point = 3;
        cardinalPoint(this, x, y);
      }
      ref$ = [this._x1, this._x2, x], this._x0 = ref$[0], this._x1 = ref$[1], this._x2 = ref$[2];
      return ref$ = [this._y1, this._y2, y], this._y0 = ref$[0], this._y1 = ref$[1], this._y2 = ref$[2], ref$;
    }
  };
  catmullPoint = function(o, x, y){
    var ref$, x1, y1, x2, y2, a, n, b, m;
    ref$ = [o._x1, o._y1, o._x2, o._y2], x1 = ref$[0], y1 = ref$[1], x2 = ref$[2], y2 = ref$[3];
    if (o._l01_a > eps) {
      a = 2 * o._l01_2a + 3 * o._l01_a * o._l12_a + o._l12_2a;
      n = 3 * o._l01_a * (o._l01_a + o._l12_a);
      x1 = (x1 * a - o._x0 * o._l12_2a + o._x2 * o._l01_2a) / n;
      y1 = (y1 * a - o._y0 * o._l12_2a + o._y2 * o._l01_2a) / n;
    }
    if (o._l23_a > eps) {
      b = 2 * o._l23_2a + 3 * o._l23_a * o._l12_a + o._l12_2a;
      m = 3 * o._l23_a * (o._l23_a + o._l12_a);
      x2 = (x2 * b + o._x1 * o._l23_2a - x * o._l12_2a) / m;
      y2 = (y2 * b + o._y1 * o._l23_2a - y * o._l12_2a) / m;
    }
    return o._context.bezierCurveTo(x1, y1, x2, y2, o._x2, o._y2);
  };
  CatmullRom = function(ctx, alpha){
    this._context = ctx;
    this._alpha = alpha;
    return this;
  };
  CatmullRom.prototype = {
    areaStart: function(){
      return this._line = 0;
    },
    areaEnd: function(){
      return this._line = NaN;
    },
    lineStart: function(){
      this._x0 = this._x1 = this._x2 = this._y0 = this._y1 = this._y2 = NaN;
      return this._l01_a = this._l12_a = this._l23_a = this._l01_2a = this._l12_2a = this._l23_2a = this._point = 0;
    },
    lineEnd: function(){
      if (this._point === 2) {
        this._context.lineTo(this._x2, this._y2);
      } else if (this._point === 3) {
        this.point(this._x2, this._y2);
      }
      if (this._line || (this._line !== 0 && this._point === 1)) {
        this._context.closePath();
      }
      return this._line = 1 - this._line;
    },
    point: function(x, y){
      var ref$, x23, y23;
      ref$ = [+x, +y], x = ref$[0], y = ref$[1];
      if (this._point) {
        x23 = this._x2 - x;
        y23 = this._y2 - y;
        this._l23_a = sqrt(this._l23_2a = Math.pow(x23 * x23 + y23 * y23, this._alpha));
      }
      if (this._point === 0) {
        this._point = 1;
        if (this._line) {
          this._context.lineTo(x, y);
        } else {
          this._context.moveTo(x, y);
        }
      } else if (this._point === 1) {
        this._point = 2;
      } else {
        this._point = 3;
        catmullPoint(this, x, y);
      }
      ref$ = [this._l12_a, this._l23_a], this._l01_a = ref$[0], this._l12_a = ref$[1];
      ref$ = [this._l12_2a, this._l23_2a], this._l01_2a = ref$[0], this._l12_2a = ref$[1];
      ref$ = [this._x1, this._x2, x], this._x0 = ref$[0], this._x1 = ref$[1], this._x2 = ref$[2];
      return ref$ = [this._y1, this._y2, y], this._y0 = ref$[0], this._y1 = ref$[1], this._y2 = ref$[2], ref$;
    }
  };
  catmullRom = (custom = function(alpha){
    var f;
    f = function(ctx){
      if (alpha) {
        return new CatmullRom(ctx, alpha);
      } else {
        return new Cardinal(ctx, 0);
      }
    };
    f.alpha = function(a){
      return custom(+a);
    };
    return f;
  }, custom(0.5));
  curve = {
    linear: curveLinear,
    catmullRom: catmullRom
  };
  asArray = function(x){
    if (typeof x === 'object' && 'length' in x) {
      return x;
    } else {
      return Array.from(x);
    }
  };
  line = function(x, y){
    var defined, cv, digits, fx, fy, shape;
    defined = constant(true);
    cv = curveLinear;
    digits = 3;
    fx = typeof x === 'function'
      ? x
      : x === undefined
        ? function(p){
          return p[0];
        }
        : constant(x);
    fy = typeof y === 'function'
      ? y
      : y === undefined
        ? function(p){
          return p[1];
        }
        : constant(y);
    shape = function(data){
      var n, defined0, out, buf, i$, i, ok, d;
      data = asArray(data);
      n = data.length;
      defined0 = false;
      out = cv(buf = new Path(digits));
      for (i$ = 0; i$ <= n; ++i$) {
        i = i$;
        ok = false;
        if (i < n) {
          d = data[i];
          ok = !!defined(d, i, data);
        }
        if (!ok === defined0) {
          defined0 = !defined0;
          if (defined0) {
            out.lineStart();
          } else {
            out.lineEnd();
          }
        }
        if (defined0) {
          out.point(+fx(d, i, data), +fy(d, i, data));
        }
      }
      return buf.toString() || null;
    };
    shape.x = function(it){
      if (!arguments.length) {
        return fx;
      }
      fx = accessor(it);
      return shape;
    };
    shape.y = function(it){
      if (!arguments.length) {
        return fy;
      }
      fy = accessor(it);
      return shape;
    };
    shape.defined = function(it){
      if (!arguments.length) {
        return defined;
      }
      defined = typeof it === 'function'
        ? it
        : constant(!!it);
      return shape;
    };
    shape.curve = function(it){
      if (!arguments.length) {
        return cv;
      }
      cv = it;
      return shape;
    };
    shape.digits = function(it){
      if (!arguments.length) {
        return digits;
      }
      digits = it != null ? Math.floor(it) : null;
      return shape;
    };
    return shape;
  };
  area = function(x0, y0, y1){
    var x1, defined, cv, digits, shape;
    x1 = null;
    defined = constant(true);
    cv = curveLinear;
    digits = 3;
    x0 = typeof x0 === 'function'
      ? x0
      : x0 === undefined
        ? function(p){
          return p[0];
        }
        : constant(+x0);
    y0 = typeof y0 === 'function'
      ? y0
      : y0 === undefined
        ? constant(0)
        : constant(+y0);
    y1 = typeof y1 === 'function'
      ? y1
      : y1 === undefined
        ? function(p){
          return p[1];
        }
        : constant(+y1);
    shape = function(data){
      var n, defined0, x0z, y0z, j, out, buf, i$, i, ok, d, k;
      data = asArray(data);
      n = data.length;
      defined0 = false;
      x0z = new Array(n);
      y0z = new Array(n);
      j = 0;
      out = cv(buf = new Path(digits));
      for (i$ = 0; i$ <= n; ++i$) {
        i = i$;
        ok = false;
        if (i < n) {
          d = data[i];
          ok = !!defined(d, i, data);
        }
        if (!ok === defined0) {
          defined0 = !defined0;
          if (defined0) {
            j = i;
            out.areaStart();
            out.lineStart();
          } else {
            out.lineEnd();
            out.lineStart();
            k = i - 1;
            while (k >= j) {
              out.point(x0z[k], y0z[k]);
              k--;
            }
            out.lineEnd();
            out.areaEnd();
          }
        }
        if (defined0) {
          x0z[i] = +x0(d, i, data);
          y0z[i] = +y0(d, i, data);
          out.point(x1
            ? +x1(d, i, data)
            : x0z[i], y1
            ? +y1(d, i, data)
            : y0z[i]);
        }
      }
      return buf.toString() || null;
    };
    shape.x = function(it){
      if (!arguments.length) {
        return x0;
      }
      x0 = accessor(it);
      x1 = null;
      return shape;
    };
    shape.x0 = function(it){
      if (!arguments.length) {
        return x0;
      }
      x0 = accessor(it);
      return shape;
    };
    shape.x1 = function(it){
      if (!arguments.length) {
        return x1;
      }
      x1 = it != null ? accessor(it) : null;
      return shape;
    };
    shape.y = function(it){
      if (!arguments.length) {
        return y0;
      }
      y0 = accessor(it);
      y1 = null;
      return shape;
    };
    shape.y0 = function(it){
      if (!arguments.length) {
        return y0;
      }
      y0 = accessor(it);
      return shape;
    };
    shape.y1 = function(it){
      if (!arguments.length) {
        return y1;
      }
      y1 = it != null ? accessor(it) : null;
      return shape;
    };
    shape.defined = function(it){
      if (!arguments.length) {
        return defined;
      }
      defined = typeof it === 'function'
        ? it
        : constant(!!it);
      return shape;
    };
    shape.curve = function(it){
      if (!arguments.length) {
        return cv;
      }
      cv = it;
      return shape;
    };
    shape.digits = function(it){
      if (!arguments.length) {
        return digits;
      }
      digits = it != null ? Math.floor(it) : null;
      return shape;
    };
    return shape;
  };
  shape = {
    arc: arc,
    line: line,
    area: area,
    curve: curve,
    path: function(digits){
      return new Path(digits);
    }
  };
  if (typeof chart != 'undefined' && chart !== null) {
    (chart.utils || (chart.utils = {})).shape = shape;
  }
}).call(this);
(function(){
  var clamp, turbo, discrete, quantize, color;
  clamp = function(v){
    return Math.max(0, Math.min(255, Math.round(v)));
  };
  turbo = function(t){
    var r, g, b;
    t = Math.max(0, Math.min(1, t));
    r = clamp(34.61 + t * (1172.33 - t * (10793.56 - t * (33300.12 - t * (38394.49 - t * 14825.05)))));
    g = clamp(23.31 + t * (557.33 + t * (1225.33 - t * (3574.96 - t * (1073.77 + t * 707.56)))));
    b = clamp(27.2 + t * (3211.1 - t * (15327.97 - t * (27814 - t * (22569.18 - t * 6838.66)))));
    return "rgb(" + r + ", " + g + ", " + b + ")";
  };
  discrete = function(range){
    var n;
    n = range.length;
    return function(t){
      return range[Math.max(0, Math.min(n - 1, Math.floor(t * n)))];
    };
  };
  quantize = function(interpolator, n){
    var i$, i, results$ = [];
    for (i$ = 0; i$ < n; ++i$) {
      i = i$;
      results$.push(interpolator(i / (n - 1)));
    }
    return results$;
  };
  color = {
    turbo: turbo,
    discrete: discrete,
    quantize: quantize
  };
  if (typeof chart != 'undefined' && chart !== null) {
    (chart.utils || (chart.utils = {})).color = color;
  }
}).call(this);
(function(){
  var svgns, now, ease, reNum, color, interpColor, interpString, interpolate, getV, setV, rmV, anim, join;
  svgns = "http://www.w3.org/2000/svg";
  now = function(){
    if (typeof performance != 'undefined' && performance !== null) {
      return performance.now();
    } else {
      return Date.now();
    }
  };
  ease = {
    linear: function(t){
      return t;
    },
    cubicInOut: function(t){
      t = t * 2;
      if (t <= 1) {
        return t * t * t / 2;
      } else {
        return ((t -= 2) * t * t + 2) / 2;
      }
    },
    cubicOut: function(t){
      return --t * t * t + 1;
    },
    quadInOut: function(t){
      t = t * 2;
      if (t <= 1) {
        return t * t / 2;
      } else {
        return (--t * (2 - t) + 1) / 2;
      }
    }
  };
  reNum = /[-+]?(?:\d+\.?\d*|\.?\d+)(?:[eE][-+]?\d+)?/g;
  color = function(c){
    var m, v;
    if (typeof c !== 'string') {
      return null;
    }
    c = c.trim();
    if (m = /^#([0-9a-f]{3,4})$/i.exec(c)) {
      v = m[1].split('').map(function(it){
        return parseInt(it + it, 16);
      });
      return [v[0], v[1], v[2], v[3] != null ? v[3] / 255 : 1];
    }
    if (m = /^#([0-9a-f]{6})([0-9a-f]{2})?$/i.exec(c)) {
      v = [0, 1, 2].map(function(i){
        return parseInt(m[1].substr(i * 2, 2), 16);
      });
      return v.concat([m[2] ? parseInt(m[2], 16) / 255 : 1]);
    }
    if (m = /^rgba?\(([^)]+)\)$/i.exec(c)) {
      v = m[1].split(/[\s,\/]+/).filter(function(it){
        return it;
      }).map(function(it){
        return parseFloat(it);
      });
      if (v.length < 3 || v.slice(0, 3).some(function(it){
        return isNaN(it);
      })) {
        return null;
      }
      return [v[0], v[1], v[2], v[3] != null && !isNaN(v[3]) ? v[3] : 1];
    }
    return null;
  };
  interpColor = function(a, b){
    return function(t){
      var ref$, r, g, bl, al;
      ref$ = [0, 1, 2, 3].map(function(i){
        return a[i] + (b[i] - a[i]) * t;
      }), r = ref$[0], g = ref$[1], bl = ref$[2], al = ref$[3];
      ref$ = [r, g, bl].map(function(it){
        var ref$, ref1$;
        return (ref$ = (ref1$ = Math.round(it)) > 0 ? ref1$ : 0) < 255 ? ref$ : 255;
      }), r = ref$[0], g = ref$[1], bl = ref$[2];
      al = isNaN(al)
        ? 1
        : (ref$ = al > 0 ? al : 0) < 1 ? ref$ : 1;
      if (al === 1) {
        return "rgb(" + r + ", " + g + ", " + bl + ")";
      } else {
        return "rgba(" + r + ", " + g + ", " + bl + ", " + al + ")";
      }
    };
  };
  interpString = function(a, b){
    var an, segs, last, i, m, bv, av;
    a = a + "";
    b = b + "";
    an = a.match(reNum) || [];
    segs = [];
    last = 0;
    i = 0;
    reNum.lastIndex = 0;
    while (m = reNum.exec(b)) {
      if (m.index > last) {
        segs.push(b.slice(last, m.index));
      }
      bv = +m[0];
      av = an[i] != null ? +an[i] : null;
      segs.push(av != null && av !== bv
        ? {
          a: av,
          b: bv
        }
        : m[0]);
      last = reNum.lastIndex;
      i++;
    }
    if (last < b.length) {
      segs.push(b.slice(last));
    }
    if (!segs.some(function(it){
      return typeof it === 'object';
    })) {
      return function(){
        return b;
      };
    }
    return function(t){
      return segs.map(function(it){
        if (typeof it === 'object') {
          return it.a + (it.b - it.a) * t;
        } else {
          return it;
        }
      }).join('');
    };
  };
  interpolate = function(a, b){
    var cb, ca;
    if (typeof b === 'number') {
      a = parseFloat(a);
      if (isNaN(a)) {
        a = 0;
      }
      return function(t){
        return a + (b - a) * t;
      };
    }
    if (!(a != null)) {
      return function(){
        return b;
      };
    }
    if (cb = color(b)) {
      if (!(ca = color(a))) {
        return function(){
          return b;
        };
      }
      return interpColor(ca, cb);
    }
    return interpString(a, b);
  };
  getV = function(node, k){
    if (k.startsWith('style:')) {
      return node.style.getPropertyValue(k.slice(6));
    } else {
      return node.getAttribute(k);
    }
  };
  setV = function(node, k, v){
    if (k.startsWith('style:')) {
      return node.style.setProperty(k.slice(6), v);
    } else {
      return node.setAttribute(k, v);
    }
  };
  rmV = function(node, k){
    if (k.startsWith('style:')) {
      return node.style.removeProperty(k.slice(6));
    } else {
      return node.removeAttribute(k);
    }
  };
  anim = function(opt){
    var this$ = this;
    opt == null && (opt = {});
    this._manual = !!opt.manual;
    this._now = 0;
    this._base = 0;
    this._since = now();
    this._speed = 1;
    this._frozen = false;
    this._dur = 350;
    this._immediate = false;
    this._back = 0;
    this._raf = null;
    this._list = new Map();
    this.evtHandler = {};
    this._tick = function(t){
      this$._raf = null;
      if (this$._manual || this$._frozen) {
        return;
      }
      this$._apply(this$.time());
      if (this$._list.size) {
        return this$._kick();
      }
    };
    return this;
  };
  anim.prototype = import$(Object.create(Object.prototype), {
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
    time: function(){
      if (this._manual) {
        return this._now;
      } else if (this._frozen) {
        return this._base;
      } else {
        return this._base + (now() - this._since) * this._speed;
      }
    },
    _rebase: function(){
      this._base = this.time();
      return this._since = now();
    },
    duration: function(v){
      if (!arguments.length) {
        return this._dur;
      }
      v = +v;
      this._dur = isNaN(v) || v < 0 ? 350 : v;
      return this;
    },
    immediate: function(v){
      if (!arguments.length) {
        return this._immediate;
      }
      this._immediate = !!v;
      return this;
    },
    speed: function(v){
      if (!arguments.length) {
        return this._speed;
      }
      v = +v;
      if (isNaN(v) || v <= 0) {
        v = 1;
      }
      if (v === this._speed) {
        return this;
      }
      if (!this._manual) {
        this._rebase();
      }
      this._speed = v;
      return this;
    },
    paused: function(){
      return this._frozen;
    },
    pause: function(){
      if (this._frozen) {
        return this;
      }
      if (!this._manual) {
        this._rebase();
      }
      this._frozen = true;
      if (this._raf) {
        cancelAnimationFrame(this._raf);
      }
      this._raf = null;
      return this;
    },
    resume: function(){
      if (!this._frozen) {
        return this;
      }
      this._since = now();
      this._frozen = false;
      if (this._list.size) {
        this._kick();
      }
      return this;
    },
    ago: function(ms, fn){
      this._back = ms || 0;
      try {
        fn();
      } finally {
        this._back = 0;
      }
      if (ms) {
        this._apply(this.time());
      }
      return this;
    },
    manual: function(v){
      if (!arguments.length) {
        return this._manual;
      }
      v = !!v;
      if (v === this._manual) {
        return this;
      }
      if (v) {
        this._now = this.time();
        this._manual = true;
        if (this._raf) {
          cancelAnimationFrame(this._raf);
        }
        this._raf = null;
      } else {
        this._base = this._now;
        this._since = now();
        this._manual = false;
        if (this._list.size) {
          this._kick();
        }
      }
      return this;
    },
    step: function(dt){
      dt == null && (dt = 1000 / 60);
      if (!this._manual) {
        this.manual(true);
      }
      dt = dt * this._speed;
      this._now += dt;
      this._apply(this._now);
      this.fire('step', this._now, dt);
      return this;
    },
    seek: function(t){
      if (!this._manual) {
        this.manual(true);
      }
      this._now = t;
      this._apply(this._now);
      this.fire('step', this._now, 0);
      return this;
    },
    busy: function(){
      return this._list.size > 0;
    },
    flush: function(){
      this._apply(Infinity);
      return this;
    },
    interrupt: function(node){
      return this._list['delete'](node);
    },
    _kick: function(){
      var this$ = this;
      if (this._manual || this._frozen || this._raf) {
        return;
      }
      if (!(typeof requestAnimationFrame != 'undefined' && requestAnimationFrame !== null)) {
        return setTimeout(function(){
          return this$._tick();
        }, 16);
      }
      return this._raf = requestAnimationFrame(this._tick);
    },
    tween: function(node, attrs, opt){
      var r, dur, delay, ez, immediate, item, start, k, v;
      attrs == null && (attrs = {});
      opt == null && (opt = {});
      r = this._dur / 350;
      dur = (opt.duration != null ? opt.duration : 350) * r;
      delay = (opt.delay || 0) * r;
      ez = typeof opt.ease === 'function'
        ? opt.ease
        : ease[opt.ease || 'cubic-in-out'] || ease.cubicInOut;
      immediate = this._immediate || (dur <= 0 && delay <= 0) || (!this._manual && (typeof document != 'undefined' && document !== null) && document.hidden);
      item = this._list.get(node) || {
        attr: {},
        cb: []
      };
      item.remove = !!opt.remove;
      if (opt.end) {
        item.cb.push(opt.end);
      }
      start = this.time() - this._back + delay;
      for (k in attrs) {
        v = attrs[k];
        if (!(v != null)) {
          rmV(node, k);
          delete item.attr[k];
          continue;
        }
        if (k.startsWith('style:') && !node.style.getPropertyValue(k.slice(6)) && window.getComputedStyle(node).getPropertyValue(k.slice(6)) === v + "") {
          delete item.attr[k];
        } else if (immediate) {
          setV(node, k, typeof v === 'function' ? v(1) : v);
          delete item.attr[k];
        } else if (typeof v === 'function') {
          item.attr[k] = {
            fn: v,
            start: start,
            dur: dur > 0 ? dur : 0,
            ease: ez
          };
        } else {
          item.attr[k] = {
            to: v,
            start: start,
            dur: dur > 0 ? dur : 0,
            ease: ez
          };
        }
      }
      this._list.set(node, item);
      if (immediate && !(function(){
        var results$ = [];
        for (k in item.attr) {
          results$.push(k);
        }
        return results$;
      }()).length) {
        this._done(node, item);
      } else if (!this._manual) {
        this._kick();
      }
      return this;
    },
    _done: function(node, item){
      this._list['delete'](node);
      if (item.remove && node.parentNode) {
        node.parentNode.removeChild(node);
      }
      return item.cb.map(function(it){
        return it.call(node);
      });
    },
    _apply: function(t){
      var i$, ref$, len$, ref1$, node, item, k, a, p, ref2$, results$ = [];
      for (i$ = 0, len$ = (ref$ = Array.from(this._list)).length; i$ < len$; ++i$) {
        ref1$ = ref$[i$], node = ref1$[0], item = ref1$[1];
        if (this._list.get(node) !== item) {
          continue;
        }
        for (k in ref1$ = item.attr) {
          a = ref1$[k];
          if (t < a.start) {
            continue;
          }
          if (a.fn) {
            p = a.dur ? (ref2$ = (t - a.start) / a.dur) < 1 ? ref2$ : 1 : 1;
            setV(node, k, a.fn(p >= 1
              ? 1
              : a.ease(p)));
            if (p >= 1) {
              delete item.attr[k];
            }
            continue;
          }
          if (!a.interp) {
            a.interp = interpolate(getV(node, k), a.to);
          }
          p = a.dur ? (ref2$ = (t - a.start) / a.dur) < 1 ? ref2$ : 1 : 1;
          if (p >= 1) {
            setV(node, k, a.to);
            delete item.attr[k];
          } else {
            setV(node, k, a.interp(a.ease(p)));
          }
        }
        if (!(fn$()).length) {
          results$.push(this._done(node, item));
        }
      }
      return results$;
      function fn$(){
        var results$ = [];
        for (k in item.attr) {
          results$.push(k);
        }
        return results$;
      }
    }
  });
  join = function(arg$){
    var root, tag, ref$, cls, data, key, olds, map, enter, update, nodes, exit, nx, i$, i, n;
    root = arg$.root, tag = (ref$ = arg$.tag) != null ? ref$ : 'g', cls = arg$.cls, data = (ref$ = arg$.data) != null
      ? ref$
      : [], key = arg$.key;
    key = key || function(d, i){
      return i;
    };
    olds = Array.from(root.childNodes).filter(function(n){
      return n.nodeType === 1 && n.tagName === tag && (!cls || n.classList.contains(cls));
    });
    map = new Map();
    ref$ = [[], [], [], []], enter = ref$[0], update = ref$[1], nodes = ref$[2], exit = ref$[3];
    olds.map(function(n, i){
      var k;
      k = key(n.__data__, i);
      if (map.has(k)) {
        return exit.push(n);
      } else {
        return map.set(k, n);
      }
    });
    data.map(function(d, i){
      var k, n;
      k = key(d, i);
      if (n = map.get(k)) {
        map['delete'](k);
        update.push(n);
      } else {
        n = document.createElementNS(svgns, tag);
        if (cls) {
          n.setAttribute('class', cls);
        }
        n._entering = true;
        enter.push(n);
      }
      n.__data__ = d;
      return nodes.push(n);
    });
    nx = null;
    for (i$ = nodes.length - 1; i$ >= 0; --i$) {
      i = i$;
      n = nodes[i];
      if (!n._entering) {
        nx = n;
        continue;
      }
      delete n._entering;
      root.insertBefore(n, nx);
      nx = n;
    }
    exit = exit.concat(Array.from(map.values()));
    return {
      enter: enter,
      update: update,
      exit: exit,
      nodes: nodes
    };
  };
  anim.ease = ease;
  anim.interpolate = interpolate;
  anim.join = join;
  if (typeof chart != 'undefined' && chart !== null) {
    (chart.utils || (chart.utils = {})).anim = anim;
  }
  function import$(obj, src){
    var own = {}.hasOwnProperty;
    for (var key in src) if (own.call(src, key)) obj[key] = src[key];
    return obj;
  }
}).call(this);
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
(function(){
  var tint;
  tint = function(opt){
    opt == null && (opt = {});
    this.isUnique = opt.unique != null ? opt.unique : true;
    this.map = {};
    this.nmap = [];
    this.wm = new WeakMap();
    this.count = 0;
    this.used = {};
    this._ext = opt.extent || [0, 1];
    this.set(opt.palette) || opt.colors;
    this.mode(opt.mode) || 0;
    return this;
  };
  tint['default'] = ['#e15c64', '#f7b26a', '#f3ed9d', '#a4bd81', '#a0d7d2', '#8db1da', '#daaedb'];
  tint.prototype = import$(Object.create(Object.prototype), {
    set: function(pal){
      var key, reset, ref$, this$ = this;
      pal == null && (pal = []);
      key = pal.key || pal.name;
      if (!(typeof reset != 'undefined' && reset !== null)) {
        reset = key != null && this.key !== key ? true : false;
      }
      this.key = key;
      this.colors = Array.isArray(pal) && pal.length
        ? pal
        : pal.colors && Array.isArray(pal.colors)
          ? pal.colors
          : tint['default'];
      this.nmap = pal.maps || [];
      this.tags = this.colors.map(function(it){
        return it.tag || [];
      });
      this.colors = this.colors.map(function(it){
        return it.value || it;
      });
      if (this.colors.length === 1) {
        this.colors.push(ldcolor.complement(this.colors[0]));
      }
      this.colors = this.colors.map(function(it){
        return ldcolor.hsl(it);
      });
      this.len = (ref$ = this.colors.length) > 2 ? ref$ : 2;
      if (reset) {
        this.reset();
      } else {
        this.nmap.map(function(d, i){
          return (Array.isArray(d)
            ? d
            : [d]).map(function(it){
            return this$.get(it, 0, i);
          });
        });
      }
      return this.tags.map(function(t, i){
        return t.map(function(it){
          return this$.get(it, 0, i);
        });
      });
    },
    unique: function(it){
      return it != null
        ? this.isUnique = !!it
        : this.isUnique;
    },
    reset: function(){
      var this$ = this;
      this.map = {};
      this.wm = new WeakMap();
      this.count = 0;
      this.used = {};
      return (this.nmap || []).map(function(d, i){
        return (Array.isArray(d)
          ? d
          : [d]).map(function(it){
          return this$.get(it, 0, i);
        });
      });
    },
    mode: function(m){
      if (arguments.length === 0) {
        return this._m;
      }
      return this._m = m;
    },
    extent: function(v){
      if (arguments.length === 0) {
        return this._ext;
      }
      this._ext = v.map(function(it){
        if (it != null) {
          return it;
        } else {
          return 0;
        }
      });
      return this._ext.sort(function(a, b){
        return a - b;
      });
    },
    get: function(d, v, i){
      v == null && (v = 0);
      switch (this._m) {
      case 1:
        return this._vd(d, v);
      case 2:
        return this._vc(d, v);
      case 3:
        return this._vs(d, v);
      default:
        return this._d(d, v, i);
      }
    },
    _v: function(c, v){
      if (v > 0) {
        c = ldcolor.lighter(c, v);
      } else if (v < 0) {
        c = ldcolor.darker(c, -v);
      }
      return ldcolor.web(c);
    },
    _d: function(data, variant, idx){
      var val, next, seg, pos, ref$, fz, fm, c1, c2, h, s, l, ret, this$ = this;
      variant == null && (variant = 0);
      if (idx != null) {
        val = idx % this.len;
        this.used[val] = true;
        if (typeof data === 'object') {
          this.wm.set(data, val);
        } else {
          this.map[data] = val;
        }
      } else {
        next = function(){
          while (this$.used[this$.count]) {
            this$.count++;
          }
          return this$.count++;
        };
        if (typeof data === 'object') {
          if ((val = this.wm.get(data)) == null) {
            this.wm.set(data, val = next());
          }
        } else if ((val = this.map[data]) == null) {
          this.map[data] = val = next();
        }
        if (!this.isUnique) {
          val = val % this.len;
        }
      }
      if (val >= this.len) {
        seg = val % (this.len - 1);
        pos = Math.floor(val / (this.len - 1));
        ref$ = [0, 1], fz = ref$[0], fm = ref$[1];
        while (pos > 0) {
          ref$ = [fz * 2, fm * 2], fz = ref$[0], fm = ref$[1];
          if (pos % 2) {
            fz += 1;
          }
          pos = pos >> 1;
        }
        pos = fz / fm;
        ref$ = [this.colors[seg], this.colors[seg + 1]], c1 = ref$[0], c2 = ref$[1];
        ref$ = ['h', 's', 'l'].map(function(k){
          return pos * (c2[k] - c1[k]) + c1[k];
        }), h = ref$[0], s = ref$[1], l = ref$[2];
        ret = {
          h: h,
          s: s,
          l: l
        };
      } else {
        ret = this.colors[val];
      }
      return this._v(ret, variant);
    },
    _vs: function(data, variant){
      var ext, idx, i$, to$, i, ref$, ref1$;
      ext = this._ext || [0, 1];
      idx = -1;
      for (i$ = 0, to$ = ext.length - 1; i$ < to$; ++i$) {
        i = i$;
        if (data >= ext[i + 1]) {
          continue;
        }
        idx = i;
        break;
      }
      if (idx === -1) {
        idx = ext.length;
      }
      return this._v(this.colors[(ref$ = idx > 0 ? idx : 0) < (ref1$ = this.colors.length - 1) ? ref$ : ref1$], variant);
    },
    _vd: function(data, variant){
      var ext, v, ref$, ref1$;
      ext = this._ext || [0, 1];
      v = (ref$ = (ref1$ = (data - ext[0]) / (ext[1] - ext[0] || 1)) > 0 ? ref1$ : 0) < 1 ? ref$ : 1;
      return this._v(this.colors[Math.floor((ref$ = v * (this.len || 1)) < (ref1$ = this.len - 1) ? ref$ : ref1$)], variant);
    },
    _vc: function(data, variant){
      var ext, v, ref$, ref1$, i, i1, i2, c1, c2, pos, h, s, l;
      ext = this._ext || [0, 1];
      v = (ref$ = (ref1$ = (data - ext[0]) / (ext[1] - ext[0] || 1)) > 0 ? ref1$ : 0) < 1 ? ref$ : 1;
      i = v * ((ref$ = this.len - 1) > 0 ? ref$ : 0);
      ref$ = i === this.len - 1
        ? [(ref$ = this.len - 2) > 0 ? ref$ : 0, (ref$ = this.len - 1) > 0 ? ref$ : 0]
        : [Math.floor(i), Math.floor(i) + 1], i1 = ref$[0], i2 = ref$[1];
      ref$ = [this.colors[i1], this.colors[i2]], c1 = ref$[0], c2 = ref$[1];
      pos = i - i1;
      ref$ = ['h', 's', 'l'].map(function(k){
        return pos * (c2[k] - c1[k]) + c1[k];
      }), h = ref$[0], s = ref$[1], l = ref$[2];
      return this._v({
        h: h,
        s: s,
        l: l
      }, variant);
    },
    text: function(v, opt){
      var hcl;
      opt == null && (opt = {});
      hcl = ldcolor.hcl(this.get(v));
      return ldcolor.web(hcl.l > 50
        ? opt.textDark || '#000'
        : opt.textLight || '#fff');
    }
  });
  tint.mode = {
    ordinal: 0,
    discrete: 1,
    continuous: 2,
    ranges: 3
  };
  if (typeof chart != 'undefined' && chart !== null) {
    (chart.utils || (chart.utils = {})).tint = tint;
  }
  function import$(obj, src){
    var own = {}.hasOwnProperty;
    for (var key in src) if (own.call(src, key)) obj[key] = src[key];
    return obj;
  }
}).call(this);
(function(){
  var tick;
  tick = function(o){
    var ext, len, o_ext, gaps, ticks, steps, pow, delta, i$, i, g, s, j$, len$, j, step, ref$, ref1$, v, extent, base, lg, fmt, unit, labels, to$, t1, t2;
    o == null && (o = {});
    ext = o.extent || [0, 1];
    len = o.len || 3;
    ext = ext.map(function(it){
      if (!isNaN(it)) {
        return it;
      } else {
        return 0;
      }
    });
    if (ext[0] > ext[1]) {
      ext = [ext[1], ext[0]];
    }
    o_ext = ext;
    if (o.exp != null) {
      gaps = [10, 15, 20, 25, 30, 40, 50, 75, 100];
      ticks = [];
      steps = [];
      pow = Math.pow(10, o.exp);
      if (o.pretty != null && !o.pretty) {
        delta = ext[1] - ext[0];
        ticks = (function(){
          var i$, to$, results$ = [];
          for (i$ = 0, to$ = len; i$ <= to$; ++i$) {
            results$.push(i$);
          }
          return results$;
        }()).map(function(i){
          return delta * Math.pow(i / len, pow) + ext[0];
        });
      } else {
        ext = [[ext[0], 'floor'], [ext[1], 'ceil']].map(function(arg$){
          var t, n, ret;
          t = arg$[0], n = arg$[1];
          ret = gaps.map(function(d){
            return [d, Math.abs(t - Math[n](t / d) * d)];
          });
          ret.sort(function(a, b){
            return a[1] - b[1];
          });
          return ret[0][0] * Math[n](t / ret[0][0]);
        });
        delta = ext[1] - ext[0];
        for (i$ = 1; i$ <= len; ++i$) {
          i = i$;
          g = +(delta * (Math.pow(i / len, pow) - Math.pow((i - 1) / len, pow))).toFixed(2);
          s = Math.floor(Math.log(g) / Math.LN10);
          for (j$ = 0, len$ = gaps.length; j$ < len$; ++j$) {
            j = gaps[j$];
            if ((step = +(j * Math.pow(10, s - 1).toFixed(2))) >= g) {
              break;
            }
          }
          steps.push(step);
        }
        delta = steps.reduce(function(a, b){
          return a + b;
        }, 0);
        ext = [ext[0], (ref$ = ext[0] + delta) > (ref1$ = ext[1]) ? ref$ : ref1$];
        ext = [[ext[0], 'floor'], [ext[1], 'ceil']].map(function(arg$){
          var t, n, ret;
          t = arg$[0], n = arg$[1];
          ret = gaps.map(function(d){
            return [d, Math.abs(t - Math[n](t / d) * d)];
          });
          ret.sort(function(a, b){
            return a[1] - b[1];
          });
          return ret[0][0] * Math[n](t / ret[0][0]);
        });
        v = ext[0];
        for (i$ = 0; i$ < len; ++i$) {
          i = i$;
          ticks.push(v);
          v = v + steps[i];
          if (v >= o_ext[1]) {
            break;
          }
        }
        ticks.push(v);
      }
      ticks.sort(function(a, b){
        return a - b;
      });
      extent = [ticks[0], ticks[len - 1]];
    } else if (o.pretty != null && !o.pretty) {
      ticks = (function(){
        var i$, to$, results$ = [];
        for (i$ = 0, to$ = len; i$ < to$; ++i$) {
          results$.push(i$);
        }
        return results$;
      }()).map(function(i){
        var ref$;
        return ext[0] + (ext[1] - ext[0]) * i / ((ref$ = len - 1) > 1 ? ref$ : 1);
      });
      extent = [ticks[0], ticks[len - 1]];
    } else {
      g = (ext[1] - ext[0]) / (len + 1);
      s = Math.floor(Math.log((ext[1] - ext[0] || 1) / (len + 1)) / Math.LN10);
      for (i$ = 0, len$ = (ref$ = [10, 20, 25, 50, 100]).length; i$ < len$; ++i$) {
        i = ref$[i$];
        if ((step = i * Math.pow(10, s - 1)) > g) {
          break;
        }
      }
      base = step * Math.floor(ext[0] / step);
      ticks = (function(){
        var i$, to$, results$ = [];
        for (i$ = 0, to$ = len; i$ <= to$; ++i$) {
          results$.push(i$);
        }
        return results$;
      }()).map(function(i){
        return base + step * i;
      });
      extent = [ticks[0], ticks[len]];
    }
    if (lg = o.legend) {
      fmt = lg.format || function(it){
        return it;
      };
      unit = lg.unit || '';
      if (lg.range) {
        labels = [];
        for (i$ = 0, to$ = ticks.length - 1; i$ < to$; ++i$) {
          i = i$;
          ref$ = [ticks[i], ticks[i + 1]], t1 = ref$[0], t2 = ref$[1];
          labels.push({
            ext: [t1, t2],
            key: (t1 + t2) / 2,
            text: lg.text
              ? lg.text(t1, t2)
              : fmt(t1) + " - " + fmt(t2) + unit
          });
        }
      } else {
        labels = ticks.map(function(it){
          return {
            key: it,
            text: lg.text
              ? lg.text(it)
              : fmt(it) + "" + unit
          };
        });
      }
      labels.sort(function(a, b){
        if (a.key < b.key) {
          return 1;
        } else if (a.key > b.key) {
          return -1;
        } else {
          return 0;
        }
      });
    }
    return {
      ticks: ticks,
      extent: extent,
      labels: labels
    };
  };
  if (typeof chart != 'undefined' && chart !== null) {
    (chart.utils || (chart.utils = {})).tick = tick;
  }
}).call(this);
(function(){
  var font, config;
  font = {
    family: {
      type: 'font'
    },
    size: {
      type: 'quantity',
      'default': '1em',
      units: [
        {
          name: 'em',
          max: 10,
          step: 0.01,
          'default': 1
        }, {
          name: 'px',
          max: 256,
          step: 1,
          'default': 16
        }
      ]
    }
  };
  config = {
    from: function(c){
      var ret, _, this$ = this;
      ret = {};
      _ = function(o, c){
        var k, v;
        if (c.preset) {
          import$(o, JSON.parse(JSON.stringify(this$.preset[c.preset])));
        }
        for (k in c) {
          v = c[k];
          if (k === 'preset') {
            continue;
          }
          if (typeof v === 'string') {
            o[k] = JSON.parse(JSON.stringify(this$.preset[v])) || {};
          } else {
            _(o[k] || (o[k] = {}), v);
          }
        }
        return o;
      };
      return _(ret, c);
    },
    preset: {
      'default': {
        margin: {
          type: 'number',
          desc: {
            en: "space around the chart, in px",
            "zh-TW": "圖表四周的留白 ( px )"
          }
        },
        font: font,
        color: {
          type: 'color',
          'default': 'currentColor',
          desc: {
            en: "default color of text and lines",
            "zh-TW": "文字與線條的預設顏色"
          }
        },
        palette: {
          type: 'palette',
          desc: {
            en: "colors for the data series or categories",
            "zh-TW": "資料系列或類別的配色"
          }
        },
        background: {
          type: 'color',
          'default': 'transparent',
          desc: {
            en: "chart background; unselected parts also fade toward this color",
            "zh-TW": "圖表的背景色，未選取的部分也會往這個顏色淡化"
          }
        }
      },
      font: font,
      tip: {
        enabled: {
          type: 'boolean',
          'default': true,
          desc: {
            en: "show a tooltip when hovering over data",
            "zh-TW": "滑鼠移到資料上時顯示提示框"
          }
        },
        format: {
          type: 'format',
          'default': '.3s',
          desc: {
            en: "number format in the tooltip, e.g. .3s ( d3-format )",
            "zh-TW": "提示框裡數值的格式，例如 .3s ( d3-format )"
          }
        }
      },
      label: {
        format: {
          type: 'format',
          'default': '.3s',
          desc: {
            en: "number format of data labels",
            "zh-TW": "資料標籤的數值格式"
          }
        }
      },
      legend: {
        mode: {
          type: 'choice',
          values: ['list', 'direct'],
          'default': 'list',
          desc: {
            en: "list: a separate legend; direct: names placed next to the data ( falls back to list when the chart can't )",
            "zh-TW": "list：獨立的圖例清單；direct：名稱直接標在資料旁 ( 圖表不支援時改用 list )"
          }
        },
        selectable: {
          type: 'boolean',
          'default': true,
          desc: {
            en: "click legend items to show or hide them",
            "zh-TW": "可以點圖例項目來顯示或隱藏"
          }
        },
        actions: {
          type: 'boolean',
          'default': true,
          desc: {
            en: "show the select all / none buttons",
            "zh-TW": "顯示「全選 / 全不選」按鈕"
          }
        },
        enabled: {
          type: 'boolean',
          'default': true
        },
        position: {
          type: 'choice',
          values: ['bottom', 'right'],
          'default': 'right'
        },
        sort: {
          direction: {
            type: 'choice',
            values: ['asc', 'desc'],
            'default': 'desc'
          },
          mode: {
            type: 'choice',
            values: ['label', 'value', 'none'],
            'default': 'value',
            desc: {
              en: "sort items by label or value, or keep the data order ( none )",
              "zh-TW": "圖例項目依名稱或數值排序，none 維持資料順序"
            }
          }
        },
        subset: {
          mode: {
            type: 'choice',
            values: ['shrink', 'dim', 'partial'],
            'default': 'shrink',
            desc: {
              en: "how hidden items look: shrink removes them, dim keeps their place and lowers opacity",
              "zh-TW": "關掉的項目怎麼呈現：shrink 整個拿掉，dim 保留位置但變淡"
            }
          },
          opacity: {
            type: 'number',
            'default': 0.2,
            min: 0,
            max: 1,
            step: 0.05,
            desc: {
              en: "opacity of hidden items in dim mode",
              "zh-TW": "dim 模式下關掉的項目的透明度"
            }
          }
        },
        crossfilter: {
          type: 'boolean',
          'default': false,
          desc: {
            en: "legend selection also filters other charts on a dashboard. for charts whose legend items are data values, like pie",
            "zh-TW": "圖例的選取同時篩選儀表板上的其他圖；適用於圖例項目就是資料值的圖，例如圓餅圖"
          }
        }
      },
      bin: {
        enabled: {
          type: 'boolean',
          'default': false,
          desc: {
            en: "group raw values into ranges ( a histogram ); needs the value field bound",
            "zh-TW": "把原始數值分組成區間 ( 直方圖 )，需要綁定 value 欄位"
          }
        },
        width: {
          type: 'number',
          'default': 0,
          min: 0,
          max: 1000000,
          step: 0.01,
          desc: {
            en: "width of each range; 0 picks a round width automatically",
            "zh-TW": "每組的寬度；0 表示自動挑一個整齊的組距"
          }
        },
        count: {
          type: 'number',
          'default': 0,
          min: 0,
          max: 100,
          step: 1,
          desc: {
            en: "target number of groups when the width is automatic; 0 decides by the number of rows",
            "zh-TW": "自動組距時希望分成幾組；0 表示依資料筆數決定"
          }
        },
        anchor: {
          type: 'number',
          'default': 0,
          min: -1000000,
          max: 1000000,
          step: 0.01,
          desc: {
            en: "ranges are aligned so that boundaries fall on this value plus multiples of the width",
            "zh-TW": "區間邊界對齊的位置：邊界一定落在這個值加上組距的整數倍"
          }
        },
        closed: {
          type: 'choice',
          values: ['left', 'right'],
          'default': 'left',
          desc: {
            en: "which range a value on a boundary belongs to",
            "zh-TW": "剛好落在邊界上的值算進哪一側的區間"
          }
        },
        label: {
          type: 'choice',
          values: ['range', 'start', 'center'],
          'default': 'range',
          desc: {
            en: "label each group by its range, start or center",
            "zh-TW": "每組的標籤：區間、起點或中點"
          }
        },
        format: {
          type: 'format',
          'default': '',
          desc: {
            en: "number format of group labels; empty shows numbers as is",
            "zh-TW": "分組標籤的數值格式；空白表示照原樣顯示"
          }
        },
        empty: {
          type: 'boolean',
          'default': true,
          desc: {
            en: "keep groups that have no data",
            "zh-TW": "保留沒有資料的組"
          }
        }
      },
      axis: {
        enabled: {
          type: 'boolean',
          'default': true
        },
        grid: {
          show: {
            type: 'boolean',
            'default': false,
            desc: {
              en: "draw a grid line at each tick across the plot area",
              "zh-TW": "在每個刻度畫一條橫跨繪圖區的格線"
            }
          },
          color: {
            type: 'color',
            'default': 'currentColor'
          },
          opacity: {
            type: 'number',
            'default': 0.12,
            min: 0,
            max: 1,
            step: 0.01
          },
          width: {
            type: 'number',
            'default': 1,
            min: 0,
            max: 10,
            step: 0.5
          },
          dash: {
            type: 'text',
            'default': '',
            desc: {
              en: "dash pattern, e.g. 4 2; empty for a solid line",
              "zh-TW": "虛線樣式，例如 4 2；空白為實線"
            }
          }
        },
        center: {
          type: 'boolean',
          'default': false,
          desc: {
            en: "place the axis through the middle of the plot area ( only in charts that support it, e.g. scatter )",
            "zh-TW": "把軸放在繪圖區中間 ( 支援的圖才有作用，例如散佈圖 )"
          }
        },
        tick: {
          inner: {
            type: 'number',
            name: "Inner Tick Size",
            'default': 8,
            min: 0,
            max: 40,
            step: 0.1,
            desc: {
              en: "length of the tick marks, in px",
              "zh-TW": "刻度線的長度 ( px )"
            }
          },
          color: {
            type: 'color',
            'default': 'currentColor'
          },
          count: {
            type: 'number',
            'default': 4,
            min: 1,
            max: 40,
            desc: {
              en: "approximate number of ticks on a numeric axis",
              "zh-TW": "數值軸上大約要有幾個刻度"
            }
          },
          boundaryOffset: {
            type: 'boolean',
            'default': true,
            desc: {
              en: "align the first and last labels inward so they don't stick out past the ends of the axis",
              "zh-TW": "頭尾兩個標籤往內對齊，不凸出軸的兩端"
            }
          }
        },
        baseline: {
          show: {
            type: 'boolean',
            'default': true,
            desc: {
              en: "draw the axis line",
              "zh-TW": "畫出軸線"
            }
          },
          color: {
            type: 'color',
            'default': 'currentColor'
          }
        },
        label: {
          color: {
            type: 'color',
            'default': 'currentColor'
          },
          format: {
            type: 'format',
            'default': '.3s',
            desc: {
              en: "number format of the tick labels",
              "zh-TW": "刻度標籤的數值格式"
            }
          },
          direction: {
            type: 'choice',
            'default': 'horizontal',
            values: ['horizontal', 'angled', 'vertical', 'auto'],
            desc: {
              en: "label orientation; auto tries horizontal, angled, then vertical, and hides some labels only if none fits",
              "zh-TW": "標籤方向；auto 依序試水平、傾斜、垂直，都放不下才隱藏部分標籤"
            }
          },
          angle: {
            type: 'number',
            'default': 45,
            min: 0,
            max: 90,
            step: 1,
            desc: {
              en: "angle of angled labels, in degrees",
              "zh-TW": "傾斜標籤的角度 ( 度 )"
            }
          },
          gap: {
            type: 'number',
            'default': 1.5,
            min: 0,
            max: 10,
            step: 0.1,
            desc: {
              en: "minimum space between labels, in em; when they don't fit, only every nth label is shown",
              "zh-TW": "相鄰標籤至少要隔多遠 ( em )；太擠時每隔幾個才顯示一個"
            }
          },
          shrink: {
            type: 'boolean',
            'default': false,
            desc: {
              en: "when stacked labels ( a vertical axis, or vertical labels ) don't fit, shrink them first, down to min size, before hiding any",
              "zh-TW": "堆疊的標籤 ( 縱軸或垂直標籤 ) 放不下時先縮小字，最小到「最小字級」，還放不下才隱藏部分標籤"
            }
          },
          minSize: {
            type: 'number',
            'default': 8,
            min: 4,
            max: 32,
            step: 0.5,
            desc: {
              en: "smallest font size ( px ) shrink may use",
              "zh-TW": "縮小時最小的字級 ( px )"
            }
          },
          strategy: {
            type: 'choice',
            'default': 'stride',
            values: ['stride', 'ends'],
            desc: {
              en: "which labels to keep when they don't fit: stride keeps every nth from the first, ends always keeps the first and last",
              "zh-TW": "放不下時保留哪些標籤：stride 從第一個起每隔幾個留一個，ends 一定保留頭尾"
            }
          },
          tolerance: {
            type: 'number',
            'default': 0.2,
            min: 0,
            max: 1,
            step: 0.05,
            desc: {
              en: "with ends, how uneven the spacing may be ( 0.2 = ±20% ); 0 accepts only equal spacing",
              "zh-TW": "ends 模式下間距可以不平均到什麼程度 ( 0.2 = ±20% )；0 表示只接受完全平均"
            }
          },
          padding: {
            type: 'number',
            'default': 1,
            min: 0,
            max: 100,
            step: 0.5,
            desc: {
              en: "space between the tick marks and the labels",
              "zh-TW": "刻度與標籤之間的距離"
            }
          },
          font: font
        },
        caption: {
          color: {
            type: 'color',
            'default': 'currentColor'
          },
          text: {
            type: 'text',
            'default': '',
            desc: {
              en: "axis title",
              "zh-TW": "軸的標題文字"
            }
          },
          show: {
            type: 'boolean',
            'default': true
          },
          padding: {
            type: 'number',
            'default': 1,
            min: 0,
            max: 100,
            step: 0.5,
            desc: {
              en: "space between the labels and the axis title",
              "zh-TW": "刻度標籤與軸標題之間的距離"
            }
          },
          position: {
            type: 'choice',
            'default': 4,
            desc: {
              en: "where the axis title sits: inside or outside the axis, at its start, middle or end",
              "zh-TW": "軸標題的位置：軸內或軸外，對齊開頭、中間或結尾"
            },
            values: [
              {
                name: 'in / start',
                value: 0
              }, {
                name: 'in / middle',
                value: 1
              }, {
                name: 'in / end',
                value: 2
              }, {
                name: 'out / start',
                value: 3
              }, {
                name: 'out / middle',
                value: 4
              }, {
                name: 'out / end',
                value: 5
              }
            ]
          },
          font: font
        },
        sideNoteStart: {
          show: {
            type: 'boolean',
            'default': false
          },
          text: {
            type: 'text',
            'default': '',
            desc: {
              en: "a note at the start of the axis, e.g. a unit",
              "zh-TW": "寫在軸開頭的附註，例如單位"
            }
          },
          position: {
            type: 'choice',
            'default': 0,
            values: [
              {
                name: 'in',
                value: 0
              }, {
                name: 'out',
                value: 1
              }
            ],
            desc: {
              en: "put the note inside or outside the axis",
              "zh-TW": "附註放在軸的內側或外側"
            }
          },
          font: font,
          color: {
            type: 'color',
            'default': 'currentColor'
          },
          padding: {
            type: 'number',
            'default': 1,
            min: 0,
            max: 100,
            step: 0.5,
            desc: {
              en: "distance between the note and the axis",
              "zh-TW": "附註與軸的距離"
            }
          }
        },
        sideNoteEnd: {
          show: {
            type: 'boolean',
            'default': false
          },
          text: {
            type: 'text',
            'default': '',
            desc: {
              en: "a note at the end of the axis, e.g. a unit",
              "zh-TW": "寫在軸結尾的附註，例如單位"
            }
          },
          position: {
            type: 'choice',
            'default': 0,
            values: [
              {
                name: 'in',
                value: 0
              }, {
                name: 'out',
                value: 1
              }
            ],
            desc: {
              en: "put the note inside or outside the axis",
              "zh-TW": "附註放在軸的內側或外側"
            }
          },
          font: font,
          color: {
            type: 'color',
            'default': 'currentColor'
          },
          padding: {
            type: 'number',
            'default': 1,
            min: 0,
            max: 100,
            step: 0.5,
            desc: {
              en: "distance between the note and the axis",
              "zh-TW": "附註與軸的距離"
            }
          }
        }
      }
    },
    presetTabinfo: {
      axis: {
        '': {
          desc: {
            en: "the axis line, ticks, labels and title",
            "zh-TW": "軸線、刻度、標籤與軸標題"
          }
        },
        grid: {
          desc: {
            en: "grid lines across the plot area, one per tick; off by default",
            "zh-TW": "橫跨繪圖區的格線，每個刻度一條；預設關閉"
          }
        },
        tick: {
          desc: {
            en: "tick marks along the axis, and how many there are",
            "zh-TW": "沿著軸的刻度線，以及刻度的數量"
          }
        },
        baseline: {
          desc: {
            en: "the axis line itself",
            "zh-TW": "軸線本身"
          }
        },
        label: {
          desc: {
            en: "tick labels: format, direction, and which to hide when they don't fit",
            "zh-TW": "刻度標籤：格式、方向，以及放不下時隱藏哪些"
          }
        },
        caption: {
          desc: {
            en: "the axis title",
            "zh-TW": "軸的標題"
          }
        },
        sideNoteStart: {
          desc: {
            en: "a short note at the start of the axis, e.g. a unit",
            "zh-TW": "軸開頭的簡短附註，例如單位"
          }
        },
        sideNoteEnd: {
          desc: {
            en: "a short note at the end of the axis, e.g. a unit",
            "zh-TW": "軸結尾的簡短附註，例如單位"
          }
        }
      },
      legend: {
        '': {
          desc: {
            en: "the list of series or categories; click items to show or hide them",
            "zh-TW": "系列或類別的清單；點項目可以顯示或隱藏"
          }
        },
        sort: {
          desc: {
            en: "the order of the legend items",
            "zh-TW": "圖例項目的排列順序"
          }
        },
        subset: {
          desc: {
            en: "how items turned off in the legend are drawn",
            "zh-TW": "在圖例中關掉的項目怎麼呈現"
          }
        }
      },
      tip: {
        '': {
          desc: {
            en: "the box shown when hovering over data",
            "zh-TW": "滑鼠移到資料上時出現的提示框"
          }
        }
      },
      label: {
        '': {
          desc: {
            en: "values written on the chart next to the data",
            "zh-TW": "寫在資料旁的數值標籤"
          }
        }
      },
      bin: {
        '': {
          desc: {
            en: "group raw values into ranges to draw a histogram",
            "zh-TW": "把原始數值分組成區間，畫成直方圖"
          }
        }
      }
    },
    tabinfo: function(map){
      var ret, k, p, sub, ref$, v;
      map == null && (map = {});
      ret = {};
      for (k in map) {
        p = map[k];
        for (sub in ref$ = this.presetTabinfo[p] || {}) {
          v = ref$[sub];
          ret[sub ? k + "/" + sub : k] = JSON.parse(JSON.stringify(v));
        }
      }
      return ret;
    }
  };
  if (typeof chart != 'undefined' && chart !== null) {
    (chart.utils || (chart.utils = {})).config = config;
  }
  function import$(obj, src){
    var own = {}.hasOwnProperty;
    for (var key in src) if (own.call(src, key)) obj[key] = src[key];
    return obj;
  }
}).call(this);
(function(){
  var main;
  main = {
    number: function(opt){
      var data, len;
      opt == null && (opt = {});
      data = opt.data.filter(function(it){
        return !(!it || (it + "").trim() === '');
      });
      len = data.filter(function(it){
        return !isNaN(parseFloat(it));
      }).length;
      return len / data.length;
    },
    serial: function(opt){
      var data, hash, i$, to$, i, delta, k;
      opt == null && (opt = {});
      data = [].concat(opt.data);
      data.sort(function(a, b){
        return b - a;
      });
      hash = {};
      for (i$ = 1, to$ = data.length; i$ < to$; ++i$) {
        i = i$;
        if (isNaN(data[i]) || isNaN(data[i - 1])) {
          hash[data[i] > data[i - 1]
            ? data[i] + ":" + data[i - 1]
            : data[i - 1] + ":" + data[i]] = true;
        } else {
          delta = data[i] - data[i - 1];
        }
        hash[delta] = true;
      }
      return 1 / ((function(){
        var results$ = [];
        for (k in hash) {
          results$.push(k);
        }
        return results$;
      }()).filter(function(it){
        return it !== '0';
      }).length || 2);
    },
    text: function(opt){
      opt == null && (opt = {});
      return 1 - this.number(opt);
    },
    category: function(opt){
      var len, maxlen, ret, ref$, ref1$, ref2$;
      opt == null && (opt = {});
      len = Array.from(new Set(opt.data)).length;
      maxlen = opt.data.length;
      ret = (ref$ = (ref1$ = 1 - ((ref2$ = len - 2) > 0 ? ref2$ : 0) / maxlen - 1 / maxlen) > 0 ? ref1$ : 0) < 1 ? ref$ : 1;
      if (this.number(opt)) {
        ret = ret * 0.9;
      }
      return ret;
    },
    parse: function(data){
      var head, body;
      if (Array.isArray(data)) {
        head = data.slice(0, 1)[0];
        body = data.slice(1);
        body = body.map(function(d, i){
          var ret;
          ret = {};
          head.map(function(h, j){
            return ret[h] = d[j];
          });
          return ret;
        });
        return {
          head: head,
          body: body
        };
      }
      return data;
    },
    autotype: function(data){
      var head, res$, k, type, i$, len$, key, d, ret, list;
      data == null && (data = []);
      res$ = [];
      for (k in data[0] || {}) {
        res$.push(k);
      }
      head = res$;
      type = [];
      for (i$ = 0, len$ = head.length; i$ < len$; ++i$) {
        key = head[i$];
        d = data.map(fn$);
        ret = {
          key: key,
          types: {
            R: main.number({
              data: d
            }),
            O: main.serial({
              data: d
            }),
            N: main.text({
              data: d
            }),
            C: main.category({
              data: d
            })
          }
        };
        list = ['R', 'O', 'N', 'C'].map(fn1$);
        list.sort(fn2$);
        ret.type = list[0][0];
        type.push(ret);
      }
      return type;
      function fn$(it){
        return it[key];
      }
      function fn1$(it){
        return [it, ret.types[it]];
      }
      function fn2$(a, b){
        return b[1] - a[1];
      }
    },
    autobind: function(data, dimension){
      var datatypes, dims, k, v, i$, len$, dim, ts, j$, to$, i, t, k$, to1$, dt, ret;
      data == null && (data = []);
      dimension == null && (dimension = {});
      datatypes = this.autotype(data);
      dims = (function(){
        var ref$, results$ = [];
        for (k in ref$ = dimension) {
          v = ref$[k];
          results$.push({
            k: k,
            v: v
          });
        }
        return results$;
      }()).filter(function(it){
        return !it.v.passive;
      });
      dims.sort(function(a, b){
        var ret, ref$, ma, mb;
        ret = (a.v.priority || 100) - (b.v.priority || 100);
        if (ret !== 0) {
          return ret;
        }
        ref$ = [a.v.type || 'R', b.v.type || 'R'].map(function(t){
          return Math.min.apply(Math, (function(){
            var i$, to$, results$ = [];
            for (i$ = 0, to$ = t.length; i$ < to$; ++i$) {
              results$.push(i$);
            }
            return results$;
          }()).map(function(i){
            return "CONR".indexOf(t[i]);
          }));
        }), ma = ref$[0], mb = ref$[1];
        return ma - mb;
      });
      for (i$ = 0, len$ = dims.length; i$ < len$; ++i$) {
        dim = dims[i$];
        dim.bind = null;
        ts = dim.v.type || 'RNOC';
        for (j$ = 0, to$ = ts.length; j$ < to$; ++j$) {
          i = j$;
          t = ts[i];
          datatypes.sort(fn$);
          for (k$ = 0, to1$ = datatypes.length; k$ < to1$; ++k$) {
            i = k$;
            dt = datatypes[i];
            if (dt.types[t] < 0.5 || dt.used || (t === 'C' && dt.types.R > 0.5)) {
              continue;
            }
            dim.bind = dim.v.multiple ? [dt] : dt;
            dt.used = true;
            break;
          }
        }
      }
      for (i$ = 0, len$ = dims.length; i$ < len$; ++i$) {
        dim = dims[i$];
        if (!dim.v.multiple) {
          continue;
        }
        ts = dim.v.type || 'RNOC';
        for (j$ = 0, to$ = ts.length; j$ < to$; ++j$) {
          i = j$;
          t = ts[i];
          datatypes.sort(fn1$);
          for (k$ = 0, to1$ = datatypes.length; k$ < to1$; ++k$) {
            i = k$;
            dt = datatypes[i];
            if (dt.types[t] < 0.5 || dt.used || (t === 'C' && dt.types.R > 0.5)) {
              continue;
            }
            dim.bind.push(dt);
            dt.used = true;
          }
        }
      }
      ret = {};
      for (i$ = 0, len$ = dims.length; i$ < len$; ++i$) {
        dim = dims[i$];
        if (dim.bind) {
          ret[dim.k] = dim.bind;
          (Array.isArray(dim.bind)
            ? dim.bind
            : [dim.bind]).map(fn2$);
        }
      }
      return ret;
      function fn$(a, b){
        var ret;
        ret = (b.types[t] || 0) - (a.types[t] || 0);
        if (b.types[t] === a.types[t] && t === 'R') {
          return (a.types.O || 0) - (b.types.O || 0);
        }
        return ret;
      }
      function fn1$(a, b){
        var ret;
        ret = (b[t] || 0) - (a[t] || 0);
        if (b[t] === a[t] && t === 'R') {
          return (a.O || 0) - (b.O || 0);
        }
        return ret;
      }
      function fn2$(it){
        var ref$;
        return ref$ = it.used, delete it.used, ref$;
      }
    }
  };
  if (typeof chart != 'undefined' && chart !== null) {
    (chart.utils || (chart.utils = {})).data = main;
  }
}).call(this);
(function(){
  var labels;
  labels = {};
  labels.place = function(items, opt){
    var gap, top, bottom, heightOf, order, blocks, i$, len$, i, b, a, pos, pushDown, last, hi, ret;
    items == null && (items = []);
    opt == null && (opt = {});
    if (!items.length) {
      return [];
    }
    gap = opt.gap || 0;
    top = opt.top != null ? opt.top : 0;
    bottom = opt.bottom != null ? opt.bottom : Infinity;
    heightOf = function(d){
      return (d || {}).height || 0;
    };
    order = items.map(function(d, i){
      return i;
    });
    order.sort(function(a, b){
      return items[a].y - items[b].y || a - b;
    });
    blocks = [];
    for (i$ = 0, len$ = order.length; i$ < len$; ++i$) {
      i = order[i$];
      blocks.push({
        list: [i],
        h: heightOf(items[i]),
        sum: items[i].y,
        n: 1
      });
      while (blocks.length > 1) {
        b = blocks[blocks.length - 1];
        a = blocks[blocks.length - 2];
        if (a.sum / a.n + a.h + gap <= b.sum / b.n) {
          break;
        }
        a.sum += b.sum - b.n * (a.h + gap);
        a.n += b.n;
        a.h += gap + b.h;
        a.list = a.list.concat(b.list);
        blocks.pop();
      }
    }
    pos = blocks.map(function(b){
      return b.sum / b.n;
    });
    pushDown = function(){
      var i$, to$, i, lo, results$ = [];
      for (i$ = 1, to$ = blocks.length; i$ < to$; ++i$) {
        i = i$;
        lo = pos[i - 1] + blocks[i - 1].h + gap;
        if (pos[i] < lo) {
          results$.push(pos[i] = lo);
        }
      }
      return results$;
    };
    pushDown();
    if (bottom < Infinity) {
      last = blocks.length - 1;
      if (pos[last] + blocks[last].h > bottom) {
        pos[last] = bottom - blocks[last].h;
      }
      for (i$ = blocks.length - 2; i$ >= 0; --i$) {
        i = i$;
        hi = pos[i + 1] - blocks[i].h - gap;
        if (pos[i] > hi) {
          pos[i] = hi;
        }
      }
    }
    if (pos[0] < top) {
      pos[0] = top;
    }
    pushDown();
    ret = [];
    blocks.map(function(b, bi){
      var y;
      y = pos[bi];
      return b.list.map(function(i){
        ret[i] = {
          y: y,
          moved: Math.abs(y - items[i].y) > 0.5
        };
        return y += heightOf(items[i]) + gap;
      });
    });
    return ret;
  };
  if (typeof chart != 'undefined' && chart !== null) {
    (chart.utils || (chart.utils = {})).labels = labels;
  }
}).call(this);
(function(){
  var svgns, legend;
  svgns = "http://www.w3.org/2000/svg";
  legend = function(opt){
    var x$, nodeLayout, nodeRender, gl, gs, gt, add, lng, ref$, res, this$ = this;
    opt == null && (opt = {});
    this._data = opt.data || [];
    this.name = opt.name || 'legend';
    this.cfg = opt.cfg || {};
    this.root = typeof opt.root === 'string'
      ? document.querySelector(opt.root)
      : opt.root;
    this.dir = opt.direction || 'vertical';
    this.evtHandler = {};
    this._picked = Object.fromEntries(this._data.map(function(it){
      return [it.key, true];
    }));
    this.layout = opt.layout || new layout({
      root: this.root
    });
    x$ = this.layout;
    x$.on('update', function(){
      return this$.update();
    });
    x$.on('render', function(){
      return this$.render();
    });
    this.id = Math.random().toString(36).substring(2);
    this._anchor = null;
    this._pos = {};
    nodeLayout = this.layout.getNode(this.name);
    nodeRender = this.layout.getGroup(this.name);
    if (!nodeLayout.querySelector('[ld-each=legend]')) {
      nodeLayout.innerHTML = "<div class=\"pdlg " + this.dir + "\">\n  <div ld-each=\"legend\">\n    <div class=\"pdl-cell\" ld=\"shape\" data-only></div>\n    <div class=\"pdl-cell\" ld=\"text\" data-only></div>\n  </div>\n</div>";
    }
    if (!nodeRender.querySelector('[ld-each=legend]')) {
      gl = document.createElementNS(svgns, "g");
      gs = document.createElementNS(svgns, "g");
      gt = document.createElementNS(svgns, "g");
      gl.classList.add('pdlg-g');
      gl.setAttribute('ld-each', 'legend');
      gs.setAttribute('ld', 'shape');
      gt.setAttribute('ld', 'text');
      gl.appendChild(gs);
      gl.appendChild(gt);
      nodeRender.appendChild(gl);
    }
    this._i18n = opt.i18n || ((typeof block != 'undefined' && block !== null) && block.i18n && block.i18n.module ? block.i18n.module : null);
    this._t = opt.t || null;
    if (this._i18n) {
      if (add = this._i18n.addResourceBundle) {
        for (lng in ref$ = legend.i18n) {
          res = ref$[lng];
          try {
            add.call(this._i18n, lng, legend.i18nNs, res, true, false);
          } catch (e$) {}
        }
      }
      if (this._i18n.on) {
        this._i18n.on('languageChanged', this._lngHandler = function(){
          return this$._relocalize();
        });
      }
    }
    this._func = [
      {
        key: "all",
        type: "func",
        text: this._text('all')
      }, {
        key: "none",
        type: "func",
        text: this._text('none')
      }
    ];
    this.view = {
      layout: new ldview({
        root: this.layout.getNode(this.name),
        initRender: false,
        handler: {
          legend: {
            list: function(){
              var ret, opt, dir;
              ret = this$._data.map(function(it){
                return it;
              });
              opt = this$.cfg.sort || {};
              if (opt.mode !== 'none') {
                dir = opt.direction === 'desc'
                  ? 1
                  : -1;
                ret.sort(function(a, b){
                  return opt.mode === 'value'
                    ? dir * (b.value - a.value)
                    : dir * (a.text < b.text
                      ? 1
                      : a.text > b.text ? -1 : 0);
                });
              }
              return ret.concat(this$._actions()
                ? this$._func
                : []);
            },
            key: function(it){
              return it.key;
            },
            view: {
              handler: {
                shape: function(arg$){
                  var node, ctx;
                  node = arg$.node, ctx = arg$.ctx;
                  return node.setAttribute('data-name', this$._name(ctx, "shape"));
                },
                text: function(arg$){
                  var node, ctx;
                  node = arg$.node, ctx = arg$.ctx;
                  node.setAttribute('data-name', this$._name(ctx, "text"));
                  return node.innerText = ctx.text;
                }
              }
            }
          }
        }
      }),
      render: new ldview({
        root: this.layout.getGroup(this.name),
        initRender: false,
        handler: {
          legend: {
            list: function(){
              return this$._data.concat(this$._actions()
                ? this$._func
                : []);
            },
            key: function(it){
              return it.key;
            },
            view: {
              action: {
                click: {
                  "@": function(arg$){
                    var node, ctx, k;
                    node = arg$.node, ctx = arg$.ctx;
                    if (!this$.cfg.selectable) {
                      return;
                    }
                    if (ctx.type === 'func') {
                      for (k in this$._picked) {
                        this$._picked[k] = ctx.key === 'all' ? true : false;
                      }
                    } else {
                      this$._picked[ctx.key] = !this$._picked[ctx.key];
                    }
                    this$.view.render.render('legend');
                    return this$.fire('select', this$._picked);
                  }
                }
              },
              handler: {
                "@": function(arg$){
                  var node, ctx, p;
                  node = arg$.node, ctx = arg$.ctx;
                  node.style.opacity = !this$.cfg.selectable || ctx.type === 'func' || this$._picked[ctx.key] ? 1 : 0.3;
                  if (!this$._direct()) {
                    return node.removeAttribute('transform');
                  }
                  p = this$._pos[ctx.key];
                  if (!p) {
                    return node.removeAttribute('transform');
                  }
                  return node.setAttribute('transform', "translate(0," + p.dy + ")");
                },
                "shape": function(arg$){
                  var node, ctx, n, box, rbox;
                  node = arg$.node, ctx = arg$.ctx;
                  if (ctx.type === 'func') {
                    node.style.display = 'none';
                    return;
                  }
                  if (!node.querySelector('circle')) {
                    node.appendChild(document.createElementNS(svgns, 'circle'));
                  }
                  n = node.querySelector('circle');
                  box = this$.layout.getBox(this$._name(ctx, 'shape'));
                  rbox = this$.layout.getBox(this$.name);
                  n.setAttribute('cx', ".5em");
                  n.setAttribute('cy', ".5em");
                  n.setAttribute('r', ".5em");
                  n.setAttribute('transform', "translate(" + (box.x - rbox.x) + ", " + (box.y - rbox.y) + ")");
                  if (typeof opt.shape === 'function') {
                    return opt.shape.call(n, ctx);
                  }
                },
                "text": function(arg$){
                  var node, ctx, n, nbox, rbox, ret;
                  node = arg$.node, ctx = arg$.ctx;
                  n = this$.layout.getNode(this$._name(ctx, 'text'));
                  nbox = this$.layout.getBox(this$._name(ctx, 'text'));
                  rbox = this$.layout.getBox(this$.name);
                  node.setAttribute('transform', "translate(" + (nbox.x - rbox.x) + ", " + (nbox.y - rbox.y) + ")");
                  node.textContent = "";
                  ret = wrapSvgText({
                    node: n,
                    useRange: true
                  });
                  return node.appendChild(ret);
                }
              }
            }
          }
        }
      })
    };
    this.update();
    return this;
  };
  legend.i18nNs = "@plotdb/chart.legend";
  legend.i18n = {
    en: {
      all: "Select All",
      none: "Select None"
    },
    "zh-TW": {
      all: "全選",
      none: "全不選"
    },
    "zh-CN": {
      all: "全选",
      none: "全不选"
    },
    ja: {
      all: "すべて選択",
      none: "すべて解除"
    }
  };
  legend.prototype = import$(Object.create(Object.prototype), {
    _text: function(key){
      var r, k, lng, res;
      if (this._t && (r = this._t("legend." + key)) && r !== "legend." + key) {
        return r;
      }
      k = legend.i18nNs + ":" + key;
      if (this._i18n && this._i18n.t && (r = this._i18n.t(k)) && r !== k && r !== key) {
        return r;
      }
      lng = this._i18n ? this._i18n.language || this._i18n.lng : null;
      lng = lng || (typeof document != 'undefined' && document !== null ? document.documentElement.lang : '') || 'en';
      res = legend.i18n[lng] || legend.i18n[lng.split('-')[0]] || (/^zh/i.exec(lng) ? legend.i18n[/cn|hans|sg/i.exec(lng) ? 'zh-CN' : 'zh-TW'] : void 8) || legend.i18n.en;
      return res[key];
    },
    _relocalize: function(){
      var this$ = this;
      this._func.map(function(f){
        return f.text = this$._text(f.key);
      });
      if (!this._actions()) {
        return;
      }
      this.view.layout.render('legend');
      this.layout.update(false);
      return this.view.render.render();
    },
    destroy: function(){
      if (this._i18n && this._lngHandler && this._i18n.off) {
        this._i18n.off('languageChanged', this._lngHandler);
      }
      return this._lngHandler = null;
    },
    _actions: function(){
      return !!(this.cfg.selectable && (this.cfg.actions != null ? this.cfg.actions : true) && !this._direct());
    },
    _direct: function(){
      return this.cfg.mode === 'direct' && !!this._anchor && this.dir === 'vertical';
    },
    anchor: function(fn){
      if (!arguments.length) {
        return this._anchor;
      }
      this._anchor = fn;
      return this;
    },
    _solve: function(){
      var rbox, items, valid, got, this$ = this;
      this._pos = {};
      if (!this._direct()) {
        return;
      }
      rbox = this.layout.getBox(this.name);
      items = [];
      this._data.map(function(d){
        var nbox, y, e;
        nbox = this$.layout.getBox(this$._name(d, 'text'));
        y = (function(){
          try {
            return this._anchor(d);
          } catch (e$) {
            e = e$;
            return null;
          }
        }.call(this$));
        return items.push({
          d: d,
          nbox: nbox,
          y: y
        });
      });
      valid = items.filter(function(o){
        return o.y != null && !isNaN(o.y);
      });
      if (!valid.length) {
        return;
      }
      got = chart.utils.labels.place(valid.map(function(o){
        return {
          y: o.y - o.nbox.height / 2,
          height: o.nbox.height
        };
      }), {
        top: 0,
        bottom: rbox.height,
        gap: 2
      });
      return valid.map(function(o, i){
        var base;
        base = o.nbox.y - rbox.y;
        return this$._pos[o.d.key] = {
          dy: got[i].y - base,
          y: got[i].y,
          h: o.nbox.height,
          moved: got[i].moved,
          anchor: o.y
        };
      });
    },
    _leads: function(){
      var g, k, ref$, p, d, n, ref1$, y0, y1, x1, results$ = [];
      g = this.layout.getGroup(this.name);
      if (!this._lead) {
        this._lead = document.createElementNS(svgns, 'g');
        this._lead.setAttribute('data-type', 'leader');
        this._lead.style.pointerEvents = 'none';
      }
      if (!this._direct()) {
        if (this._lead.parentNode) {
          this._lead.parentNode.removeChild(this._lead);
        }
        return;
      }
      g.insertBefore(this._lead, g.firstChild);
      this._lead.textContent = '';
      for (k in ref$ = this._pos) {
        p = ref$[k];
        if (!p.moved) {
          continue;
        }
        d = this._data.filter(fn$)[0];
        if (!d) {
          continue;
        }
        n = document.createElementNS(svgns, 'path');
        ref1$ = [p.anchor, p.y + p.h / 2], y0 = ref1$[0], y1 = ref1$[1];
        x1 = this._shapeX();
        n.setAttribute('d', "M0 " + y0 + " L" + x1 / 2 + " " + y0 + " L" + x1 / 2 + " " + y1 + " L" + x1 + " " + y1);
        n.setAttribute('fill', 'none');
        n.setAttribute('stroke', 'currentColor');
        n.setAttribute('stroke-width', 1);
        n.setAttribute('opacity', this._picked[k] ? 0.35 : 0.12);
        results$.push(this._lead.appendChild(n));
      }
      return results$;
      function fn$(it){
        return it.key === k;
      }
    },
    _shapeX: function(){
      var d, rbox;
      d = this._data[0];
      if (!d) {
        return 0;
      }
      rbox = this.layout.getBox(this.name);
      return this.layout.getBox(this._name(d, 'shape')).x - rbox.x;
    },
    _name: function(ctx, type){
      type == null && (type = "s");
      return "pdlg-" + type + "-" + this.id + "-" + (ctx.type || '') + "-" + ctx.key;
    },
    enabled: function(){
      return this._data && this._data.length && (!(this.cfg.enabled != null) || this.cfg.enabled);
    },
    update: function(){
      var val, ref$, node;
      val = this.enabled() ? '' : '0px';
      ref$ = this.layout.getNode(this.name).style;
      ref$.width = val;
      ref$.height = val;
      ref$.padding = val;
      ref$.margin = val;
      node = this.layout.getNode(this.name).querySelector('.pdlg');
      if (node) {
        if (this.dir === 'vertical') {
          node.style.height = 'fit-content';
          node.style.height = getComputedStyle(node.parentNode).height;
        } else {
          node.style.height = '';
        }
      }
      return this.view.layout.render();
    },
    render: function(){
      var enabled, g;
      enabled = this.enabled();
      g = this.layout.getGroup(this.name);
      g.style.display = enabled ? '' : 'none';
      if (!enabled) {
        return;
      }
      this._solve();
      this.view.render.render();
      return this._leads();
    },
    config: function(cfg){
      var node, this$ = this;
      if (!(cfg != null)) {
        return this.cfg;
      }
      if (this.cfg.selectable !== cfg.selectable) {
        this._picked = null;
        this._updatePicked();
      }
      this.cfg = cfg;
      this.dir = this.cfg.position === 'bottom' ? 'horizontal' : 'vertical';
      node = this.layout.getNode(this.name).querySelector('.pdlg');
      return ['horizontal', 'vertical'].map(function(it){
        return node.classList.toggle(it, this$.dir === it);
      });
    },
    _updatePicked: function(){
      var this$ = this;
      if (!(this._picked != null)) {
        this._picked = Object.fromEntries(this._data.map(function(d){
          return [d.key, true];
        }));
      }
      return this._data.map(function(d){
        if (!(this$._picked[d.key] != null)) {
          return this$._picked[d.key] = true;
        }
      });
    },
    data: function(data){
      var hash;
      if (!arguments.length) {
        return this._data;
      }
      hash = {};
      data.map(function(d, i){
        return hash[d.key] = i;
      });
      this._data = data.filter(function(d, i){
        return hash[d.key] === i;
      });
      this._range = this._data.filter(function(it){
        return it.ext;
      });
      this._updatePicked();
      this.update();
      this.layout.update(false);
      return this.view.render.render();
    },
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
    isSelected: function(key){
      var this$ = this;
      if (!(this._range && this._range.length)) {
        return !!this._picked[key];
      }
      return !!this._range.filter(function(it){
        return key >= it.ext[0] && key < it.ext[1] && this$._picked[it.key];
      }).length;
    },
    mode: function(){
      if (((this.cfg.subset || {}).mode || 'shrink') === 'shrink') {
        return 'shrink';
      } else {
        return 'dim';
      }
    },
    opacity: function(){
      var ref$;
      return (ref$ = (this.cfg.subset || {}).opacity) != null ? ref$ : 0.2;
    },
    isVisible: function(key){
      return this.mode() !== 'shrink' || this.isSelected(key);
    },
    select: function(keys){
      var hash;
      if (!(keys != null)) {
        this._picked = Object.fromEntries(this._data.map(function(d){
          return [d.key, true];
        }));
      } else {
        hash = Object.fromEntries(keys.map(function(it){
          return [it, true];
        }));
        this._picked = Object.fromEntries(this._data.map(function(d){
          return [d.key, !!hash[d.key]];
        }));
      }
      this.view.render.render('legend');
      return this;
    },
    selected: function(){
      var ks, this$ = this;
      ks = this._data.filter(function(d){
        return !!this$._picked[d.key];
      }).map(function(d){
        return d.key;
      });
      if (ks.length === this._data.length) {
        return null;
      } else {
        return ks;
      }
    }
  });
  if (typeof chart != 'undefined' && chart !== null) {
    (chart.utils || (chart.utils = {})).legend = legend;
  }
  function import$(obj, src){
    var own = {}.hasOwnProperty;
    for (var key in src) if (own.call(src, key)) obj[key] = src[key];
    return obj;
  }
}).call(this);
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
(function(){
  var tip, ref$;
  tip = function(opt){
    var ref$, this$ = this;
    opt == null && (opt = {});
    this.root = typeof opt.root === 'string'
      ? document.querySelector(opt.root)
      : opt.root;
    this.tip = typeof opt.node === 'string'
      ? this.root.querySelector(opt.node)
      : opt.node;
    this.margin = opt.margin != null ? opt.margin : 10;
    this.type = opt.type === 'over' ? 'over' : 'move';
    this.accessor = opt.accessor;
    this.range = opt.range;
    this.zmgr = opt.zmgr;
    this._z = 0;
    this.enabled = true;
    if (!this.tip) {
      this.tip = document.createElement('div');
      this.tip.innerHTML = "<div ld=\"group\" style=\"font-size:.75em\"></div>\n<div ld=\"name\" style=\"font-size:.85em\"></div>\n<div ld=\"value\" style=\"font-weight:bold;font-size:1.1em;line-height:1.2em\"></div>\n<div ld=\"value-alt\" style=\"font-size:0.9em;line-height:1em\"></div>";
      this.root.appendChild(this.tip);
      ref$ = this.tip.style;
      ref$.padding = '.4em .5em';
      ref$.background = '#13171a';
      ref$.color = '#fff';
      ref$.borderRadius = '3px';
      ref$.boxShadow = '0 2px 4px rgba(0,0,0,.3)';
      ref$.lineHeight = '1.2em';
      ref$.fontSize = '.9em';
      ref$.maxWidth = "10em";
      ref$.wordBreak = "break-all";
    }
    ref$ = this.tip.style;
    ref$.position = 'absolute';
    ref$.zIndex = 1;
    ref$.top = 0;
    ref$.left = 0;
    ref$.pointerEvents = 'none';
    ref$.userSelect = 'none';
    ref$.opacity = 0;
    ref$.transition = 'opacity .15s ease-in-out' + (this.type === 'over' ? ', transform .15s ease-in-out' : '');
    this.view = new ldview({
      root: this.tip,
      text: opt.view || {
        group: function(arg$){
          var ctx;
          ctx = arg$.ctx;
          if (ctx) {
            return ctx.group;
          } else {
            return '';
          }
        },
        name: function(arg$){
          var ctx;
          ctx = arg$.ctx;
          if (ctx) {
            return ctx.name;
          } else {
            return '';
          }
        },
        value: function(arg$){
          var ctx;
          ctx = arg$.ctx;
          if (ctx) {
            return ctx.value;
          } else {
            return '';
          }
        },
        "value-alt": function(arg$){
          var ctx;
          ctx = arg$.ctx;
          if (ctx) {
            return ctx.valueAlt;
          } else {
            return '';
          }
        }
      }
    });
    this.hide = debounce(3000, function(){
      this.tip.style.opacity = 0;
      if (this.zmgr) {
        return this.zmgr.remove(this._z);
      }
    });
    this._evthdr = {};
    if (this.accessor) {
      this.root.addEventListener(this.type === 'over' ? 'mouseover' : 'mousemove', this._evthdr.over = function(e){
        var data;
        if (!(e.target && (data = this$.accessor({
          evt: e
        })))) {
          return;
        }
        return this$.render({
          data: data,
          node: e.target,
          evt: e
        });
      });
      this.root.addEventListener('mouseout', this._evthdr.out = function(){
        return this$.hide().now();
      });
    }
    return this;
  };
  tip.prototype = (ref$ = Object.create(Object.prototype), ref$.destroy = function(){
    if (this._evthdr.over) {
      this.root.removeEventListener(this.type === 'over' ? 'mouseover' : 'mousemove', this._evthdr.over);
    }
    if (this._evthdr.out) {
      return this.root.removeEventListener('mouseout', this._evthdr.out);
    }
  }, ref$.toggle = function(it){
    return !(it != null)
      ? this.enabled
      : this.enabled = it;
  }, ref$.render = function(opt){
    var rbox, nbox, ret, tbox, ref$, mx, my, m, nx, ny, tx, ty, rangeBox, ref1$, ref2$;
    opt == null && (opt = {});
    if (!this.enabled) {
      return;
    }
    this.view.ctx(opt.data);
    this.view.render();
    rbox = this.root.getBoundingClientRect();
    nbox = opt.node != null
      ? (ret = opt.node.getBoundingClientRect(), ret.x = ret.x - rbox.x, ret.y = ret.y - rbox.y, ret)
      : opt.box != null
        ? opt.box
        : {
          x: opt.x,
          y: opt.y,
          width: opt.width,
          height: opt.height
        };
    tbox = this.tip.getBoundingClientRect();
    ref$ = [opt.evt.clientX - rbox.x, opt.evt.clientY - rbox.y], mx = ref$[0], my = ref$[1];
    m = this.margin;
    ref$ = [nbox.x + (nbox.width != null ? nbox.width / 2 : 0), nbox.y + (nbox.height != null ? nbox.height / 2 : 0)], nx = ref$[0], ny = ref$[1];
    ref$ = [mx - tbox.width / 2, my - tbox.height / 2], tx = ref$[0], ty = ref$[1];
    ref$ = [
      tx + (nx < mx
        ? 1
        : -1) * (m + tbox.width / 2), ty + (ny < my
        ? 1
        : -1) * (m + tbox.height / 2)
    ], tx = ref$[0], ty = ref$[1];
    rangeBox = this.range ? rangeBox = this.range() : rbox;
    ref$ = [((ref$ = (tx > (ref2$ = rangeBox.x - rbox.x) ? tx : ref2$) + tbox.width) < (ref1$ = rangeBox.width + rangeBox.x - rbox.x) ? ref$ : ref1$) - tbox.width, ((ref$ = (ty > (ref2$ = rangeBox.y - rbox.y) ? ty : ref2$) + tbox.height) < (ref1$ = rangeBox.height + rangeBox.y - rbox.y) ? ref$ : ref1$) - tbox.height], tx = ref$[0], ty = ref$[1];
    ref$ = this.tip.style;
    ref$.transform = "translate(" + tx + "px," + ty + "px)";
    ref$.opacity = 1;
    ref$.zIndex = this._z = !this.zmgr
      ? 10
      : this.zmgr.add(10);
    return this.hide();
  }, ref$);
  if (typeof chart != 'undefined' && chart !== null) {
    (chart.utils || (chart.utils = {})).tip = tip;
  }
}).call(this);
(function(){
  var eps, clean, isInt, niceStep, autoWidth, rawIndex, bin;
  eps = 1e-9;
  clean = function(v){
    return +(+v).toPrecision(12);
  };
  isInt = function(v){
    return Math.abs(v - Math.round(v)) < eps;
  };
  niceStep = function(span, count){
    var raw, p, e, m;
    raw = span / (count > 1 ? count : 1);
    if (!(raw > 0)) {
      return 1;
    }
    p = Math.pow(10, Math.floor(Math.log10(raw)));
    e = raw / p;
    m = e >= Math.sqrt(50)
      ? 10
      : e >= Math.sqrt(10)
        ? 5
        : e >= Math.sqrt(2) ? 2 : 1;
    return clean(m * p);
  };
  autoWidth = function(vs, lo, hi, opt){
    var count, ref$, span, w;
    count = opt.count > 0
      ? opt.count
      : Math.ceil(Math.log2((ref$ = vs.length) > 1 ? ref$ : 1)) + 1;
    if (hi === lo && isInt(lo)) {
      return 1;
    }
    span = hi > lo
      ? hi - lo
      : Math.abs(lo) || 1;
    w = niceStep(span, count);
    if (vs.every(isInt) && w < 1) {
      w = 1;
    }
    return w;
  };
  rawIndex = function(v, info){
    var k;
    k = (v - info.start) / info.width;
    if (Math.abs(k - Math.round(k)) < eps) {
      k = Math.round(k);
    }
    if (info.closed === 'right') {
      return Math.ceil(k) - 1;
    } else {
      return Math.floor(k);
    }
  };
  bin = {
    edges: function(values, opt){
      var vs, closed, anchor, max, ref$, lo, hi, width, discrete, info, k, last, res$, i$, to$, i;
      values == null && (values = []);
      opt == null && (opt = {});
      vs = values.filter(function(it){
        return typeof it === 'number' && isFinite(it);
      });
      closed = opt.closed === 'right' ? 'right' : 'left';
      anchor = isFinite(+opt.anchor) ? +opt.anchor : 0;
      max = opt.max || 500;
      if (!vs.length) {
        return {
          start: anchor,
          width: +opt.width || 1,
          anchor: anchor,
          closed: closed,
          discrete: false,
          n: 0,
          edges: []
        };
      }
      ref$ = [Math.min.apply(Math, vs), Math.max.apply(Math, vs)], lo = ref$[0], hi = ref$[1];
      width = +opt.width > 0
        ? +opt.width
        : autoWidth(vs, lo, hi, opt);
      if ((hi - lo) / width > max) {
        width = autoWidth(vs, lo, hi, {
          count: opt.count
        });
      }
      discrete = isInt(width) && isInt(anchor) && vs.every(isInt);
      info = {
        width: width,
        anchor: anchor,
        closed: closed,
        discrete: discrete
      };
      k = (lo - anchor) / width;
      if (Math.abs(k - Math.round(k)) < eps) {
        k = Math.round(k);
      }
      info.start = clean(anchor + width * (closed === 'left'
        ? Math.floor(k)
        : !discrete && isInt(k)
          ? k
          : Math.ceil(k) - 1));
      last = rawIndex(hi, info);
      if (!discrete && closed === 'left' && last > 0 && isInt((hi - info.start) / width)) {
        last = last - 1;
      }
      info.n = (ref$ = last + 1) > 1 ? ref$ : 1;
      res$ = [];
      for (i$ = 0, to$ = info.n; i$ <= to$; ++i$) {
        i = i$;
        res$.push(clean(info.start + width * i));
      }
      info.edges = res$;
      return info;
    },
    index: function(v, info){
      var i;
      if (!(typeof v === 'number' && isFinite(v)) || !info.n) {
        return -1;
      }
      i = rawIndex(v, info);
      if (!info.discrete) {
        if (i === info.n && info.closed === 'left' && Math.abs(v - info.edges[info.n]) < eps * info.width) {
          i = info.n - 1;
        }
        if (i === -1 && info.closed === 'right' && Math.abs(v - info.edges[0]) < eps * info.width) {
          i = 0;
        }
      }
      if (i < 0 || i >= info.n) {
        return -1;
      } else {
        return i;
      }
    },
    range: function(i, info){
      var ref$, a, b;
      ref$ = [info.edges[i], info.edges[i + 1]], a = ref$[0], b = ref$[1];
      if (!info.discrete) {
        return [a, b];
      }
      if (info.closed === 'right') {
        return [clean(a + 1), b];
      } else {
        return [a, clean(b - 1)];
      }
    },
    label: function(i, info, opt){
      var f, ref$, ref1$, a, b;
      opt == null && (opt = {});
      f = opt.format && ((typeof chart != 'undefined' && chart !== null) && ((ref$ = chart.utils) != null && ref$.format))
        ? chart.utils.format.from(opt.format)
        : function(it){
          return clean(it) + "";
        };
      ref1$ = bin.range(i, info), a = ref1$[0], b = ref1$[1];
      switch (opt.label) {
      case 'start':
        return f(a);
      case 'center':
        return f(clean((info.edges[i] + info.edges[i + 1]) / 2));
      default:
        if (a === b) {
          return f(a);
        } else {
          return f(a) + "–" + f(b);
        }
      }
    },
    count: function(values, info, weights){
      var m, ref$, ret, res$, i$, to$, i, len$, j, v, j$, k, w;
      values == null && (values = []);
      m = weights ? (ref$ = (weights[0] || []).length) > 1 ? ref$ : 1 : 1;
      res$ = [];
      for (i$ = 0, to$ = info.n; i$ < to$; ++i$) {
        i = i$;
        res$.push(repeatArray$([0], m));
      }
      ret = res$;
      for (i$ = 0, len$ = values.length; i$ < len$; ++i$) {
        j = i$;
        v = values[i$];
        if ((i = bin.index(v, info)) < 0) {
          continue;
        }
        if (!weights) {
          ret[i][0] += 1;
          continue;
        }
        for (j$ = 0; j$ < m; ++j$) {
          k = j$;
          w = +(weights[j] || [])[k];
          if (isFinite(w)) {
            ret[i][k] += w;
          }
        }
      }
      return ret;
    },
    parse: function(opt){
      var ref$, kv, ks, kn, cfg, sb, vk, keep, res$, i$, len$, i, b, series, rows, all, info, vals, wts, counts, sub, shrink, labels, to$, data, d, ref1$, x0, x1;
      opt == null && (opt = {});
      ref$ = [opt.value || 'value', opt.size || 'size', opt.name || 'name'], kv = ref$[0], ks = ref$[1], kn = ref$[2];
      cfg = opt.config || (this.cfg || {}).bin || {};
      sb = this.binding[ks];
      sb = !sb
        ? []
        : Array.isArray(sb)
          ? sb
          : [sb];
      vk = (this.binding[kv] || {}).key;
      res$ = [];
      for (i$ = 0, len$ = sb.length; i$ < len$; ++i$) {
        i = i$;
        b = sb[i$];
        if (!(b && b.key === vk)) {
          res$.push(i);
        }
      }
      keep = res$;
      series = keep.length;
      rows = this._parseRows(this.raw || []);
      all = this._frames && ((typeof chart != 'undefined' && chart !== null) && ((ref$ = chart.scopes) != null && ref$.frame)) ? chart.scopes.frame.all.call(this) : rows;
      info = bin.edges(all.map(function(it){
        return it[kv];
      }), cfg);
      vals = function(rs){
        return rs.map(function(it){
          return it[kv];
        });
      };
      wts = function(rs){
        if (!series) {
          return null;
        } else {
          return rs.map(function(r){
            var s;
            s = [].concat(r[ks]);
            return keep.map(function(it){
              return s[it];
            });
          });
        }
      };
      counts = bin.count(vals(rows), info, wts(rows));
      sub = !this._subset
        ? null
        : bin.count(vals(this._parseRows(this._subset)), info, wts(this._parseRows(this._subset)));
      shrink = (((this.cfg || {}).common || {}).subset || {}).mode === 'shrink';
      res$ = [];
      for (i$ = 0, to$ = info.n; i$ < to$; ++i$) {
        i = i$;
        res$.push(bin.label(i, info, cfg));
      }
      labels = res$;
      if (new Set(labels).size !== labels.length) {
        res$ = [];
        for (i$ = 0, to$ = info.n; i$ < to$; ++i$) {
          i = i$;
          res$.push(bin.label(i, info, {
            label: cfg.label
          }));
        }
        labels = res$;
      }
      data = [];
      for (i$ = 0, to$ = info.n; i$ < to$; ++i$) {
        i = i$;
        if (cfg.empty === false && counts[i].every(fn$)) {
          continue;
        }
        d = {};
        d[kn] = labels[i];
        d[ks] = counts[i];
        ref1$ = [info.edges[i], info.edges[i + 1]], x0 = ref1$[0], x1 = ref1$[1];
        d.bin = {
          x0: x0,
          x1: x1,
          index: i
        };
        if (sub) {
          d.subset = {};
          d.subset[ks] = sub[i];
          if (shrink) {
            d[ks] = sub[i];
          }
        }
        d._idx = data.length;
        d._raw = (ref1$ = import$({}, d.bin), ref1$.count = counts[i], ref1$);
        data.push(d);
      }
      return {
        data: data,
        info: info,
        series: series || 1,
        keep: keep
      };
      function fn$(it){
        return !it;
      }
    },
    filter: function(a, b, info){
      var ref$, x0, x1, closed;
      ref$ = [info.edges[a], info.edges[b + 1]], x0 = ref$[0], x1 = ref$[1];
      closed = info.closed;
      if (!info.discrete) {
        if (closed === 'left' && b === info.n - 1) {
          closed = 'both';
        }
        if (closed === 'right' && a === 0) {
          closed = 'both';
        }
      }
      return {
        type: 'range',
        value: [x0, x1],
        closed: closed
      };
    },
    select: function(f, info){
      var ref$, lo, hi, idx, res$, i$, to$, i;
      if (!(f && f.type === 'range' && Array.isArray(f.value)) || !info.n) {
        return null;
      }
      ref$ = f.value, lo = ref$[0], hi = ref$[1];
      res$ = [];
      for (i$ = 0, to$ = info.n; i$ < to$; ++i$) {
        i = i$;
        if (info.edges[i + 1] > lo && info.edges[i] < hi) {
          res$.push(i);
        }
      }
      idx = res$;
      if (!idx.length) {
        return null;
      } else {
        return [idx[0], idx[idx.length - 1]];
      }
    }
  };
  if (typeof chart != 'undefined' && chart !== null) {
    (chart.utils || (chart.utils = {})).bin = bin;
  }
  function repeatArray$(arr, n){
    for (var r = []; n > 0; (n >>= 1) && (arr = arr.concat(arr)))
      if (n & 1) r.push.apply(r, arr);
    return r;
  }
  function import$(obj, src){
    var own = {}.hasOwnProperty;
    for (var key in src) if (own.call(src, key)) obj[key] = src[key];
    return obj;
  }
}).call(this);
chart.utils.debounce = debounce;
if (typeof window != 'undefined' && window !== null) { window.chart = chart; }
})();
