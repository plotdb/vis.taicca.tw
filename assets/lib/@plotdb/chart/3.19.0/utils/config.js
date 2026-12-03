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
