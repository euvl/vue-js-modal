const p = (e, t, i) => i < e ? e : i > t ? t : i, N = (e, t) => e.type === "%" ? t / 100 * e.value : e.value, W = (e, t, i, n) => p(i, Math.max(i, Math.min(t, n)), e), tt = ({
  width: e,
  viewport: t,
  adaptive: i,
  minWidth: n,
  maxWidth: s
}) => {
  const o = N(e, t.width);
  return i ? W(o, t.width, n, s) : o;
}, et = ({
  height: e,
  renderedHeight: t,
  viewport: i,
  adaptive: n,
  minHeight: s,
  maxHeight: o
}) => {
  if (e.type === "auto")
    return t;
  const r = N(e, i.height);
  return n ? W(r, i.height, s, o) : r;
}, it = ({
  renderedHeight: e,
  viewport: t,
  adaptive: i,
  minHeight: n
}) => i && e >= t.height ? Math.max(n, t.height) + "px" : "auto", k = (e, t, i) => ({
  left: Math.max(e.width - t, 0),
  top: Math.max(e.height - i, 0)
}), nt = ({
  viewport: e,
  width: t,
  height: i,
  isAutoHeight: n,
  shift: s,
  pivot: o
}) => {
  const r = k(e, t, i), a = s.left + o.x * r.left, l = s.top + o.y * r.top;
  return {
    left: parseInt(p(0, r.left, a)),
    top: !i && n ? void 0 : parseInt(p(0, r.top, l))
  };
}, st = ({ viewport: e, width: t, height: i, shift: n, pivot: s }) => {
  const o = k(e, t, i), r = n.left + s.x * o.left, a = n.top + s.y * o.top;
  return {
    left: n.left - (r - p(0, o.left, r)),
    top: n.top - (a - p(0, o.top, a))
  };
}, c = {
  Top: "vue-modal-top",
  Bottom: "vue-modal-bottom",
  Left: "vue-modal-left",
  Right: "vue-modal-right",
  TopLeft: "vue-modal-topLeft",
  TopRight: "vue-modal-topRight",
  BottomLeft: "vue-modal-bottomLeft",
  BottomRight: "vue-modal-bottomRight"
}, B = [c.Right, c.TopRight, c.BottomRight], I = [c.Left, c.TopLeft, c.BottomLeft], F = [c.Bottom, c.BottomLeft, c.BottomRight], P = [c.Top, c.TopLeft, c.TopRight], X = (e) => Object.values(c).includes(e), ot = ({ handle: e, growth: t, shift: i }) => {
  if (!X(e))
    return console.error("Could not find resize direction"), i;
  let { left: n, top: s } = i;
  return B.includes(e) && (n += 0.5 * t.width), I.includes(e) && (n -= 0.5 * t.width), F.includes(e) && (s += 0.5 * t.height), P.includes(e) && (s -= 0.5 * t.height), { left: n, top: s };
}, rt = ({
  handle: e,
  pointer: t,
  previousPointer: i,
  element: n,
  viewport: s,
  min: o,
  max: r
}) => {
  if (t.x > s.width || t.x < 0 || t.y > s.height || t.y < 0) return null;
  let a = n.width, l = n.height;
  return B.includes(e) && (a = t.x - n.left), I.includes(e) && (a = n.width + (i.x - t.x)), F.includes(e) && (l = t.y - n.top), P.includes(e) && (l = n.height + (i.y - t.y)), X(e) || (console.error("Incorrrect/no resize direction."), a = t.x, l = t.y), {
    width: p(o.width, r.width, a),
    height: p(o.height, r.height, l)
  };
}, at = ["INPUT", "TEXTAREA", "SELECT"], lt = /* @__PURE__ */ ((e = 0) => () => (e++).toString())(), ht = () => {
  const e = document.createElement("div");
  return document.body.appendChild(e), e;
}, dt = () => {
  typeof document != "undefined" && document.activeElement && document.activeElement.tagName !== "BODY" && document.activeElement.blur && document.activeElement.blur();
}, j = () => {
  const { innerWidth: e } = window, { clientWidth: t } = document.documentElement;
  return e && t ? Math.min(e, t) : t || e;
}, ct = (e) => e.split(";").map((i) => i.trim()).filter(Boolean).reduce((i, n) => {
  const s = n.indexOf(":");
  if (s === -1)
    return i;
  const o = n.slice(0, s).trim(), r = n.slice(s + 1).trim();
  return {
    ...i,
    [o]: r
  };
}, {}), ut = (e) => e && at.indexOf(e.nodeName) !== -1, y = (e) => e.touches && e.touches.length > 0 ? e.touches[0] : e, x = "[-+]?[0-9]*\\.?[0-9]+", ft = [
  {
    name: "px",
    regexp: new RegExp(`^${x}px$`)
  },
  {
    name: "%",
    regexp: new RegExp(`^${x}%$`)
  },
  /**
   * Fallback option
   * If no suffix specified, assigning "px"
   */
  {
    name: "px",
    regexp: new RegExp(`^${x}$`)
  }
], mt = (e) => {
  if (e === "auto")
    return {
      type: e,
      value: 0
    };
  const t = ft.find((i) => i.regexp.test(e));
  return t ? {
    type: t.name,
    value: parseFloat(e)
  } : {
    type: "",
    value: e
  };
}, O = (e) => {
  switch (typeof e) {
    case "number":
      return { type: "px", value: e };
    case "string":
      return mt(e);
    default:
      return { type: "", value: e };
  }
}, $ = (e) => {
  if (typeof e == "string") {
    let t = O(e);
    return (t.type === "%" || t.type === "px") && t.value >= 0;
  }
  return e >= 0;
}, G = "vm--block-scroll", g = [], R = /* @__PURE__ */ new Set(), pt = (e) => {
  M(e), g.push(e);
}, M = (e) => {
  const t = g.indexOf(e);
  t !== -1 && g.splice(t, 1);
}, vt = (e) => g[g.length - 1] === e, gt = (e) => {
  R.add(e), document.body.classList.add(G);
}, C = (e) => {
  R.delete(e), R.size === 0 && document.body.classList.remove(G);
}, bt = (e) => typeof e == "function", yt = 'button:not([disabled]), select:not([disabled]), a[href]:not([disabled]), area[href]:not([disabled]), [contentEditable=""]:not([disabled]), [contentEditable="true"]:not([disabled]), [contentEditable="TRUE"]:not([disabled]), textarea:not([disabled]), iframe:not([disabled]), input:not([disabled]), summary:not([disabled]), [tabindex]:not([tabindex="-1"])', wt = (e) => e.key === "Tab" || e.keyCode === 9, _t = (e, t) => [...e.querySelectorAll(t) || []], Et = (e) => _t(e, yt), A = (e) => e == document.activeElement, Tt = () => !document.activeElement;
class Lt {
  constructor() {
    this.root = null, this.onKeyDown = this.onKeyDown.bind(this), this.enable = this.enable.bind(this), this.disable = this.disable.bind(this), this.firstElement = this.firstElement.bind(this), this.lastElement = this.lastElement.bind(this);
  }
  /**
   * Queried on every access so content rendered after enable() (async
   * data, v-if) is part of the cycle.
   */
  get elements() {
    return this.root ? Et(this.root) : [];
  }
  lastElement() {
    const { elements: t } = this;
    return t[t.length - 1] || null;
  }
  firstElement() {
    return this.elements[0] || null;
  }
  onKeyDown(t) {
    if (!wt(t))
      return;
    const i = this.firstElement(), n = this.lastElement();
    if (!i) {
      t.preventDefault();
      return;
    }
    if (t.shiftKey && A(i)) {
      n.focus(), t.preventDefault();
      return;
    }
    if (Tt() || !t.shiftKey && A(n)) {
      i.focus(), t.preventDefault();
      return;
    }
  }
  enabled() {
    return !!this.root;
  }
  enable(t) {
    if (!t)
      return;
    this.root = t;
    const i = this.firstElement();
    i && i.focus(), this.root.addEventListener("keydown", this.onKeyDown);
  }
  disable() {
    this.root && (this.root.removeEventListener("keydown", this.onKeyDown), this.root = null);
  }
}
var q = (function() {
  if (typeof Map != "undefined")
    return Map;
  function e(t, i) {
    var n = -1;
    return t.some(function(s, o) {
      return s[0] === i ? (n = o, !0) : !1;
    }), n;
  }
  return (
    /** @class */
    (function() {
      function t() {
        this.__entries__ = [];
      }
      return Object.defineProperty(t.prototype, "size", {
        /**
         * @returns {boolean}
         */
        get: function() {
          return this.__entries__.length;
        },
        enumerable: !0,
        configurable: !0
      }), t.prototype.get = function(i) {
        var n = e(this.__entries__, i), s = this.__entries__[n];
        return s && s[1];
      }, t.prototype.set = function(i, n) {
        var s = e(this.__entries__, i);
        ~s ? this.__entries__[s][1] = n : this.__entries__.push([i, n]);
      }, t.prototype.delete = function(i) {
        var n = this.__entries__, s = e(n, i);
        ~s && n.splice(s, 1);
      }, t.prototype.has = function(i) {
        return !!~e(this.__entries__, i);
      }, t.prototype.clear = function() {
        this.__entries__.splice(0);
      }, t.prototype.forEach = function(i, n) {
        n === void 0 && (n = null);
        for (var s = 0, o = this.__entries__; s < o.length; s++) {
          var r = o[s];
          i.call(n, r[1], r[0]);
        }
      }, t;
    })()
  );
})(), z = typeof window != "undefined" && typeof document != "undefined" && window.document === document, w = (function() {
  return typeof global != "undefined" && global.Math === Math ? global : typeof self != "undefined" && self.Math === Math ? self : typeof window != "undefined" && window.Math === Math ? window : Function("return this")();
})(), xt = (function() {
  return typeof requestAnimationFrame == "function" ? requestAnimationFrame.bind(w) : function(e) {
    return setTimeout(function() {
      return e(Date.now());
    }, 1e3 / 60);
  };
})(), Ot = 2;
function Rt(e, t) {
  var i = !1, n = !1, s = 0;
  function o() {
    i && (i = !1, e()), n && a();
  }
  function r() {
    xt(o);
  }
  function a() {
    var l = Date.now();
    if (i) {
      if (l - s < Ot)
        return;
      n = !0;
    } else
      i = !0, n = !1, setTimeout(r, t);
    s = l;
  }
  return a;
}
var Mt = 20, zt = ["top", "right", "bottom", "left", "width", "height", "size", "weight"], St = typeof MutationObserver != "undefined", $t = (
  /** @class */
  (function() {
    function e() {
      this.connected_ = !1, this.mutationEventsAdded_ = !1, this.mutationsObserver_ = null, this.observers_ = [], this.onTransitionEnd_ = this.onTransitionEnd_.bind(this), this.refresh = Rt(this.refresh.bind(this), Mt);
    }
    return e.prototype.addObserver = function(t) {
      ~this.observers_.indexOf(t) || this.observers_.push(t), this.connected_ || this.connect_();
    }, e.prototype.removeObserver = function(t) {
      var i = this.observers_, n = i.indexOf(t);
      ~n && i.splice(n, 1), !i.length && this.connected_ && this.disconnect_();
    }, e.prototype.refresh = function() {
      var t = this.updateObservers_();
      t && this.refresh();
    }, e.prototype.updateObservers_ = function() {
      var t = this.observers_.filter(function(i) {
        return i.gatherActive(), i.hasActive();
      });
      return t.forEach(function(i) {
        return i.broadcastActive();
      }), t.length > 0;
    }, e.prototype.connect_ = function() {
      !z || this.connected_ || (document.addEventListener("transitionend", this.onTransitionEnd_), window.addEventListener("resize", this.refresh), St ? (this.mutationsObserver_ = new MutationObserver(this.refresh), this.mutationsObserver_.observe(document, {
        attributes: !0,
        childList: !0,
        characterData: !0,
        subtree: !0
      })) : (document.addEventListener("DOMSubtreeModified", this.refresh), this.mutationEventsAdded_ = !0), this.connected_ = !0);
    }, e.prototype.disconnect_ = function() {
      !z || !this.connected_ || (document.removeEventListener("transitionend", this.onTransitionEnd_), window.removeEventListener("resize", this.refresh), this.mutationsObserver_ && this.mutationsObserver_.disconnect(), this.mutationEventsAdded_ && document.removeEventListener("DOMSubtreeModified", this.refresh), this.mutationsObserver_ = null, this.mutationEventsAdded_ = !1, this.connected_ = !1);
    }, e.prototype.onTransitionEnd_ = function(t) {
      var i = t.propertyName, n = i === void 0 ? "" : i, s = zt.some(function(o) {
        return !!~n.indexOf(o);
      });
      s && this.refresh();
    }, e.getInstance = function() {
      return this.instance_ || (this.instance_ = new e()), this.instance_;
    }, e.instance_ = null, e;
  })()
), Y = (function(e, t) {
  for (var i = 0, n = Object.keys(t); i < n.length; i++) {
    var s = n[i];
    Object.defineProperty(e, s, {
      value: t[s],
      enumerable: !1,
      writable: !1,
      configurable: !0
    });
  }
  return e;
}), v = (function(e) {
  var t = e && e.ownerDocument && e.ownerDocument.defaultView;
  return t || w;
}), K = E(0, 0, 0, 0);
function _(e) {
  return parseFloat(e) || 0;
}
function D(e) {
  for (var t = [], i = 1; i < arguments.length; i++)
    t[i - 1] = arguments[i];
  return t.reduce(function(n, s) {
    var o = e["border-" + s + "-width"];
    return n + _(o);
  }, 0);
}
function Ct(e) {
  for (var t = ["top", "right", "bottom", "left"], i = {}, n = 0, s = t; n < s.length; n++) {
    var o = s[n], r = e["padding-" + o];
    i[o] = _(r);
  }
  return i;
}
function At(e) {
  var t = e.getBBox();
  return E(0, 0, t.width, t.height);
}
function Dt(e) {
  var t = e.clientWidth, i = e.clientHeight;
  if (!t && !i)
    return K;
  var n = v(e).getComputedStyle(e), s = Ct(n), o = s.left + s.right, r = s.top + s.bottom, a = _(n.width), l = _(n.height);
  if (n.boxSizing === "border-box" && (Math.round(a + o) !== t && (a -= D(n, "left", "right") + o), Math.round(l + r) !== i && (l -= D(n, "top", "bottom") + r)), !Nt(e)) {
    var u = Math.round(a + o) - t, m = Math.round(l + r) - i;
    Math.abs(u) !== 1 && (a -= u), Math.abs(m) !== 1 && (l -= m);
  }
  return E(s.left, s.top, a, l);
}
var Ht = /* @__PURE__ */ (function() {
  return typeof SVGGraphicsElement != "undefined" ? function(e) {
    return e instanceof v(e).SVGGraphicsElement;
  } : function(e) {
    return e instanceof v(e).SVGElement && typeof e.getBBox == "function";
  };
})();
function Nt(e) {
  return e === v(e).document.documentElement;
}
function Wt(e) {
  return z ? Ht(e) ? At(e) : Dt(e) : K;
}
function kt(e) {
  var t = e.x, i = e.y, n = e.width, s = e.height, o = typeof DOMRectReadOnly != "undefined" ? DOMRectReadOnly : Object, r = Object.create(o.prototype);
  return Y(r, {
    x: t,
    y: i,
    width: n,
    height: s,
    top: i,
    right: t + n,
    bottom: s + i,
    left: t
  }), r;
}
function E(e, t, i, n) {
  return { x: e, y: t, width: i, height: n };
}
var Bt = (
  /** @class */
  (function() {
    function e(t) {
      this.broadcastWidth = 0, this.broadcastHeight = 0, this.contentRect_ = E(0, 0, 0, 0), this.target = t;
    }
    return e.prototype.isActive = function() {
      var t = Wt(this.target);
      return this.contentRect_ = t, t.width !== this.broadcastWidth || t.height !== this.broadcastHeight;
    }, e.prototype.broadcastRect = function() {
      var t = this.contentRect_;
      return this.broadcastWidth = t.width, this.broadcastHeight = t.height, t;
    }, e;
  })()
), It = (
  /** @class */
  /* @__PURE__ */ (function() {
    function e(t, i) {
      var n = kt(i);
      Y(this, { target: t, contentRect: n });
    }
    return e;
  })()
), Ft = (
  /** @class */
  (function() {
    function e(t, i, n) {
      if (this.activeObservations_ = [], this.observations_ = new q(), typeof t != "function")
        throw new TypeError("The callback provided as parameter 1 is not a function.");
      this.callback_ = t, this.controller_ = i, this.callbackCtx_ = n;
    }
    return e.prototype.observe = function(t) {
      if (!arguments.length)
        throw new TypeError("1 argument required, but only 0 present.");
      if (!(typeof Element == "undefined" || !(Element instanceof Object))) {
        if (!(t instanceof v(t).Element))
          throw new TypeError('parameter 1 is not of type "Element".');
        var i = this.observations_;
        i.has(t) || (i.set(t, new Bt(t)), this.controller_.addObserver(this), this.controller_.refresh());
      }
    }, e.prototype.unobserve = function(t) {
      if (!arguments.length)
        throw new TypeError("1 argument required, but only 0 present.");
      if (!(typeof Element == "undefined" || !(Element instanceof Object))) {
        if (!(t instanceof v(t).Element))
          throw new TypeError('parameter 1 is not of type "Element".');
        var i = this.observations_;
        i.has(t) && (i.delete(t), i.size || this.controller_.removeObserver(this));
      }
    }, e.prototype.disconnect = function() {
      this.clearActive(), this.observations_.clear(), this.controller_.removeObserver(this);
    }, e.prototype.gatherActive = function() {
      var t = this;
      this.clearActive(), this.observations_.forEach(function(i) {
        i.isActive() && t.activeObservations_.push(i);
      });
    }, e.prototype.broadcastActive = function() {
      if (this.hasActive()) {
        var t = this.callbackCtx_, i = this.activeObservations_.map(function(n) {
          return new It(n.target, n.broadcastRect());
        });
        this.callback_.call(t, i, t), this.clearActive();
      }
    }, e.prototype.clearActive = function() {
      this.activeObservations_.splice(0);
    }, e.prototype.hasActive = function() {
      return this.activeObservations_.length > 0;
    }, e;
  })()
), U = typeof WeakMap != "undefined" ? /* @__PURE__ */ new WeakMap() : new q(), V = (
  /** @class */
  /* @__PURE__ */ (function() {
    function e(t) {
      if (!(this instanceof e))
        throw new TypeError("Cannot call a class as a function.");
      if (!arguments.length)
        throw new TypeError("1 argument required, but only 0 present.");
      var i = $t.getInstance(), n = new Ft(t, i, this);
      U.set(this, n);
    }
    return e;
  })()
);
[
  "observe",
  "unobserve",
  "disconnect"
].forEach(function(e) {
  V.prototype[e] = function() {
    var t;
    return (t = U.get(this))[e].apply(t, arguments);
  };
});
var Pt = (function() {
  return typeof w.ResizeObserver != "undefined" ? w.ResizeObserver : V;
})();
const Xt = typeof window != "undefined" && window.ResizeObserver ? ResizeObserver : Pt;
function b(e, t, i, n, s, o, r, a) {
  var l = typeof e == "function" ? e.options : e;
  return t && (l.render = t, l.staticRenderFns = i, l._compiled = !0), {
    exports: e,
    options: l
  };
}
const jt = {
  name: "VueJsModalResizer",
  props: {
    minHeight: {
      type: Number,
      default: 0
    },
    minWidth: {
      type: Number,
      default: 0
    },
    maxWidth: {
      type: Number,
      default: Number.MAX_SAFE_INTEGER
    },
    maxHeight: {
      type: Number,
      default: Number.MAX_SAFE_INTEGER
    },
    viewportWidth: {
      type: Number,
      required: !0
    },
    viewportHeight: {
      type: Number,
      required: !0
    },
    resizeIndicator: {
      type: Boolean,
      default: !0
    },
    resizeEdges: {
      type: Array,
      required: !0
    }
  },
  data() {
    return {
      clicked: !1,
      targetClass: "",
      size: {},
      initialX: 0,
      initialY: 0
    };
  },
  mounted() {
    this.$el.addEventListener("mousedown", this.start, !1), this.$el.addEventListener("touchstart", this.start, !1);
  },
  beforeDestroy() {
    this.removeWindowListeners();
  },
  computed: {
    className() {
      const { clicked: e } = this;
      return ["vue-modal-bottomRight", { clicked: e }];
    },
    getID() {
      return this.resizeIndicator ? "vue-modal-triangle" : "";
    }
  },
  methods: {
    start(e) {
      const { clientX: t, clientY: i } = y(e);
      this.targetClass = e.target.classList[0] || "", this.clicked = !0, this.initialX = t, this.initialY = i, window.addEventListener("mousemove", this.mousemove, !1), window.addEventListener("mouseup", this.stop, !1), window.addEventListener("touchmove", this.mousemove, !1), window.addEventListener("touchend", this.stop, !1), e.stopPropagation(), e.preventDefault();
    },
    removeWindowListeners() {
      window.removeEventListener("mousemove", this.mousemove, !1), window.removeEventListener("mouseup", this.stop, !1), window.removeEventListener("touchmove", this.mousemove, !1), window.removeEventListener("touchend", this.stop, !1);
    },
    stop() {
      this.clicked = !1, this.targetClass = "", this.initialX = 0, this.initialY = 0, this.removeWindowListeners(), this.$emit("resize-stop", {
        element: this.$el.parentElement,
        size: this.size
      });
    },
    mousemove(e) {
      this.resize(e);
    },
    resize(e) {
      const t = this.$el.parentElement;
      if (!t) return;
      const { clientX: i, clientY: n } = y(e), s = parseInt(t.style.width.replace("px", "")), o = parseInt(t.style.height.replace("px", "")), r = rt({
        handle: this.targetClass,
        pointer: { x: i, y: n },
        previousPointer: { x: this.initialX, y: this.initialY },
        element: {
          left: t.offsetLeft,
          top: t.offsetTop,
          width: s,
          height: o
        },
        viewport: { width: this.viewportWidth, height: this.viewportHeight },
        min: { width: this.minWidth, height: this.minHeight },
        max: {
          width: Math.min(j(), this.maxWidth),
          height: Math.min(window.innerHeight, this.maxHeight)
        }
      });
      if (!r) return;
      this.initialX = i, this.initialY = n, this.size = r;
      const a = {
        width: r.width - s,
        height: r.height - o
      };
      t.style.width = r.width + "px", t.style.height = r.height + "px", this.$emit("resize", {
        element: t,
        size: r,
        direction: this.targetClass,
        dimGrowth: a
      });
    }
  }
};
var Gt = function() {
  var t = this, i = t._self._c;
  return i("div", [this.resizeEdges.includes("t") ? i("div", { staticClass: "vue-modal-top" }) : t._e(), this.resizeEdges.includes("b") ? i("div", { staticClass: "vue-modal-bottom" }) : t._e(), this.resizeEdges.includes("l") ? i("div", { staticClass: "vue-modal-left" }) : t._e(), this.resizeEdges.includes("r") ? i("div", { staticClass: "vue-modal-right" }) : t._e(), this.resizeEdges.includes("tr") ? i("div", { staticClass: "vue-modal-topRight" }) : t._e(), this.resizeEdges.includes("tl") ? i("div", { staticClass: "vue-modal-topLeft" }) : t._e(), this.resizeEdges.includes("br") ? i("div", { class: t.className, attrs: { id: t.getID } }) : t._e(), this.resizeEdges.includes("bl") ? i("div", { staticClass: "vue-modal-bottomLeft" }) : t._e()]);
}, qt = [], Yt = /* @__PURE__ */ b(
  jt,
  Gt,
  qt
);
const Kt = Yt.exports, H = "vm-transition--default", f = {
  Enter: "enter",
  Entering: "entering",
  Leave: "leave",
  Leaving: "leavng"
}, Ut = {
  name: "VueJsModal",
  props: {
    name: {
      required: !0,
      type: String
    },
    resizable: {
      type: Boolean,
      default: !1
    },
    resizeEdges: {
      default: () => ["r", "br", "b", "bl", "l", "tl", "t", "tr"],
      validator: (e) => ["r", "br", "b", "bl", "l", "tl", "t", "tr"].filter(
        (t) => e.indexOf(t) !== -1
      ).length === e.length,
      type: Array
    },
    centerResize: {
      type: Boolean,
      default: !0
    },
    resizeIndicator: {
      type: Boolean,
      default: !0
    },
    adaptive: {
      type: Boolean,
      default: !1
    },
    draggable: {
      type: [Boolean, String],
      default: !1
    },
    scrollable: {
      type: Boolean,
      default: !1
    },
    focusTrap: {
      type: Boolean,
      default: !1
    },
    reset: {
      type: Boolean,
      default: !1
    },
    overlayTransition: {
      type: String,
      default: "vm-transition--overlay"
    },
    transition: {
      type: String,
      default: "vm-transition--modal"
    },
    clickToClose: {
      type: Boolean,
      default: !0
    },
    classes: {
      type: [String, Array],
      default: () => []
    },
    styles: {
      type: [String, Array, Object]
    },
    minWidth: {
      type: Number,
      default: 0,
      validator(e) {
        return e >= 0;
      }
    },
    minHeight: {
      type: Number,
      default: 0,
      validator(e) {
        return e >= 0;
      }
    },
    maxWidth: {
      type: Number,
      default: Number.MAX_SAFE_INTEGER
    },
    maxHeight: {
      type: Number,
      default: Number.MAX_SAFE_INTEGER
    },
    width: {
      type: [Number, String],
      default: 600,
      validator(e) {
        return e === "auto" || $(e);
      }
    },
    height: {
      type: [Number, String],
      default: 300,
      validator(e) {
        return e === "auto" || $(e);
      }
    },
    shiftX: {
      type: Number,
      default: 0.5,
      validator(e) {
        return e >= 0 && e <= 1;
      }
    },
    shiftY: {
      type: Number,
      default: 0.5,
      validator(e) {
        return e >= 0 && e <= 1;
      }
    }
  },
  components: {
    Resizer: Kt
  },
  data() {
    return {
      /* Whether the container is rendered (true until leave transitions end) */
      visible: !1,
      /* Requested state: flips as soon as an open/close is accepted */
      isOpen: !1,
      visibility: {
        modal: !1,
        overlay: !1
      },
      overlayTransitionState: null,
      modalTransitionState: null,
      shiftLeft: 0,
      shiftTop: 0,
      modal: {
        width: 0,
        widthType: "px",
        height: 0,
        heightType: "px",
        renderedHeight: 0
      },
      viewportHeight: 0,
      viewportWidth: 0
    };
  },
  created() {
    this.setInitialSize();
  },
  /**
   * Sets global listeners
   */
  beforeMount() {
    this.$modal.subscription.$on("toggle", this.onToggle), this.$modal.subscription.$on("hide-all", this.onHideAll), window.addEventListener("resize", this.onWindowResize), window.addEventListener("orientationchange", this.onWindowResize), this.onWindowResize(), this.scrollable && !this.isAutoHeight && console.warn(
      `Modal "${this.name}" has scrollable flag set to true but height is not "auto" (${this.height})`
    ), window.addEventListener("keyup", this.onEscapeKeyUp);
  },
  mounted() {
    this.resizeObserver = new Xt((e) => {
      if (e.length > 0) {
        const [t] = e;
        this.modal.renderedHeight = t.contentRect.height;
      }
    }), this.$focusTrap = new Lt();
  },
  /**
   * Removes global listeners
   */
  beforeDestroy() {
    this.$modal.subscription.$off("toggle", this.onToggle), this.$modal.subscription.$off("hide-all", this.onHideAll), window.removeEventListener("resize", this.onWindowResize), window.removeEventListener("orientationchange", this.onWindowResize), window.removeEventListener("keyup", this.onEscapeKeyUp), M(this), C(this), this.removeDraggableListeners && this.removeDraggableListeners(), this.resizeObserver && this.resizeObserver.disconnect();
  },
  computed: {
    /**
     *  Because modal state is based on transitions - we need to make sure
     * that there is always a transition for overlay/modal
     **/
    guaranteedOverlayTransition() {
      return this.overlayTransition || H;
    },
    guaranteedModalTransition() {
      return this.transition || H;
    },
    /**
     * Returns true if height is set to "auto"
     */
    isAutoHeight() {
      return this.modal.heightType === "auto";
    },
    viewport() {
      return { width: this.viewportWidth, height: this.viewportHeight };
    },
    shift() {
      return { left: this.shiftLeft, top: this.shiftTop };
    },
    pivot() {
      return { x: this.shiftX, y: this.shiftY };
    },
    /**
     * Modal position (px) from the pivot, drag/resize shift, window size and
     * modal size. See @vue-js-modal/core geometry.
     */
    position() {
      return nt({
        viewport: this.viewport,
        width: this.trueModalWidth,
        height: this.trueModalHeight,
        isAutoHeight: this.isAutoHeight,
        shift: this.shift,
        pivot: this.pivot
      });
    },
    /**
     * Pixel width (resolves %, fits the window when adaptive)
     */
    trueModalWidth() {
      return tt({
        width: { value: this.modal.width, type: this.modal.widthType },
        viewport: this.viewport,
        adaptive: this.adaptive,
        minWidth: this.minWidth,
        maxWidth: this.maxWidth
      });
    },
    /**
     * Pixel height (resolves %, fits the window when adaptive). The measured
     * height when height is "auto".
     */
    trueModalHeight() {
      return et({
        height: { value: this.modal.height, type: this.modal.heightType },
        renderedHeight: this.modal.renderedHeight,
        viewport: this.viewport,
        adaptive: this.adaptive,
        minHeight: this.minHeight,
        maxHeight: this.maxHeight
      });
    },
    /**
     * CSS height in "auto" mode, capped at the window when adaptive
     */
    autoHeight() {
      return it({
        renderedHeight: this.modal.renderedHeight,
        viewport: this.viewport,
        adaptive: this.adaptive,
        minHeight: this.minHeight
      });
    },
    containerClass() {
      return [
        "vm--container",
        this.scrollable && this.isAutoHeight && "scrollable"
      ];
    },
    /**
     * Returns class list for modal itself
     */
    modalClass() {
      return ["vm--modal", this.classes];
    },
    stylesProp() {
      return typeof this.styles == "string" ? ct(this.styles) : this.styles;
    },
    /**
     * CSS styles for position and size of the modal
     */
    modalStyle() {
      return [
        this.stylesProp,
        {
          top: this.position.top === void 0 ? void 0 : this.position.top + "px",
          left: this.position.left + "px",
          width: this.trueModalWidth + "px",
          height: this.isAutoHeight ? this.autoHeight : this.trueModalHeight + "px"
        }
      ];
    },
    isComponentReadyToBeDestroyed() {
      return !this.isOpen && this.overlayTransitionState === f.Leave && this.modalTransitionState === f.Leave;
    }
  },
  watch: {
    isComponentReadyToBeDestroyed(e) {
      e && (this.visible = !1);
    }
  },
  methods: {
    startTransitionEnter() {
      this.visibility.overlay = !0, this.visibility.modal = !0;
    },
    startTransitionLeave() {
      this.visibility.overlay = !1, this.visibility.modal = !1;
    },
    beforeOverlayTransitionEnter() {
      this.overlayTransitionState = f.Entering;
    },
    afterOverlayTransitionEnter() {
      this.overlayTransitionState = f.Enter;
    },
    beforeOverlayTransitionLeave() {
      this.overlayTransitionState = f.Leaving;
    },
    afterOverlayTransitionLeave() {
      this.overlayTransitionState = f.Leave;
    },
    beforeModalTransitionEnter() {
      this.modalTransitionState = f.Entering, this.$nextTick(() => {
        this.resizeObserver.observe(this.$refs.modal);
      });
    },
    afterModalTransitionEnter() {
      this.modalTransitionState = f.Enter, this.draggable && this.addDraggableListeners(), this.focusTrap && this.$focusTrap.enable(this.$refs.modal);
      const e = this.createModalEvent({
        state: "opened"
      });
      this.$emit("opened", e);
    },
    beforeModalTransitionLeave() {
      this.modalTransitionState = f.Leaving, this.resizeObserver.unobserve(this.$refs.modal), this.removeDraggableListeners && this.removeDraggableListeners(), this.$focusTrap.enabled() && (this.$focusTrap.disable(), this.restoreFocus());
    },
    afterModalTransitionLeave() {
      if (this.modalTransitionState = f.Leave, this.isOpen)
        return;
      const e = this.createModalEvent({
        state: "closed"
      });
      this.$emit("closed", e);
    },
    onToggle(e, t, i) {
      if (this.name === e) {
        const n = typeof t == "undefined" ? !this.isOpen : t;
        this.toggle(n, i);
      }
    },
    onHideAll() {
      this.toggle(!1);
    },
    /**
     * Initializes modal's size & position,
     * if "reset" flag is set to true - this function will be called
     * every time "beforeOpen" is triggered
     */
    setInitialSize() {
      const e = O(this.width), t = O(this.height);
      this.modal.width = e.value, this.modal.widthType = e.type, this.modal.height = t.value, this.modal.heightType = t.type;
    },
    /**
     * Only the top-most open modal reacts to Escape, so stacked modals close
     * one at a time. A top-most modal with clickToClose=false swallows it.
     */
    onEscapeKeyUp(e) {
      (e.key === "Escape" || e.which === 27) && this.clickToClose && vt(this) && this.$modal.hide(this.name);
    },
    onWindowResize() {
      this.viewportWidth = j(), this.viewportHeight = window.innerHeight, this.ensureShiftInWindowBounds();
    },
    /**
     * Generates event object
     */
    createModalEvent(e = {}) {
      return {
        name: this.name,
        ref: this.$refs.modal || null,
        ...e
      };
    },
    /**
     * Event handler which is triggered on modal resize
     */
    onModalResize(e) {
      if (this.modal.widthType = "px", this.modal.width = e.size.width, this.modal.heightType = "px", this.modal.height = e.size.height, !this.centerResize) {
        const { left: t, top: i } = ot({
          handle: e.direction,
          growth: e.dimGrowth,
          shift: this.shift
        });
        this.shiftLeft = t, this.shiftTop = i;
      }
      this.$emit(
        "resize",
        this.createModalEvent({
          size: e.size
        })
      );
    },
    open(e) {
      this.reset && (this.setInitialSize(), this.shiftLeft = 0, this.shiftTop = 0);
      let t = !1;
      const i = () => {
        t = !0;
      }, n = this.createModalEvent({
        cancel: i,
        state: "before-open",
        params: e
      });
      this.$emit("before-open", n), !t && (this.scrollable && gt(this), this.isOpen = !0, pt(this), this.previouslyFocused = document.activeElement, dt(), this.visible = !0, this.$nextTick(() => {
        this.startTransitionEnter();
      }));
    },
    close(e) {
      let t = !1;
      const i = () => {
        t = !0;
      }, n = this.createModalEvent({
        cancel: i,
        state: "before-close",
        params: e
      });
      this.$emit("before-close", n), !t && (this.isOpen = !1, C(this), M(this), this.startTransitionLeave());
    },
    restoreFocus() {
      const e = this.previouslyFocused;
      this.previouslyFocused = null, e && e !== document.body && typeof e.focus == "function" && document.body.contains(e) && e.focus();
    },
    toggle(e, t) {
      this.isOpen !== e && (e ? this.open(t) : this.close(t));
    },
    getDraggableElement() {
      return this.draggable === !0 ? this.$refs.modal : typeof this.draggable == "string" ? this.$refs.modal.querySelector(this.draggable) : null;
    },
    /**
     * Event handler that is triggered when background overlay is clicked
     */
    onOverlayClick() {
      this.clickToClose && this.toggle(!1);
    },
    addDraggableListeners() {
      const e = this.getDraggableElement();
      if (this.removeDraggableListeners && this.removeDraggableListeners(), e) {
        let t = 0, i = 0, n = 0, s = 0;
        const o = (u) => {
          let m = u.target;
          if (ut(m))
            return;
          let { clientX: h, clientY: d } = y(u);
          l(), document.addEventListener("mousemove", r), document.addEventListener("touchmove", r), document.addEventListener("mouseup", a), document.addEventListener("touchend", a), t = h, i = d, n = this.shiftLeft, s = this.shiftTop;
        }, r = (u) => {
          let { clientX: m, clientY: h } = y(u);
          this.shiftLeft = n + m - t, this.shiftTop = s + h - i, u.preventDefault();
        }, a = (u) => {
          this.ensureShiftInWindowBounds(), l(), u.preventDefault();
        }, l = () => {
          document.removeEventListener("mousemove", r), document.removeEventListener("touchmove", r), document.removeEventListener("mouseup", a), document.removeEventListener("touchend", a);
        };
        e.addEventListener("mousedown", o), e.addEventListener("touchstart", o), this.removeDraggableListeners = () => {
          l(), e.removeEventListener("mousedown", o), e.removeEventListener("touchstart", o), this.removeDraggableListeners = null;
        };
      }
    },
    ensureShiftInWindowBounds() {
      const { left: e, top: t } = st({
        viewport: this.viewport,
        width: this.trueModalWidth,
        height: this.trueModalHeight,
        shift: this.shift,
        pivot: this.pivot
      });
      this.shiftLeft = e, this.shiftTop = t;
    }
  }
};
var Vt = function() {
  var t = this, i = t._self._c;
  return t.visible ? i("div", { class: t.containerClass }, [i("transition", { attrs: { name: t.guaranteedOverlayTransition }, on: { "before-enter": t.beforeOverlayTransitionEnter, "after-enter": t.afterOverlayTransitionEnter, "before-leave": t.beforeOverlayTransitionLeave, "after-leave": t.afterOverlayTransitionLeave } }, [t.visibility.overlay ? i("div", { staticClass: "vm--overlay", attrs: { "data-modal": t.name, "aria-expanded": t.visibility.overlay.toString() }, on: { click: function(n) {
    return n.target !== n.currentTarget ? null : (n.stopPropagation(), t.onOverlayClick.apply(null, arguments));
  } } }, [i("div", { staticClass: "vm--top-right-slot" }, [t._t("top-right")], 2)]) : t._e()]), i("transition", { attrs: { name: t.guaranteedModalTransition }, on: { "before-enter": t.beforeModalTransitionEnter, "after-enter": t.afterModalTransitionEnter, "before-leave": t.beforeModalTransitionLeave, "after-leave": t.afterModalTransitionLeave } }, [t.visibility.modal ? i("div", { ref: "modal", class: t.modalClass, style: t.modalStyle, attrs: { "aria-expanded": t.visibility.modal.toString(), role: "dialog", "aria-modal": "true" } }, [t._t("default"), t.resizable && !t.isAutoHeight ? i("resizer", { attrs: { "min-width": t.minWidth, "min-height": t.minHeight, "max-width": t.maxWidth, "max-height": t.maxHeight, "viewport-height": t.viewportHeight, "viewport-width": t.viewportWidth, "resize-indicator": t.resizeIndicator, "resize-edges": t.resizeEdges }, on: { resize: t.onModalResize } }) : t._e()], 2) : t._e()])], 1) : t._e();
}, Jt = [], Qt = /* @__PURE__ */ b(
  Ut,
  Vt,
  Jt
);
const Zt = Qt.exports, te = {
  name: "VueJsDialog",
  props: {
    width: {
      type: [Number, String],
      default: 400
    },
    clickToClose: {
      type: Boolean,
      default: !0
    },
    transition: {
      type: String
    },
    /**
     * Render title, text and button titles as HTML (default, as before).
     * Set to false when they can contain user input.
     */
    html: {
      type: Boolean,
      default: !0
    }
  },
  data() {
    return {
      params: {}
    };
  },
  computed: {
    contentProp() {
      return this.html ? "innerHTML" : "textContent";
    },
    buttons() {
      return this.params.buttons || [];
    },
    /**
     * Returns FLEX style with correct width for arbitrary number of
     * buttons.
     */
    buttonStyle() {
      return {
        flex: `1 1 ${100 / this.buttons.length}%`
      };
    }
  },
  methods: {
    beforeOpened(e) {
      this.params = e.params || {}, this.$emit("before-opened", e);
    },
    beforeClosed(e) {
      this.params = {}, this.$emit("before-closed", e);
    },
    click(e, t, i = "click") {
      const n = this.buttons[e], s = n == null ? void 0 : n.handler;
      typeof s == "function" && s(e, t, { source: i });
    }
  }
};
var ee = function() {
  var t = this, i = t._self._c;
  return i(t.$modal.context.componentName, { tag: "component", attrs: { name: "dialog", height: "auto", classes: ["vue-dialog", t.params.class], width: t.width, "shift-y": 0.3, adaptive: !0, "focus-trap": !0, clickToClose: t.clickToClose, transition: t.transition }, on: { "before-open": t.beforeOpened, "before-close": t.beforeClosed, opened: function(n) {
    return t.$emit("opened", n);
  }, closed: function(n) {
    return t.$emit("closed", n);
  } } }, [i("div", { staticClass: "vue-dialog-content" }, [t.params.title ? i("div", { staticClass: "vue-dialog-content-title", domProps: t._d({}, [t.contentProp, t.params.title || ""]) }) : t._e(), t.params.component ? i(t.params.component, t._b({ tag: "component" }, "component", t.params.props, !1)) : i("div", { domProps: t._d({}, [t.contentProp, t.params.text || ""]) })], 1), t.buttons.length ? i("div", { staticClass: "vue-dialog-buttons" }, t._l(t.buttons, function(n, s) {
    return i("button", { key: s, class: n.class || "vue-dialog-button", style: t.buttonStyle, attrs: { type: "button", tabindex: "0" }, domProps: t._d({}, [t.contentProp, n.title]), on: { click: function(o) {
      return o.stopPropagation(), t.click(s, o);
    } } });
  }), 0) : i("div", { staticClass: "vue-dialog-buttons-none" })]);
}, ie = [], ne = /* @__PURE__ */ b(
  te,
  ee,
  ie
);
const se = ne.exports, oe = "[vue-js-modal] $modal() received an unsupported argument as a first argument.", re = {
  name: "VNode",
  props: {
    node: {
      type: [Object, Function],
      required: !0
    },
    scope: {
      type: Object,
      default: () => ({})
    }
  },
  render() {
    return bt(this.node) ? this.node(this.scope) : this.node;
  }
}, ae = null, le = null;
var he = /* @__PURE__ */ b(
  re,
  ae,
  le
);
const de = he.exports, ce = "dynamic_modal_", ue = {
  data() {
    return {
      modals: []
    };
  },
  components: {
    VNode: de
  },
  created() {
    this.$root.__modalContainer = this;
  },
  methods: {
    add(e, t = {}, i = {}, n = {}, s = {}) {
      const o = lt(), r = i.name || ce + o;
      this.modals.push({
        id: o,
        modalAttrs: { ...i, name: r },
        modalListeners: n,
        component: e,
        componentAttrs: t,
        componentSlots: s
      }), this.$nextTick(() => {
        this.$modal.show(r);
      });
    },
    remove(e) {
      const t = this.modals.findIndex((i) => i.id === e);
      t !== -1 && this.modals.splice(t, 1);
    }
  }
};
var fe = function() {
  var t = this, i = t._self._c;
  return i("div", { attrs: { id: "modals-container" } }, t._l(t.modals, function(n) {
    return i("modal", t._g(t._b({ key: n.id, on: { closed: function(s) {
      return t.remove(n.id);
    } } }, "modal", n.modalAttrs, !1), n.modalListeners), [i(n.component, t._g(t._b({ tag: "component", on: { close: function(s) {
      return t.$modal.hide(n.modalAttrs.name, s);
    } }, scopedSlots: t._u([t._l(n.componentSlots, function(s, o) {
      return { key: o, fn: function(r) {
        return [i("VNode", { key: o, attrs: { node: s, scope: r } })];
      } };
    })], null, !0) }, "component", n.componentAttrs, !1), t.$listeners))], 1);
  }), 1);
}, me = [], pe = /* @__PURE__ */ b(
  ue,
  fe,
  me
);
const ve = pe.exports, ge = (e, t = {}) => {
  const i = new e(), n = {
    root: null,
    componentName: t.componentName || "Modal"
  }, s = (h, d) => {
    i.$emit("toggle", h, !0, d);
  }, o = (h, d, T = {}, J, Q) => {
    var S;
    const L = (S = n.root) == null ? void 0 : S.__modalContainer, Z = t.dynamicDefaults || {};
    L == null || L.add(
      h,
      d,
      { ...Z, ...T },
      J,
      Q
    );
  };
  return {
    context: n,
    subscription: i,
    show: (...h) => {
      const [d] = h;
      typeof d == "string" ? s(...h) : d !== null && (typeof d == "object" || typeof d == "function") ? o(...h) : console.warn(oe, d);
    },
    hide: (h, d) => {
      i.$emit("toggle", h, !1, d);
    },
    hideAll: () => {
      i.$emit("hide-all");
    },
    toggle: (h, d) => {
      i.$emit("toggle", h, void 0, d);
    },
    setDynamicModalContainer: (h) => {
      n.root = h;
      const d = ht();
      new e({
        parent: h,
        render: (T) => T(ve)
      }).$mount(d);
    }
  };
}, be = {
  install(e, t = {}) {
    if (e.prototype.$modal)
      return;
    const i = ge(e, t);
    if (Object.defineProperty(e.prototype, "$modal", {
      get: function() {
        const n = this;
        if (n instanceof e) {
          const s = n.$root;
          i.context.root || i.setDynamicModalContainer(s);
        }
        return i;
      }
    }), e.component(i.context.componentName, Zt), t.dialog) {
      const n = t.dialogComponentName || "VDialog";
      e.component(n, se);
    }
  }
}, ye = "2.0.2";
export {
  se as Dialog,
  Zt as Modal,
  be as default,
  ye as version
};

;(function(){if(typeof document==='undefined')return;var s=document.createElement('style');s.setAttribute('data-vue-js-modal','');s.textContent=".vue-modal-top,.vue-modal-bottom,.vue-modal-left,.vue-modal-right,.vue-modal-topRight,.vue-modal-topLeft,.vue-modal-bottomLeft,.vue-modal-bottomRight{display:block;overflow:hidden;position:absolute;background:transparent;z-index:9999999}.vue-modal-topRight,.vue-modal-topLeft,.vue-modal-bottomLeft,.vue-modal-bottomRight{width:12px;height:12px}.vue-modal-top{right:12;top:0;width:100%;height:12px;cursor:n-resize}.vue-modal-bottom{left:0;bottom:0;width:100%;height:12px;cursor:s-resize}.vue-modal-left{left:0;top:0;width:12px;height:100%;cursor:w-resize}.vue-modal-right{right:0;top:0;width:12px;height:100%;cursor:e-resize}.vue-modal-topRight{right:0;top:0;background:transparent;cursor:ne-resize}.vue-modal-topLeft{left:0;top:0;cursor:nw-resize}.vue-modal-bottomLeft{left:0;bottom:0;cursor:sw-resize}.vue-modal-bottomRight{right:0;bottom:0;cursor:se-resize}#vue-modal-triangle:after{display:block;position:absolute;content:\"\";background:transparent;left:0;top:0;width:0;height:0;border-bottom:10px solid #ddd;border-left:10px solid transparent}#vue-modal-triangle.clicked:after{border-bottom:10px solid #369be9}.vm--block-scroll{overflow:hidden;width:100vw}.vm--container{position:fixed;box-sizing:border-box;left:0;top:0;width:100%;height:100vh;z-index:999}.vm--overlay{position:fixed;box-sizing:border-box;left:0;top:0;width:100%;height:100vh;background:#0003;opacity:1}.vm--container.scrollable{height:100%;min-height:100vh;overflow-y:auto;-webkit-overflow-scrolling:touch}.vm--modal{position:relative;overflow:hidden;box-sizing:border-box;background-color:#fff;border-radius:3px;box-shadow:0 20px 60px -2px #1b213a66}.vm--container.scrollable .vm--modal{margin-bottom:2px}.vm--top-right-slot{display:block;position:absolute;right:0;top:0}.vm-transition--overlay-enter-active,.vm-transition--overlay-leave-active{transition:all 50ms}.vm-transition--overlay-enter,.vm-transition--overlay-leave-active{opacity:0}.vm-transition--modal-enter-active,.vm-transition--modal-leave-active{transition:all .4s}.vm-transition--modal-enter,.vm-transition--modal-leave-active{opacity:0;transform:translateY(-20px)}.vm-transition--default-enter-active,.vm-transition--default-leave-active{transition:all 2ms}.vm-transition--default-enter,.vm-transition--default-leave-active{opacity:0}.vue-dialog{font-size:14px}.vue-dialog div{box-sizing:border-box}.vue-dialog-content{flex:1 0 auto;width:100%;padding:14px}.vue-dialog-content-title{font-weight:600;padding-bottom:14px}.vue-dialog-buttons{display:flex;flex:0 1 auto;width:100%;border-top:1px solid #eee}.vue-dialog-buttons-none{width:100%;padding-bottom:14px}.vue-dialog-button{font-size:inherit;background:transparent;padding:0;margin:0;border:0;cursor:pointer;box-sizing:border-box;line-height:40px;height:40px;color:inherit;font:inherit;outline:none}.vue-dialog-button:hover{background:#f9f9f9}.vue-dialog-button:active{background:#f3f3f3}.vue-dialog-button:not(:first-of-type){border-left:1px solid #eee}\n";document.head.appendChild(s)})();
