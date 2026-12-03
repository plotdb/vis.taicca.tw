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
