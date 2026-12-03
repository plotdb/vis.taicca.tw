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
