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
