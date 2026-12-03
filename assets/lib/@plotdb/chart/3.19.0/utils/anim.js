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
