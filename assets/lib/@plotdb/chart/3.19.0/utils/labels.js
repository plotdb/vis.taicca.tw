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
