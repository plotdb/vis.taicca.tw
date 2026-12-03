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
