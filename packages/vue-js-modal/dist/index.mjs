const p = (e, t, i) => i < e ? e : i > t ? t : i, k = (e, t) => e.type === "%" ? t / 100 * e.value : e.value, I = (e, t, i, n) => p(i, Math.max(i, Math.min(t, n)), e), it = ({
  width: e,
  renderedWidth: t = 0,
  viewport: i,
  adaptive: n,
  minWidth: s,
  maxWidth: o
}) => {
  if (e.type === "auto")
    return t;
  const r = k(e, i.width);
  return n ? I(r, i.width, s, o) : r;
}, nt = ({
  height: e,
  renderedHeight: t,
  viewport: i,
  adaptive: n,
  minHeight: s,
  maxHeight: o
}) => {
  if (e.type === "auto")
    return t;
  const r = k(e, i.height);
  return n ? I(r, i.height, s, o) : r;
}, st = ({ viewport: e, adaptive: t, minHeight: i }) => t ? Math.max(i, e.height) + "px" : void 0, B = (e, t, i) => ({
  left: Math.max(e.width - t, 0),
  top: Math.max(e.height - i, 0)
}), ot = ({
  viewport: e,
  width: t,
  height: i,
  isAutoHeight: n,
  isAutoWidth: s = !1,
  shift: o,
  pivot: r
}) => {
  const a = B(e, t, i), l = o.left + r.x * a.left, u = o.top + r.y * a.top;
  return {
    left: !t && s ? void 0 : Math.floor(p(0, a.left, l)),
    top: !i && n ? void 0 : Math.floor(p(0, a.top, u))
  };
}, rt = ({ viewport: e, width: t, height: i, shift: n, pivot: s }) => {
  const o = B(e, t, i), r = n.left + s.x * o.left, a = n.top + s.y * o.top;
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
}, F = [c.Right, c.TopRight, c.BottomRight], P = [c.Left, c.TopLeft, c.BottomLeft], G = [c.Bottom, c.BottomLeft, c.BottomRight], X = [c.Top, c.TopLeft, c.TopRight], j = (e) => Object.values(c).includes(e), at = ({
  handle: e,
  growth: t,
  shift: i,
  pivot: n = { x: 0.5, y: 0.5 }
}) => {
  if (!j(e))
    return console.error("Could not find resize direction"), i;
  let { left: s, top: o } = i;
  return F.includes(e) && (s += n.x * t.width), P.includes(e) && (s -= (1 - n.x) * t.width), G.includes(e) && (o += n.y * t.height), X.includes(e) && (o -= (1 - n.y) * t.height), { left: s, top: o };
}, lt = ({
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
  return F.includes(e) && (a = t.x - n.left), P.includes(e) && (a = n.width + (i.x - t.x)), G.includes(e) && (l = t.y - n.top), X.includes(e) && (l = n.height + (i.y - t.y)), j(e) || (console.error("Incorrrect/no resize direction."), a = t.x, l = t.y), {
    width: p(o.width, r.width, a),
    height: p(o.height, r.height, l)
  };
}, dt = ["INPUT", "TEXTAREA", "SELECT"], ht = /* @__PURE__ */ ((e = 0) => () => (e++).toString())(), ct = () => {
  const e = document.createElement("div");
  return document.body.appendChild(e), e;
}, ut = () => {
  typeof document != "undefined" && document.activeElement && document.activeElement.tagName !== "BODY" && document.activeElement.blur && document.activeElement.blur();
}, q = () => {
  const { innerWidth: e } = window, { clientWidth: t } = document.documentElement;
  return e && t ? Math.min(e, t) : t || e;
}, ft = (e) => e.split(";").map((i) => i.trim()).filter(Boolean).reduce((i, n) => {
  const s = n.indexOf(":");
  if (s === -1)
    return i;
  const o = n.slice(0, s).trim(), r = n.slice(s + 1).trim();
  return {
    ...i,
    [o]: r
  };
}, {}), mt = (e) => e && dt.indexOf(e.nodeName) !== -1, y = (e) => e.touches && e.touches.length > 0 ? e.touches[0] : e, L = "[-+]?[0-9]*\\.?[0-9]+", pt = [
  {
    name: "px",
    regexp: new RegExp(`^${L}px$`)
  },
  {
    name: "%",
    regexp: new RegExp(`^${L}%$`)
  },
  /**
   * Fallback option
   * If no suffix specified, assigning "px"
   */
  {
    name: "px",
    regexp: new RegExp(`^${L}$`)
  }
], vt = (e) => {
  if (e === "auto")
    return {
      type: e,
      value: 0
    };
  const t = pt.find((i) => i.regexp.test(e));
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
      return vt(e);
    default:
      return { type: "", value: e };
  }
}, $ = (e) => {
  if (typeof e == "string") {
    let t = O(e);
    return (t.type === "%" || t.type === "px") && t.value >= 0;
  }
  return e >= 0;
}, Y = "vm--block-scroll", g = [], M = /* @__PURE__ */ new Set(), gt = (e) => {
  S(e), g.push(e);
}, S = (e) => {
  const t = g.indexOf(e);
  t !== -1 && g.splice(t, 1);
}, bt = (e) => g[g.length - 1] === e, yt = (e) => {
  M.add(e), document.body.classList.add(Y);
}, C = (e) => {
  M.delete(e), M.size === 0 && document.body.classList.remove(Y);
}, wt = (e) => typeof e == "function", _t = 'button:not([disabled]), select:not([disabled]), a[href]:not([disabled]), area[href]:not([disabled]), [contentEditable=""]:not([disabled]), [contentEditable="true"]:not([disabled]), [contentEditable="TRUE"]:not([disabled]), textarea:not([disabled]), iframe:not([disabled]), input:not([disabled]), summary:not([disabled]), [tabindex]:not([tabindex="-1"])', Et = (e) => e.key === "Tab" || e.keyCode === 9, Tt = (e, t) => [...e.querySelectorAll(t) || []], xt = (e) => e.tabIndex < 0 || e.disabled === !0 || e.tagName === "INPUT" && e.type === "hidden" || e.closest("[hidden]") !== null, Lt = (e) => Tt(e, _t).filter(
  (t) => !xt(t)
), A = (e) => e == document.activeElement, Ot = () => !document.activeElement;
class Mt {
  constructor() {
    this.root = null, this.onKeyDown = this.onKeyDown.bind(this), this.enable = this.enable.bind(this), this.disable = this.disable.bind(this), this.firstElement = this.firstElement.bind(this), this.lastElement = this.lastElement.bind(this);
  }
  /**
   * Queried on every access so content rendered after enable() (async
   * data, v-if) is part of the cycle.
   */
  get elements() {
    return this.root ? Lt(this.root) : [];
  }
  lastElement() {
    const { elements: t } = this;
    return t[t.length - 1] || null;
  }
  firstElement() {
    return this.elements[0] || null;
  }
  onKeyDown(t) {
    if (!Et(t))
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
    if (Ot() || !t.shiftKey && A(n)) {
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
var U = (function() {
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
})(), R = typeof window != "undefined" && typeof document != "undefined" && window.document === document, w = (function() {
  return typeof global != "undefined" && global.Math === Math ? global : typeof self != "undefined" && self.Math === Math ? self : typeof window != "undefined" && window.Math === Math ? window : Function("return this")();
})(), St = (function() {
  return typeof requestAnimationFrame == "function" ? requestAnimationFrame.bind(w) : function(e) {
    return setTimeout(function() {
      return e(Date.now());
    }, 1e3 / 60);
  };
})(), Rt = 2;
function zt(e, t) {
  var i = !1, n = !1, s = 0;
  function o() {
    i && (i = !1, e()), n && a();
  }
  function r() {
    St(o);
  }
  function a() {
    var l = Date.now();
    if (i) {
      if (l - s < Rt)
        return;
      n = !0;
    } else
      i = !0, n = !1, setTimeout(r, t);
    s = l;
  }
  return a;
}
var $t = 20, Ct = ["top", "right", "bottom", "left", "width", "height", "size", "weight"], At = typeof MutationObserver != "undefined", Ht = (
  /** @class */
  (function() {
    function e() {
      this.connected_ = !1, this.mutationEventsAdded_ = !1, this.mutationsObserver_ = null, this.observers_ = [], this.onTransitionEnd_ = this.onTransitionEnd_.bind(this), this.refresh = zt(this.refresh.bind(this), $t);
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
      !R || this.connected_ || (document.addEventListener("transitionend", this.onTransitionEnd_), window.addEventListener("resize", this.refresh), At ? (this.mutationsObserver_ = new MutationObserver(this.refresh), this.mutationsObserver_.observe(document, {
        attributes: !0,
        childList: !0,
        characterData: !0,
        subtree: !0
      })) : (document.addEventListener("DOMSubtreeModified", this.refresh), this.mutationEventsAdded_ = !0), this.connected_ = !0);
    }, e.prototype.disconnect_ = function() {
      !R || !this.connected_ || (document.removeEventListener("transitionend", this.onTransitionEnd_), window.removeEventListener("resize", this.refresh), this.mutationsObserver_ && this.mutationsObserver_.disconnect(), this.mutationEventsAdded_ && document.removeEventListener("DOMSubtreeModified", this.refresh), this.mutationsObserver_ = null, this.mutationEventsAdded_ = !1, this.connected_ = !1);
    }, e.prototype.onTransitionEnd_ = function(t) {
      var i = t.propertyName, n = i === void 0 ? "" : i, s = Ct.some(function(o) {
        return !!~n.indexOf(o);
      });
      s && this.refresh();
    }, e.getInstance = function() {
      return this.instance_ || (this.instance_ = new e()), this.instance_;
    }, e.instance_ = null, e;
  })()
), K = (function(e, t) {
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
}), V = E(0, 0, 0, 0);
function _(e) {
  return parseFloat(e) || 0;
}
function H(e) {
  for (var t = [], i = 1; i < arguments.length; i++)
    t[i - 1] = arguments[i];
  return t.reduce(function(n, s) {
    var o = e["border-" + s + "-width"];
    return n + _(o);
  }, 0);
}
function Wt(e) {
  for (var t = ["top", "right", "bottom", "left"], i = {}, n = 0, s = t; n < s.length; n++) {
    var o = s[n], r = e["padding-" + o];
    i[o] = _(r);
  }
  return i;
}
function Dt(e) {
  var t = e.getBBox();
  return E(0, 0, t.width, t.height);
}
function Nt(e) {
  var t = e.clientWidth, i = e.clientHeight;
  if (!t && !i)
    return V;
  var n = v(e).getComputedStyle(e), s = Wt(n), o = s.left + s.right, r = s.top + s.bottom, a = _(n.width), l = _(n.height);
  if (n.boxSizing === "border-box" && (Math.round(a + o) !== t && (a -= H(n, "left", "right") + o), Math.round(l + r) !== i && (l -= H(n, "top", "bottom") + r)), !It(e)) {
    var u = Math.round(a + o) - t, m = Math.round(l + r) - i;
    Math.abs(u) !== 1 && (a -= u), Math.abs(m) !== 1 && (l -= m);
  }
  return E(s.left, s.top, a, l);
}
var kt = /* @__PURE__ */ (function() {
  return typeof SVGGraphicsElement != "undefined" ? function(e) {
    return e instanceof v(e).SVGGraphicsElement;
  } : function(e) {
    return e instanceof v(e).SVGElement && typeof e.getBBox == "function";
  };
})();
function It(e) {
  return e === v(e).document.documentElement;
}
function Bt(e) {
  return R ? kt(e) ? Dt(e) : Nt(e) : V;
}
function Ft(e) {
  var t = e.x, i = e.y, n = e.width, s = e.height, o = typeof DOMRectReadOnly != "undefined" ? DOMRectReadOnly : Object, r = Object.create(o.prototype);
  return K(r, {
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
var Pt = (
  /** @class */
  (function() {
    function e(t) {
      this.broadcastWidth = 0, this.broadcastHeight = 0, this.contentRect_ = E(0, 0, 0, 0), this.target = t;
    }
    return e.prototype.isActive = function() {
      var t = Bt(this.target);
      return this.contentRect_ = t, t.width !== this.broadcastWidth || t.height !== this.broadcastHeight;
    }, e.prototype.broadcastRect = function() {
      var t = this.contentRect_;
      return this.broadcastWidth = t.width, this.broadcastHeight = t.height, t;
    }, e;
  })()
), Gt = (
  /** @class */
  /* @__PURE__ */ (function() {
    function e(t, i) {
      var n = Ft(i);
      K(this, { target: t, contentRect: n });
    }
    return e;
  })()
), Xt = (
  /** @class */
  (function() {
    function e(t, i, n) {
      if (this.activeObservations_ = [], this.observations_ = new U(), typeof t != "function")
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
        i.has(t) || (i.set(t, new Pt(t)), this.controller_.addObserver(this), this.controller_.refresh());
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
          return new Gt(n.target, n.broadcastRect());
        });
        this.callback_.call(t, i, t), this.clearActive();
      }
    }, e.prototype.clearActive = function() {
      this.activeObservations_.splice(0);
    }, e.prototype.hasActive = function() {
      return this.activeObservations_.length > 0;
    }, e;
  })()
), J = typeof WeakMap != "undefined" ? /* @__PURE__ */ new WeakMap() : new U(), Q = (
  /** @class */
  /* @__PURE__ */ (function() {
    function e(t) {
      if (!(this instanceof e))
        throw new TypeError("Cannot call a class as a function.");
      if (!arguments.length)
        throw new TypeError("1 argument required, but only 0 present.");
      var i = Ht.getInstance(), n = new Xt(t, i, this);
      J.set(this, n);
    }
    return e;
  })()
);
[
  "observe",
  "unobserve",
  "disconnect"
].forEach(function(e) {
  Q.prototype[e] = function() {
    var t;
    return (t = J.get(this))[e].apply(t, arguments);
  };
});
var jt = (function() {
  return typeof w.ResizeObserver != "undefined" ? w.ResizeObserver : Q;
})();
const qt = typeof window != "undefined" && window.ResizeObserver ? ResizeObserver : jt;
function b(e, t, i, n, s, o, r, a) {
  var l = typeof e == "function" ? e.options : e;
  return t && (l.render = t, l.staticRenderFns = i, l._compiled = !0), {
    exports: e,
    options: l
  };
}
const Yt = {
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
      const { clientX: i, clientY: n } = y(e), s = parseInt(t.style.width.replace("px", "")), o = parseInt(t.style.height.replace("px", "")), r = lt({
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
          width: Math.min(q(), this.maxWidth),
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
var Ut = function() {
  var t = this, i = t._self._c;
  return i("div", [this.resizeEdges.includes("t") ? i("div", { staticClass: "vue-modal-top" }) : t._e(), this.resizeEdges.includes("b") ? i("div", { staticClass: "vue-modal-bottom" }) : t._e(), this.resizeEdges.includes("l") ? i("div", { staticClass: "vue-modal-left" }) : t._e(), this.resizeEdges.includes("r") ? i("div", { staticClass: "vue-modal-right" }) : t._e(), this.resizeEdges.includes("tr") ? i("div", { staticClass: "vue-modal-topRight" }) : t._e(), this.resizeEdges.includes("tl") ? i("div", { staticClass: "vue-modal-topLeft" }) : t._e(), this.resizeEdges.includes("br") ? i("div", { class: t.className, attrs: { id: t.getID } }) : t._e(), this.resizeEdges.includes("bl") ? i("div", { staticClass: "vue-modal-bottomLeft" }) : t._e()]);
}, Kt = [], Vt = /* @__PURE__ */ b(
  Yt,
  Ut,
  Kt
);
const Jt = Vt.exports, W = "vm-transition--default", D = "vm--dragging", N = /* @__PURE__ */ new WeakSet(), f = {
  Enter: "enter",
  Entering: "entering",
  Leave: "leave",
  Leaving: "leavng"
}, Qt = {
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
    Resizer: Jt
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
        renderedHeight: 0,
        renderedWidth: 0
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
    this.resizeObserver = new qt((e) => {
      if (e.length > 0) {
        const [t] = e, [i] = t.borderBoxSize || [], n = t.target;
        this.modal.renderedHeight = i ? i.blockSize : n.offsetHeight || t.contentRect.height, this.modal.renderedWidth = i ? i.inlineSize : n.offsetWidth || t.contentRect.width;
      }
    }), this.$focusTrap = new Mt();
  },
  /**
   * Removes global listeners
   */
  beforeDestroy() {
    this.$modal.subscription.$off("toggle", this.onToggle), this.$modal.subscription.$off("hide-all", this.onHideAll), window.removeEventListener("resize", this.onWindowResize), window.removeEventListener("orientationchange", this.onWindowResize), window.removeEventListener("keyup", this.onEscapeKeyUp), S(this), C(this), this.removeDraggableListeners && this.removeDraggableListeners(), this.resizeObserver && this.resizeObserver.disconnect();
  },
  computed: {
    /**
     *  Because modal state is based on transitions - we need to make sure
     * that there is always a transition for overlay/modal
     **/
    guaranteedOverlayTransition() {
      return this.overlayTransition || W;
    },
    guaranteedModalTransition() {
      return this.transition || W;
    },
    /**
     * Returns true if height is set to "auto"
     */
    isAutoHeight() {
      return this.modal.heightType === "auto";
    },
    isAutoWidth() {
      return this.modal.widthType === "auto";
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
      return ot({
        viewport: this.viewport,
        width: this.trueModalWidth,
        height: this.trueModalHeight,
        isAutoHeight: this.isAutoHeight,
        isAutoWidth: this.isAutoWidth,
        shift: this.shift,
        pivot: this.pivot
      });
    },
    /**
     * Pixel width (resolves %, fits the window when adaptive)
     */
    trueModalWidth() {
      return it({
        width: { value: this.modal.width, type: this.modal.widthType },
        renderedWidth: this.modal.renderedWidth,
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
      return nt({
        height: { value: this.modal.height, type: this.modal.heightType },
        renderedHeight: this.modal.renderedHeight,
        viewport: this.viewport,
        adaptive: this.adaptive,
        minHeight: this.minHeight,
        maxHeight: this.maxHeight
      });
    },
    /**
     * CSS max-height in "auto" mode: the window when adaptive
     */
    autoMaxHeight() {
      return st({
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
      return typeof this.styles == "string" ? ft(this.styles) : this.styles;
    },
    /**
     * CSS styles for position and size of the modal
     */
    modalStyle() {
      return [
        this.stylesProp,
        {
          top: this.position.top === void 0 ? void 0 : this.position.top + "px",
          left: this.position.left === void 0 ? void 0 : this.position.left + "px",
          // .vm--modal is a relative block: plain "auto" would stretch it.
          width: this.isAutoWidth ? "fit-content" : this.trueModalWidth + "px",
          height: this.isAutoHeight ? "auto" : this.trueModalHeight + "px",
          maxHeight: this.isAutoHeight ? this.autoMaxHeight : void 0
        }
      ];
    },
    isComponentReadyToBeDestroyed() {
      return !this.isOpen && this.overlayTransitionState === f.Leave && this.modalTransitionState === f.Leave;
    }
  },
  watch: {
    // Prop changes after mount resize the modal (setInitialSize only ran in
    // created and, with reset, on open).
    width() {
      this.setInitialSize();
    },
    height() {
      this.setInitialSize();
    },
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
    // The transition passes the element: this.$refs.modal can be gone by
    // the next tick when the modal is closed right away (#815).
    beforeModalTransitionEnter(e) {
      this.modalTransitionState = f.Entering, this.resizeObserver.observe(e);
    },
    afterModalTransitionEnter() {
      this.modalTransitionState = f.Enter, this.draggable && this.addDraggableListeners(), this.focusTrap && this.$focusTrap.enable(this.$refs.modal);
      const e = this.createModalEvent({
        state: "opened"
      });
      this.$emit("opened", e);
    },
    beforeModalTransitionLeave(e) {
      this.modalTransitionState = f.Leaving, this.resizeObserver.unobserve(e), this.removeDraggableListeners && this.removeDraggableListeners(), this.$focusTrap.enabled() && (this.$focusTrap.disable(), this.restoreFocus());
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
      !(e.key === "Escape" || e.which === 27) || N.has(e) || !bt(this) || (N.add(e), this.clickToClose && this.$modal.hide(this.name));
    },
    onWindowResize() {
      this.viewportWidth = q(), this.viewportHeight = window.innerHeight, this.ensureShiftInWindowBounds();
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
        const { left: t, top: i } = at({
          handle: e.direction,
          growth: e.dimGrowth,
          shift: this.shift,
          pivot: this.pivot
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
      this.$emit("before-open", n), !t && (this.scrollable && yt(this), this.isOpen = !0, gt(this), this.previouslyFocused = document.activeElement, ut(), this.visible = !0, this.$nextTick(() => {
        this.isOpen && this.startTransitionEnter();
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
      if (this.$emit("before-close", n), t)
        return;
      if (this.isOpen = !1, C(this), S(this), this.modalTransitionState === null || this.modalTransitionState === f.Leave) {
        this.startTransitionLeave(), this.visible = !1, this.focusTrap && this.restoreFocus(), this.$emit("closed", this.createModalEvent({ state: "closed" }));
        return;
      }
      this.startTransitionLeave();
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
          if (mt(m))
            return;
          let { clientX: d, clientY: h } = y(u);
          l(), document.documentElement.classList.add(D), document.addEventListener("mousemove", r), document.addEventListener("touchmove", r, {
            passive: !1
          }), document.addEventListener("mouseup", a), document.addEventListener("touchend", a), t = d, i = h, n = this.shiftLeft, s = this.shiftTop;
        }, r = (u) => {
          let { clientX: m, clientY: d } = y(u);
          this.shiftLeft = n + m - t, this.shiftTop = s + d - i, u.preventDefault();
        }, a = () => {
          this.ensureShiftInWindowBounds(), l();
        }, l = () => {
          document.documentElement.classList.remove(D), document.removeEventListener("mousemove", r), document.removeEventListener("touchmove", r), document.removeEventListener("mouseup", a), document.removeEventListener("touchend", a);
        };
        e.addEventListener("mousedown", o), e.addEventListener("touchstart", o, {
          passive: !0
        }), this.removeDraggableListeners = () => {
          l(), e.removeEventListener("mousedown", o), e.removeEventListener("touchstart", o), this.removeDraggableListeners = null;
        };
      }
    },
    ensureShiftInWindowBounds() {
      const { left: e, top: t } = rt({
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
var Zt = function() {
  var t = this, i = t._self._c;
  return t.visible ? i("div", { class: t.containerClass }, [i("transition", { attrs: { name: t.guaranteedOverlayTransition }, on: { "before-enter": t.beforeOverlayTransitionEnter, "after-enter": t.afterOverlayTransitionEnter, "before-leave": t.beforeOverlayTransitionLeave, "after-leave": t.afterOverlayTransitionLeave } }, [t.visibility.overlay ? i("div", { staticClass: "vm--overlay", attrs: { "data-modal": t.name, "aria-expanded": t.visibility.overlay.toString() }, on: { click: function(n) {
    return n.target !== n.currentTarget ? null : (n.stopPropagation(), t.onOverlayClick.apply(null, arguments));
  } } }, [i("div", { staticClass: "vm--top-right-slot" }, [t._t("top-right")], 2)]) : t._e()]), i("transition", { attrs: { name: t.guaranteedModalTransition }, on: { "before-enter": t.beforeModalTransitionEnter, "after-enter": t.afterModalTransitionEnter, "before-leave": t.beforeModalTransitionLeave, "after-leave": t.afterModalTransitionLeave } }, [t.visibility.modal ? i("div", { ref: "modal", class: t.modalClass, style: t.modalStyle, attrs: { "aria-expanded": t.visibility.modal.toString(), role: "dialog", "aria-modal": "true" } }, [t._t("default"), t.resizable && !t.isAutoHeight && !t.isAutoWidth ? i("resizer", { attrs: { "min-width": t.minWidth, "min-height": t.minHeight, "max-width": t.maxWidth, "max-height": t.maxHeight, "viewport-height": t.viewportHeight, "viewport-width": t.viewportWidth, "resize-indicator": t.resizeIndicator, "resize-edges": t.resizeEdges }, on: { resize: t.onModalResize } }) : t._e()], 2) : t._e()])], 1) : t._e();
}, te = [], ee = /* @__PURE__ */ b(
  Qt,
  Zt,
  te
);
const ie = ee.exports, ne = {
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
      this.$emit("before-closed", e);
    },
    closed(e) {
      this.params = {}, this.$emit("closed", e);
    },
    click(e, t, i = "click") {
      const n = this.buttons[e], s = n == null ? void 0 : n.handler;
      typeof s == "function" && s(e, t, { source: i });
    }
  }
};
var se = function() {
  var t = this, i = t._self._c;
  return i(t.$modal.context.componentName, { tag: "component", attrs: { name: "dialog", height: "auto", classes: ["vue-dialog", t.params.class], width: t.width, "shift-y": 0.3, adaptive: !0, "focus-trap": !0, clickToClose: t.clickToClose, transition: t.transition }, on: { "before-open": t.beforeOpened, "before-close": t.beforeClosed, opened: function(n) {
    return t.$emit("opened", n);
  }, closed: t.closed } }, [i("div", { staticClass: "vue-dialog-content" }, [t.params.title ? i("div", { staticClass: "vue-dialog-content-title", domProps: t._d({}, [t.contentProp, t.params.title || ""]) }) : t._e(), t.params.component ? i(t.params.component, t._b({ tag: "component" }, "component", t.params.props, !1)) : i("div", { domProps: t._d({}, [t.contentProp, t.params.text || ""]) })], 1), t.buttons.length ? i("div", { staticClass: "vue-dialog-buttons" }, t._l(t.buttons, function(n, s) {
    return i("button", { key: s, class: n.class || "vue-dialog-button", style: t.buttonStyle, attrs: { type: "button", tabindex: "0" }, domProps: t._d({}, [t.contentProp, n.title]), on: { click: function(o) {
      return o.stopPropagation(), t.click(s, o);
    } } });
  }), 0) : i("div", { staticClass: "vue-dialog-buttons-none" })]);
}, oe = [], re = /* @__PURE__ */ b(
  ne,
  se,
  oe
);
const ae = re.exports, le = "[vue-js-modal] $modal() received an unsupported argument as a first argument.", de = {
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
    return wt(this.node) ? this.node(this.scope) : this.node;
  }
}, he = null, ce = null;
var ue = /* @__PURE__ */ b(
  de,
  he,
  ce
);
const fe = ue.exports, me = "dynamic_modal_", pe = {
  data() {
    return {
      modals: []
    };
  },
  components: {
    VNode: fe
  },
  created() {
    this.$root.__modalContainer = this;
  },
  methods: {
    add(e, t = {}, i = {}, n = {}, s = {}) {
      const o = ht(), r = i.name || me + o;
      this.modals.push({
        id: o,
        modalAttrs: { ...i, name: r },
        modalListeners: n,
        component: e,
        componentAttrs: t,
        componentSlots: s
      }), this.$nextTick(() => {
        this.$modal.show(r);
        const [a] = this.$refs[o] || [];
        a && !a.isOpen && this.remove(o);
      });
    },
    remove(e) {
      const t = this.modals.findIndex((i) => i.id === e);
      t !== -1 && this.modals.splice(t, 1);
    }
  }
};
var ve = function() {
  var t = this, i = t._self._c;
  return i("div", { attrs: { id: "modals-container" } }, t._l(t.modals, function(n) {
    return i("modal", t._g(t._b({ key: n.id, ref: n.id, refInFor: !0, on: { closed: function(s) {
      return t.remove(n.id);
    } } }, "modal", n.modalAttrs, !1), n.modalListeners), [i(n.component, t._g(t._b({ tag: "component", on: { close: function(s) {
      return t.$modal.hide(n.modalAttrs.name, s);
    } }, scopedSlots: t._u([t._l(n.componentSlots, function(s, o) {
      return { key: o, fn: function(r) {
        return [i("VNode", { key: o, attrs: { node: s, scope: r } })];
      } };
    })], null, !0) }, "component", n.componentAttrs, !1), t.$listeners))], 1);
  }), 1);
}, ge = [], be = /* @__PURE__ */ b(
  pe,
  ve,
  ge
);
const ye = be.exports, we = (e, t = {}) => {
  const i = new e(), n = {
    root: null,
    componentName: t.componentName || "Modal"
  }, s = (d, h) => {
    i.$emit("toggle", d, !0, h);
  }, o = (d, h, T = {}, Z, tt) => {
    var z;
    const x = (z = n.root) == null ? void 0 : z.__modalContainer, et = t.dynamicDefaults || {};
    x == null || x.add(
      d,
      h,
      { ...et, ...T },
      Z,
      tt
    );
  };
  return {
    context: n,
    subscription: i,
    show: (...d) => {
      const [h] = d;
      typeof h == "string" ? s(...d) : h !== null && (typeof h == "object" || typeof h == "function") ? o(...d) : console.warn(le, h);
    },
    hide: (d, h) => {
      i.$emit("toggle", d, !1, h);
    },
    hideAll: () => {
      i.$emit("hide-all");
    },
    toggle: (d, h) => {
      i.$emit("toggle", d, void 0, h);
    },
    setDynamicModalContainer: (d) => {
      n.root = d;
      const h = ct();
      new e({
        parent: d,
        render: (T) => T(ye)
      }).$mount(h);
    }
  };
}, _e = {
  install(e, t = {}) {
    if (e.prototype.$modal)
      return;
    const i = we(e, t);
    if (Object.defineProperty(e.prototype, "$modal", {
      get: function() {
        const n = this;
        if (n instanceof e) {
          const s = n.$root;
          !i.context.root && typeof document != "undefined" && i.setDynamicModalContainer(s);
        }
        return i;
      }
    }), e.component(i.context.componentName, ie), t.dialog) {
      const n = t.dialogComponentName || "VDialog";
      e.component(n, ae);
    }
  }
}, Ee = "2.0.2";
export {
  ae as Dialog,
  ie as Modal,
  _e as default,
  Ee as version
};

;(function(){if(typeof document==='undefined')return;var s=document.createElement('style');s.setAttribute('data-vue-js-modal','');s.textContent=".vue-modal-top,.vue-modal-bottom,.vue-modal-left,.vue-modal-right,.vue-modal-topRight,.vue-modal-topLeft,.vue-modal-bottomLeft,.vue-modal-bottomRight{display:block;overflow:hidden;position:absolute;background:transparent;z-index:9999999}.vue-modal-topRight,.vue-modal-topLeft,.vue-modal-bottomLeft,.vue-modal-bottomRight{width:12px;height:12px}.vue-modal-top{right:12;top:0;width:100%;height:12px;cursor:n-resize}.vue-modal-bottom{left:0;bottom:0;width:100%;height:12px;cursor:s-resize}.vue-modal-left{left:0;top:0;width:12px;height:100%;cursor:w-resize}.vue-modal-right{right:0;top:0;width:12px;height:100%;cursor:e-resize}.vue-modal-topRight{right:0;top:0;background:transparent;cursor:ne-resize}.vue-modal-topLeft{left:0;top:0;cursor:nw-resize}.vue-modal-bottomLeft{left:0;bottom:0;cursor:sw-resize}.vue-modal-bottomRight{right:0;bottom:0;cursor:se-resize}#vue-modal-triangle:after{display:block;position:absolute;content:\"\";background:transparent;left:0;top:0;width:0;height:0;border-bottom:10px solid #ddd;border-left:10px solid transparent}#vue-modal-triangle.clicked:after{border-bottom:10px solid #369be9}.vm--dragging,.vm--dragging *{user-select:none}.vm--block-scroll{overflow:hidden;width:100vw}.vm--container{position:fixed;box-sizing:border-box;left:0;top:0;width:100%;height:100vh;z-index:999}.vm--overlay{position:fixed;box-sizing:border-box;left:0;top:0;width:100%;height:100vh;background:#0003;opacity:1}.vm--container.scrollable{height:100%;min-height:100vh;overflow-y:auto;-webkit-overflow-scrolling:touch}.vm--modal{position:relative;overflow:hidden;box-sizing:border-box;background-color:#fff;border-radius:3px;box-shadow:0 20px 60px -2px #1b213a66}.vm--container.scrollable .vm--modal{margin-bottom:2px}.vm--top-right-slot{display:block;position:absolute;right:0;top:0}.vm-transition--overlay-enter-active,.vm-transition--overlay-leave-active{transition:all 50ms}.vm-transition--overlay-enter,.vm-transition--overlay-leave-active{opacity:0}.vm-transition--modal-enter-active,.vm-transition--modal-leave-active{transition:all .4s}.vm-transition--modal-enter,.vm-transition--modal-leave-active{opacity:0;transform:translateY(-20px)}.vm-transition--default-enter-active,.vm-transition--default-leave-active{transition:all 2ms}.vm-transition--default-enter,.vm-transition--default-leave-active{opacity:0}.vue-dialog{font-size:14px}.vue-dialog div{box-sizing:border-box}.vue-dialog-content{flex:1 0 auto;width:100%;padding:14px}.vue-dialog-content-title{font-weight:600;padding-bottom:14px}.vue-dialog-buttons{display:flex;flex:0 1 auto;width:100%;border-top:1px solid #eee}.vue-dialog-buttons-none{width:100%;padding-bottom:14px}.vue-dialog-button{font-size:inherit;background:transparent;padding:0;margin:0;border:0;cursor:pointer;box-sizing:border-box;line-height:40px;height:40px;color:inherit;font:inherit;outline:none}.vue-dialog-button:hover{background:#f9f9f9}.vue-dialog-button:active{background:#f3f3f3}.vue-dialog-button:not(:first-of-type){border-left:1px solid #eee}\n";document.head.appendChild(s)})();
