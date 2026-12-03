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
