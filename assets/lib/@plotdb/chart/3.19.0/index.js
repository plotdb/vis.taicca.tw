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
