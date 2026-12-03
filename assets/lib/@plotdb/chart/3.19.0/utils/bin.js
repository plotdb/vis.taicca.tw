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
