// node_modules/@lit/reactive-element/css-tag.js
var e = globalThis, t = e.ShadowRoot && (e.ShadyCSS === void 0 || e.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, n = Symbol(), r = /* @__PURE__ */ new WeakMap(), i = class {
	constructor(e, t, r) {
		if (this._$cssResult$ = !0, r !== n) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
		this.cssText = e, this.t = t;
	}
	get styleSheet() {
		let e = this.o, n = this.t;
		if (t && e === void 0) {
			let t = n !== void 0 && n.length === 1;
			t && (e = r.get(n)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), t && r.set(n, e));
		}
		return e;
	}
	toString() {
		return this.cssText;
	}
}, a = (e) => new i(typeof e == "string" ? e : e + "", void 0, n), o = (e, ...t) => new i(e.length === 1 ? e[0] : t.reduce((t, n, r) => t + ((e) => {
	if (!0 === e._$cssResult$) return e.cssText;
	if (typeof e == "number") return e;
	throw Error("Value passed to 'css' function must be a 'css' function result: " + e + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
})(n) + e[r + 1], e[0]), e, n), s = (n, r) => {
	if (t) n.adoptedStyleSheets = r.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
	else for (let t of r) {
		let r = document.createElement("style"), i = e.litNonce;
		i !== void 0 && r.setAttribute("nonce", i), r.textContent = t.cssText, n.appendChild(r);
	}
}, c = t ? (e) => e : (e) => e instanceof CSSStyleSheet ? ((e) => {
	let t = "";
	for (let n of e.cssRules) t += n.cssText;
	return a(t);
})(e) : e, { is: l, defineProperty: u, getOwnPropertyDescriptor: d, getOwnPropertyNames: f, getOwnPropertySymbols: p, getPrototypeOf: m } = Object, h = globalThis, g = h.trustedTypes, _ = g ? g.emptyScript : "", v = h.reactiveElementPolyfillSupport, y = (e, t) => e, b = {
	toAttribute(e, t) {
		switch (t) {
			case Boolean:
				e = e ? _ : null;
				break;
			case Object:
			case Array: e = e == null ? e : JSON.stringify(e);
		}
		return e;
	},
	fromAttribute(e, t) {
		let n = e;
		switch (t) {
			case Boolean:
				n = e !== null;
				break;
			case Number:
				n = e === null ? null : Number(e);
				break;
			case Object:
			case Array: try {
				n = JSON.parse(e);
			} catch {
				n = null;
			}
		}
		return n;
	}
}, x = (e, t) => !l(e, t), S = {
	attribute: !0,
	type: String,
	converter: b,
	reflect: !1,
	useDefault: !1,
	hasChanged: x
};
Symbol.metadata ??= Symbol("metadata"), h.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
var C = class extends HTMLElement {
	static addInitializer(e) {
		this._$Ei(), (this.l ??= []).push(e);
	}
	static get observedAttributes() {
		return this.finalize(), this._$Eh && [...this._$Eh.keys()];
	}
	static createProperty(e, t = S) {
		if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
			let n = Symbol(), r = this.getPropertyDescriptor(e, n, t);
			r !== void 0 && u(this.prototype, e, r);
		}
	}
	static getPropertyDescriptor(e, t, n) {
		let { get: r, set: i } = d(this.prototype, e) ?? {
			get() {
				return this[t];
			},
			set(e) {
				this[t] = e;
			}
		};
		return {
			get: r,
			set(t) {
				let a = r?.call(this);
				i?.call(this, t), this.requestUpdate(e, a, n);
			},
			configurable: !0,
			enumerable: !0
		};
	}
	static getPropertyOptions(e) {
		return this.elementProperties.get(e) ?? S;
	}
	static _$Ei() {
		if (this.hasOwnProperty(y("elementProperties"))) return;
		let e = m(this);
		e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
	}
	static finalize() {
		if (this.hasOwnProperty(y("finalized"))) return;
		if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(y("properties"))) {
			let e = this.properties, t = [...f(e), ...p(e)];
			for (let n of t) this.createProperty(n, e[n]);
		}
		let e = this[Symbol.metadata];
		if (e !== null) {
			let t = litPropertyMetadata.get(e);
			if (t !== void 0) for (let [e, n] of t) this.elementProperties.set(e, n);
		}
		this._$Eh = /* @__PURE__ */ new Map();
		for (let [e, t] of this.elementProperties) {
			let n = this._$Eu(e, t);
			n !== void 0 && this._$Eh.set(n, e);
		}
		this.elementStyles = this.finalizeStyles(this.styles);
	}
	static finalizeStyles(e) {
		let t = [];
		if (Array.isArray(e)) {
			let n = new Set(e.flat(1 / 0).reverse());
			for (let e of n) t.unshift(c(e));
		} else e !== void 0 && t.push(c(e));
		return t;
	}
	static _$Eu(e, t) {
		let n = t.attribute;
		return !1 === n ? void 0 : typeof n == "string" ? n : typeof e == "string" ? e.toLowerCase() : void 0;
	}
	constructor() {
		super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
	}
	_$Ev() {
		this._$ES = new Promise((e) => this.enableUpdating = e), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((e) => e(this));
	}
	addController(e) {
		(this._$EO ??= /* @__PURE__ */ new Set()).add(e), this.renderRoot !== void 0 && this.isConnected && e.hostConnected?.();
	}
	removeController(e) {
		this._$EO?.delete(e);
	}
	_$E_() {
		let e = /* @__PURE__ */ new Map(), t = this.constructor.elementProperties;
		for (let n of t.keys()) this.hasOwnProperty(n) && (e.set(n, this[n]), delete this[n]);
		e.size > 0 && (this._$Ep = e);
	}
	createRenderRoot() {
		let e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
		return s(e, this.constructor.elementStyles), e;
	}
	connectedCallback() {
		this.renderRoot ??= this.createRenderRoot(), this.enableUpdating(!0), this._$EO?.forEach((e) => e.hostConnected?.());
	}
	enableUpdating(e) {}
	disconnectedCallback() {
		this._$EO?.forEach((e) => e.hostDisconnected?.());
	}
	attributeChangedCallback(e, t, n) {
		this._$AK(e, n);
	}
	_$ET(e, t) {
		let n = this.constructor.elementProperties.get(e), r = this.constructor._$Eu(e, n);
		if (r !== void 0 && !0 === n.reflect) {
			let i = (n.converter?.toAttribute === void 0 ? b : n.converter).toAttribute(t, n.type);
			this._$Em = e, i == null ? this.removeAttribute(r) : this.setAttribute(r, i), this._$Em = null;
		}
	}
	_$AK(e, t) {
		let n = this.constructor, r = n._$Eh.get(e);
		if (r !== void 0 && this._$Em !== r) {
			let e = n.getPropertyOptions(r), i = typeof e.converter == "function" ? { fromAttribute: e.converter } : e.converter?.fromAttribute === void 0 ? b : e.converter;
			this._$Em = r;
			let a = i.fromAttribute(t, e.type);
			this[r] = a ?? this._$Ej?.get(r) ?? a, this._$Em = null;
		}
	}
	requestUpdate(e, t, n, r = !1, i) {
		if (e !== void 0) {
			let a = this.constructor;
			if (!1 === r && (i = this[e]), n ??= a.getPropertyOptions(e), !((n.hasChanged ?? x)(i, t) || n.useDefault && n.reflect && i === this._$Ej?.get(e) && !this.hasAttribute(a._$Eu(e, n)))) return;
			this.C(e, t, n);
		}
		!1 === this.isUpdatePending && (this._$ES = this._$EP());
	}
	C(e, t, { useDefault: n, reflect: r, wrapped: i }, a) {
		n && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(e) && (this._$Ej.set(e, a ?? t ?? this[e]), !0 !== i || a !== void 0) || (this._$AL.has(e) || (this.hasUpdated || n || (t = void 0), this._$AL.set(e, t)), !0 === r && this._$Em !== e && (this._$Eq ??= /* @__PURE__ */ new Set()).add(e));
	}
	async _$EP() {
		this.isUpdatePending = !0;
		try {
			await this._$ES;
		} catch (e) {
			Promise.reject(e);
		}
		let e = this.scheduleUpdate();
		return e != null && await e, !this.isUpdatePending;
	}
	scheduleUpdate() {
		return this.performUpdate();
	}
	performUpdate() {
		if (!this.isUpdatePending) return;
		if (!this.hasUpdated) {
			if (this.renderRoot ??= this.createRenderRoot(), this._$Ep) {
				for (let [e, t] of this._$Ep) this[e] = t;
				this._$Ep = void 0;
			}
			let e = this.constructor.elementProperties;
			if (e.size > 0) for (let [t, n] of e) {
				let { wrapped: e } = n, r = this[t];
				!0 !== e || this._$AL.has(t) || r === void 0 || this.C(t, void 0, n, r);
			}
		}
		let e = !1, t = this._$AL;
		try {
			(e = this.shouldUpdate(t)) ? (this.willUpdate(t), this._$EO?.forEach((e) => e.hostUpdate?.()), this.update(t)) : this._$EM();
		} catch (t) {
			throw e = !1, this._$EM(), t;
		}
		e && this._$AE(t);
	}
	willUpdate(e) {}
	_$AE(e) {
		this._$EO?.forEach((e) => e.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(e)), this.updated(e);
	}
	_$EM() {
		this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = !1;
	}
	get updateComplete() {
		return this.getUpdateComplete();
	}
	getUpdateComplete() {
		return this._$ES;
	}
	shouldUpdate(e) {
		return !0;
	}
	update(e) {
		this._$Eq &&= this._$Eq.forEach((e) => this._$ET(e, this[e])), this._$EM();
	}
	updated(e) {}
	firstUpdated(e) {}
};
C.elementStyles = [], C.shadowRootOptions = { mode: "open" }, C[y("elementProperties")] = /* @__PURE__ */ new Map(), C[y("finalized")] = /* @__PURE__ */ new Map(), v?.({ ReactiveElement: C }), (h.reactiveElementVersions ??= []).push("2.1.2");
// node_modules/lit-html/lit-html.js
var w = globalThis, ee = (e) => e, te = w.trustedTypes, ne = te ? te.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, re = "$lit$", T = `lit$${Math.random().toFixed(9).slice(2)}$`, ie = "?" + T, ae = `<${ie}>`, E = document, oe = () => E.createComment(""), se = (e) => e === null || typeof e != "object" && typeof e != "function", ce = Array.isArray, le = (e) => ce(e) || typeof e?.[Symbol.iterator] == "function", ue = "[ 	\n\f\r]", de = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, et = /-->/g, tt = />/g, D = RegExp(`>|${ue}(?:([^\\s"'>=/]+)(${ue}*=${ue}*(?:[^ 	
\r"'\`<>=]|("|')|))|$)`, "g"), nt = /'/g, rt = /"/g, it = /^(?:script|style|textarea|title)$/i, at = (e) => (t, ...n) => ({
	_$litType$: e,
	strings: t,
	values: n
}), O = at(1), ot = at(2), k = Symbol.for("lit-noChange"), A = Symbol.for("lit-nothing"), st = /* @__PURE__ */ new WeakMap(), j = E.createTreeWalker(E, 129);
function ct(e, t) {
	if (!ce(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
	return ne === void 0 ? t : ne.createHTML(t);
}
var lt = (e, t) => {
	let n = e.length - 1, r = [], i, a = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = de;
	for (let t = 0; t < n; t++) {
		let n = e[t], s, c, l = -1, u = 0;
		for (; u < n.length && (o.lastIndex = u, (c = o.exec(n)) !== null);) u = o.lastIndex, o === de ? c[1] === "!--" ? o = et : c[1] === void 0 ? c[2] === void 0 ? c[3] !== void 0 && (o = D) : (it.test(c[2]) && (i = RegExp("</" + c[2], "g")), o = D) : o = tt : o === D ? c[0] === ">" ? (o = i ?? de, l = -1) : c[1] === void 0 ? l = -2 : (l = o.lastIndex - c[2].length, s = c[1], o = c[3] === void 0 ? D : c[3] === "\"" ? rt : nt) : o === rt || o === nt ? o = D : o === et || o === tt ? o = de : (o = D, i = void 0);
		let d = o === D && e[t + 1].startsWith("/>") ? " " : "";
		a += o === de ? n + ae : l >= 0 ? (r.push(s), n.slice(0, l) + re + n.slice(l) + T + d) : n + T + (l === -2 ? t : d);
	}
	return [ct(e, a + (e[n] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), r];
}, ut = class e {
	constructor({ strings: t, _$litType$: n }, r) {
		let i;
		this.parts = [];
		let a = 0, o = 0, s = t.length - 1, c = this.parts, [l, u] = lt(t, n);
		if (this.el = e.createElement(l, r), j.currentNode = this.el.content, n === 2 || n === 3) {
			let e = this.el.content.firstChild;
			e.replaceWith(...e.childNodes);
		}
		for (; (i = j.nextNode()) !== null && c.length < s;) {
			if (i.nodeType === 1) {
				if (i.hasAttributes()) for (let e of i.getAttributeNames()) if (e.endsWith(re)) {
					let t = u[o++], n = i.getAttribute(e).split(T), r = /([.?@])?(.*)/.exec(t);
					c.push({
						type: 1,
						index: a,
						name: r[2],
						strings: n,
						ctor: r[1] === "." ? nn : r[1] === "?" ? rn : r[1] === "@" ? an : tn
					}), i.removeAttribute(e);
				} else e.startsWith(T) && (c.push({
					type: 6,
					index: a
				}), i.removeAttribute(e));
				if (it.test(i.tagName)) {
					let e = i.textContent.split(T), t = e.length - 1;
					if (t > 0) {
						i.textContent = te ? te.emptyScript : "";
						for (let n = 0; n < t; n++) i.append(e[n], oe()), j.nextNode(), c.push({
							type: 2,
							index: ++a
						});
						i.append(e[t], oe());
					}
				}
			} else if (i.nodeType === 8) {
				if (i.data === ie) c.push({
					type: 2,
					index: a
				});
				else {
					let e = -1;
					for (; (e = i.data.indexOf(T, e + 1)) !== -1;) c.push({
						type: 7,
						index: a
					}), e += T.length - 1;
				}
			}
			a++;
		}
	}
	static createElement(e, t) {
		let n = E.createElement("template");
		return n.innerHTML = e, n;
	}
};
function M(e, t, n = e, r) {
	if (t === k) return t;
	let i = r === void 0 ? n._$Cl : n._$Co?.[r], a = se(t) ? void 0 : t._$litDirective$;
	return i?.constructor !== a && (i?._$AO?.(!1), a === void 0 ? i = void 0 : (i = new a(e))._$AT(e, n, r), r === void 0 ? n._$Cl = i : (n._$Co ??= [])[r] = i), i !== void 0 && (t = M(e, i._$AS(e, t.values), i, r)), t;
}
var dt = class {
	constructor(e, t) {
		this._$AV = [], this._$AN = void 0, this._$AD = e, this._$AM = t;
	}
	get parentNode() {
		return this._$AM.parentNode;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	u(e) {
		let { el: { content: t }, parts: n } = this._$AD, r = (e?.creationScope ?? E).importNode(t, !0);
		j.currentNode = r;
		let i = j.nextNode(), a = 0, o = 0, s = n[0];
		for (; s !== void 0;) {
			if (a === s.index) {
				let t;
				s.type === 2 ? t = new en(i, i.nextSibling, this, e) : s.type === 1 ? t = new s.ctor(i, s.name, s.strings, this, e) : s.type === 6 && (t = new on(i, this, e)), this._$AV.push(t), s = n[++o];
			}
			a !== s?.index && (i = j.nextNode(), a++);
		}
		return j.currentNode = E, r;
	}
	p(e) {
		let t = 0;
		for (let n of this._$AV) n !== void 0 && (n.strings === void 0 ? n._$AI(e[t]) : (n._$AI(e, n, t), t += n.strings.length - 2)), t++;
	}
}, en = class e {
	get _$AU() {
		return this._$AM?._$AU ?? this._$Cv;
	}
	constructor(e, t, n, r) {
		this.type = 2, this._$AH = A, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = n, this.options = r, this._$Cv = r?.isConnected ?? !0;
	}
	get parentNode() {
		let e = this._$AA.parentNode, t = this._$AM;
		return t !== void 0 && e?.nodeType === 11 && (e = t.parentNode), e;
	}
	get startNode() {
		return this._$AA;
	}
	get endNode() {
		return this._$AB;
	}
	_$AI(e, t = this) {
		e = M(this, e, t), se(e) ? e === A || e == null || e === "" ? (this._$AH !== A && this._$AR(), this._$AH = A) : e !== this._$AH && e !== k && this._(e) : e._$litType$ === void 0 ? e.nodeType === void 0 ? le(e) ? this.k(e) : this._(e) : this.T(e) : this.$(e);
	}
	O(e) {
		return this._$AA.parentNode.insertBefore(e, this._$AB);
	}
	T(e) {
		this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
	}
	_(e) {
		this._$AH !== A && se(this._$AH) ? this._$AA.nextSibling.data = e : this.T(E.createTextNode(e)), this._$AH = e;
	}
	$(e) {
		let { values: t, _$litType$: n } = e, r = typeof n == "number" ? this._$AC(e) : (n.el === void 0 && (n.el = ut.createElement(ct(n.h, n.h[0]), this.options)), n);
		if (this._$AH?._$AD === r) this._$AH.p(t);
		else {
			let e = new dt(r, this), n = e.u(this.options);
			e.p(t), this.T(n), this._$AH = e;
		}
	}
	_$AC(e) {
		let t = st.get(e.strings);
		return t === void 0 && st.set(e.strings, t = new ut(e)), t;
	}
	k(t) {
		ce(this._$AH) || (this._$AH = [], this._$AR());
		let n = this._$AH, r, i = 0;
		for (let a of t) i === n.length ? n.push(r = new e(this.O(oe()), this.O(oe()), this, this.options)) : r = n[i], r._$AI(a), i++;
		i < n.length && (this._$AR(r && r._$AB.nextSibling, i), n.length = i);
	}
	_$AR(e = this._$AA.nextSibling, t) {
		for (this._$AP?.(!1, !0, t); e !== this._$AB;) {
			let t = ee(e).nextSibling;
			ee(e).remove(), e = t;
		}
	}
	setConnected(e) {
		this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
	}
}, tn = class {
	get tagName() {
		return this.element.tagName;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	constructor(e, t, n, r, i) {
		this.type = 1, this._$AH = A, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = i, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(/* @__PURE__ */ new String()), this.strings = n) : this._$AH = A;
	}
	_$AI(e, t = this, n, r) {
		let i = this.strings, a = !1;
		if (i === void 0) e = M(this, e, t, 0), (a = !se(e) || e !== this._$AH && e !== k) && (this._$AH = e);
		else {
			let r = e, o, s;
			for (e = i[0], o = 0; o < i.length - 1; o++) (s = M(this, r[n + o], t, o)) === k && (s = this._$AH[o]), a ||= !se(s) || s !== this._$AH[o], s === A ? e = A : e !== A && (e += (s ?? "") + i[o + 1]), this._$AH[o] = s;
		}
		a && !r && this.j(e);
	}
	j(e) {
		e === A ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
	}
}, nn = class extends tn {
	constructor() {
		super(...arguments), this.type = 3;
	}
	j(e) {
		this.element[this.name] = e === A ? void 0 : e;
	}
}, rn = class extends tn {
	constructor() {
		super(...arguments), this.type = 4;
	}
	j(e) {
		this.element.toggleAttribute(this.name, !!e && e !== A);
	}
}, an = class extends tn {
	constructor(e, t, n, r, i) {
		super(e, t, n, r, i), this.type = 5;
	}
	_$AI(e, t = this) {
		if ((e = M(this, e, t, 0) ?? A) === k) return;
		let n = this._$AH, r = e === A && n !== A || e.capture !== n.capture || e.once !== n.once || e.passive !== n.passive, i = e !== A && (n === A || r);
		r && this.element.removeEventListener(this.name, this, n), i && this.element.addEventListener(this.name, this, e), this._$AH = e;
	}
	handleEvent(e) {
		typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
	}
}, on = class {
	constructor(e, t, n) {
		this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = n;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AI(e) {
		M(this, e);
	}
};
(0, w.litHtmlPolyfillSupport)?.(ut, en), (w.litHtmlVersions ??= []).push("3.3.3");
var sn = (e, t, n) => {
	let r = n?.renderBefore ?? t, i = r._$litPart$;
	if (i === void 0) {
		let e = n?.renderBefore ?? null;
		r._$litPart$ = i = new en(t.insertBefore(oe(), e), e, void 0, n ?? {});
	}
	return i._$AI(e), i;
}, cn = globalThis, N = class extends C {
	constructor() {
		super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
	}
	createRenderRoot() {
		let e = super.createRenderRoot();
		return this.renderOptions.renderBefore ??= e.firstChild, e;
	}
	update(e) {
		let t = this.render();
		this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = sn(t, this.renderRoot, this.renderOptions);
	}
	connectedCallback() {
		super.connectedCallback(), this._$Do?.setConnected(!0);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._$Do?.setConnected(!1);
	}
	render() {
		return k;
	}
};
N._$litElement$ = !0, N.finalized = !0, cn.litElementHydrateSupport?.({ LitElement: N }), (0, cn.litElementPolyfillSupport)?.({ LitElement: N }), (cn.litElementVersions ??= []).push("4.2.2");
// src/data/time.ts
var ln = /^(\d{4})-(\d{2})-(\d{2})$/, un = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/;
function P(e) {
	return String(e).padStart(2, "0");
}
function F(e) {
	let t = ln.exec(e);
	if (!t) throw Error(`Ungültiges Datum: ${e}`);
	return {
		year: Number(t[1]),
		month: Number(t[2]),
		day: Number(t[3])
	};
}
function dn(e) {
	if (!ln.test(e)) return !1;
	let { year: t, month: n, day: r } = F(e), i = new Date(Date.UTC(t, n - 1, r));
	return i.getUTCFullYear() === t && i.getUTCMonth() === n - 1 && i.getUTCDate() === r;
}
function er(e) {
	let { year: t, month: n, day: r } = F(e);
	return new Date(Date.UTC(t, n - 1, r));
}
function I(e, t) {
	let n = er(e);
	return n.setUTCDate(n.getUTCDate() + t), `${n.getUTCFullYear()}-${P(n.getUTCMonth() + 1)}-${P(n.getUTCDate())}`;
}
function L(e) {
	return (er(e).getUTCDay() + 6) % 7;
}
function tr(e) {
	return I(e, -L(e));
}
function nr(e, t = 5) {
	let n = [];
	for (let r = 0; r < t; r += 1) {
		let t = I(e, r);
		L(t) < 5 && n.push(t);
	}
	return n;
}
function rr(e) {
	let t = er(e), n = t.getUTCDay() || 7;
	t.setUTCDate(t.getUTCDate() + 4 - n);
	let r = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
	return {
		week: Math.ceil(((t.getTime() - r.getTime()) / 864e5 + 1) / 7),
		year: t.getUTCFullYear()
	};
}
function R(e) {
	let { day: t, month: n, year: r } = F(e);
	return `${P(t)}.${P(n)}.${r}`;
}
function ir(e) {
	let { day: t, month: n } = F(e);
	return `${P(t)}.${P(n)}.`;
}
function ar(e, t = 5) {
	let n = I(e, t - 1), r = F(e), i = F(n);
	return r.year === i.year ? `${ir(e)}–${R(n)}` : `${R(e)}–${R(n)}`;
}
function or(e) {
	return [
		"Montag",
		"Dienstag",
		"Mittwoch",
		"Donnerstag",
		"Freitag",
		"Samstag",
		"Sonntag"
	][e] ?? "";
}
function sr(e) {
	return [
		"Mo",
		"Di",
		"Mi",
		"Do",
		"Fr",
		"Sa",
		"So"
	][e] ?? "";
}
function cr(e, t) {
	let n = new Intl.DateTimeFormat("en-GB", {
		timeZone: t,
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
		hour: "2-digit",
		minute: "2-digit",
		hourCycle: "h23"
	}).formatToParts(e), r = (e) => {
		let t = n.find((t) => t.type === e);
		return t ? Number(t.value) : 0;
	}, i = r("hour") % 24, a = r("minute");
	return {
		date: `${r("year")}-${P(r("month"))}-${P(r("day"))}`,
		hour: i,
		minute: a,
		minutes: i * 60 + a
	};
}
function lr(e, t = /* @__PURE__ */ new Date()) {
	return cr(t, e).date;
}
function ur(e, t = /* @__PURE__ */ new Date()) {
	return cr(t, e).minutes;
}
function dr(e) {
	if (!e) return null;
	let t = un.exec(e);
	if (!t) return null;
	let n = `${t[1]}-${t[2]}-${t[3]}`;
	if (!dn(n)) return null;
	let r = Number(t[4]), i = Number(t[5]);
	return r > 23 || i > 59 ? null : {
		date: n,
		minutes: r * 60 + i
	};
}
function ei(e, t) {
	if (!e) return null;
	let n = new Date(e);
	if (Number.isNaN(n.getTime())) return null;
	let r = cr(n, t);
	return {
		date: r.date,
		minutes: r.minutes
	};
}
function z(e) {
	if (!e) return;
	let t = /^(\d{1,2}):(\d{2})$/.exec(e.trim());
	if (!t) return;
	let n = Number(t[1]), r = Number(t[2]);
	if (!(n > 23 || r > 59)) return n * 60 + r;
}
function B(e) {
	let t = Math.max(0, Math.round(e)), n = Math.floor(t / 60), r = t % 60;
	return `${P(n)}:${P(r)}`;
}
function ti(e, t = "today") {
	if (L(e) >= 5) {
		let t = I(tr(e), 7);
		return {
			weekStart: t,
			selectedDate: t,
			todayInWeek: !1
		};
	}
	let n = tr(e);
	return t === "week" ? {
		weekStart: n,
		selectedDate: n,
		todayInWeek: e === n
	} : {
		weekStart: n,
		selectedDate: e,
		todayInWeek: !0
	};
}
// src/detection/exam-detector.ts
var ni = [
	"Klassenarbeit",
	"Schulaufgabe",
	"Klausur",
	"Prüfung",
	"Pruefung",
	"Lernzielkontrolle",
	"Vokabeltest",
	"Test",
	"Arbeit",
	"KA",
	"Examen",
	"Exam",
	"Quiz",
	"written test",
	"oral exam"
];
function ri(e) {
	return e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
var ii = {
	klassenarbeit: {
		label: "Klassenarbeit",
		score: .95,
		source: "\\bklassenarbeit(?:en)?\\b",
		flags: "i"
	},
	schulaufgabe: {
		label: "Schulaufgabe",
		score: .95,
		source: "\\bschulaufgabe(?:n)?\\b",
		flags: "i"
	},
	klausur: {
		label: "Klausur",
		score: .95,
		source: "\\bklausur(?:en)?\\b",
		flags: "i"
	},
	prüfung: {
		label: "Prüfung",
		score: .95,
		source: "\\bprüfung(?:en)?\\b",
		flags: "i"
	},
	pruefung: {
		label: "Prüfung",
		score: .95,
		source: "\\bpruefung(?:en)?\\b",
		flags: "i"
	},
	lernzielkontrolle: {
		label: "Lernzielkontrolle",
		score: .95,
		source: "\\blernzielkontrolle(?:n)?\\b",
		flags: "i"
	},
	vokabeltest: {
		label: "Vokabeltest",
		score: .95,
		source: "\\bvokabeltest(?:s)?\\b",
		flags: "i"
	},
	test: {
		label: "Test",
		score: .65,
		source: "\\btest(?:s)?\\b",
		flags: "i"
	},
	arbeit: {
		label: "Arbeit",
		score: .65,
		source: "(?<!haus)(?<!gruppen)(?<!partner)(?<!projekt)(?<!klassen)(?<!zusammen)(?<!dokumentations)\\barbeit(?:en)?\\b",
		flags: "i"
	},
	ka: {
		label: "KA",
		score: .7,
		source: "\\bka\\b",
		flags: "i"
	},
	examen: {
		label: "Examen",
		score: .9,
		source: "\\bexamen(?:es)?\\b",
		flags: "i"
	},
	exam: {
		label: "Exam",
		score: .9,
		source: "\\bexam(?:s|ination)?\\b",
		flags: "i"
	},
	quiz: {
		label: "Quiz",
		score: .6,
		source: "\\bquiz(?:zes)?\\b",
		flags: "i"
	},
	"written test": {
		label: "Written test",
		score: .8,
		source: "\\bwritten\\s+test\\b",
		flags: "i"
	},
	"oral exam": {
		label: "Oral exam",
		score: .85,
		source: "\\boral\\s+exam\\b",
		flags: "i"
	}
}, ai = /\b(thema|kapitel|unit|lektion|stoff|lernstoff|seiten|nr\.?|nummer|thema:|chapter|pages?)\b/i;
function oi(e) {
	let t = /* @__PURE__ */ new Set(), n = [];
	for (let r of e) {
		let e = r.trim();
		if (!e) continue;
		let i = e.toLocaleLowerCase("de-DE");
		if (t.has(i)) continue;
		t.add(i);
		let a = ii[i];
		if (a) {
			n.push({
				label: a.label,
				score: a.score,
				regex: new RegExp(a.source, a.flags)
			});
			continue;
		}
		let o = e.split(/\s+/).map(ri);
		n.push({
			label: e,
			score: .75,
			regex: RegExp(`\\b${o.join("\\s+")}\\b`, "i")
		});
	}
	return n;
}
function si(e, t = { keywords: ni }) {
	let n = (e ?? "").replace(/\s+/g, " ").trim();
	if (!n) return {
		matched: !1,
		label: "",
		confidence: 0,
		evidence: []
	};
	let r = oi(t.keywords && t.keywords.length ? t.keywords : ni).filter((e) => e.regex.test(n));
	if (r.length === 0) return {
		matched: !1,
		label: "",
		confidence: 0,
		evidence: []
	};
	let i = [...r].sort((e, t) => t.score - e.score)[0], a = i.score;
	return ai.test(n) && (a += .08), r.length > 1 && (a += .03 * Math.min(r.length - 1, 3)), a = Math.min(.98, Math.round(a * 100) / 100), {
		matched: !0,
		label: i.label,
		confidence: a,
		evidence: r.map((e) => e.label)
	};
}
function ci(e, t) {
	if (!t.enabled) return;
	let n = (e.rawType ?? "").toUpperCase() === "EXAM";
	if (e.kind !== "lesson" && !n) return;
	let r = e.notes.filter((e) => e.trim().length > 0).map((e) => si(e, { keywords: t.keywords })).filter((e) => e.matched);
	if (n) {
		let e = r.sort((e, t) => t.confidence - e.confidence)[0];
		return {
			confirmed: !0,
			type: e?.label || "Prüfung",
			confidence: 1,
			source: "webuntis",
			evidence: e?.evidence ?? []
		};
	}
	let i = r.sort((e, t) => t.confidence - e.confidence)[0];
	if (!(!i || i.confidence < t.threshold)) return {
		confirmed: !1,
		type: i.label,
		confidence: i.confidence,
		source: "keyword",
		evidence: i.evidence
	};
}
function li(e) {
	return e.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim().split(/\s+/).filter((e) => e.length >= 4);
}
function ui(e, t) {
	if (e === t) return !0;
	let n = Math.min(e.length, t.length), r = Math.max(e.length, t.length);
	return n < 4 || n / r < .5 ? !1 : e.startsWith(t) || t.startsWith(e);
}
function di(e, t) {
	let n = li(t);
	return n.length === 0 ? [] : e.filter((e) => {
		let t = [...li(e.subject), ...li(e.subjectShort ?? "")];
		return t.length !== 0 && n.some((e) => t.some((t) => ui(e, t)));
	});
}
function ea(e, t) {
	return e ? e.confirmed ? {
		...e,
		evidence: Array.from(/* @__PURE__ */ new Set([...e.evidence, ...t.evidence])),
		confidence: Math.max(e.confidence, t.confidence)
	} : t.confirmed ? {
		...t,
		evidence: Array.from(/* @__PURE__ */ new Set([...e.evidence, ...t.evidence])),
		confidence: Math.max(e.confidence, t.confidence)
	} : {
		...e,
		confidence: Math.max(e.confidence, t.confidence),
		evidence: Array.from(/* @__PURE__ */ new Set([...e.evidence, ...t.evidence])),
		type: t.confidence > e.confidence ? t.type : e.type
	} : t;
}
function ta(e, t, n, r) {
	let i = e.map((e) => {
		let t = ci(e, n);
		return t ? {
			...e,
			exam: t
		} : { ...e };
	}), a = [], o = [];
	if (!n.enabled || t.length === 0) return {
		lessons: i,
		unassignedMessages: a,
		messageExams: o
	};
	for (let e of t) {
		let t = [
			e.summary,
			e.description,
			e.location
		].filter(Boolean).join(" "), s = si(t, { keywords: n.keywords });
		if (!s.matched || s.confidence < n.threshold) continue;
		let c = e.date ?? ei(e.startIso, r)?.date ?? void 0, l = e.startMinutes ?? ei(e.startIso, r)?.minutes, u = e.endMinutes ?? ei(e.endIso, r)?.minutes, d = i.filter((e) => e.kind !== "lesson" || c && e.date !== c ? !1 : l !== void 0 && u !== void 0 ? e.startMinutes < u && e.endMinutes > l : c !== void 0);
		if (d.length > 1) {
			let e = di(d, t);
			e.length > 0 && (d = e);
		}
		let f = {
			confirmed: !1,
			type: s.label,
			confidence: s.confidence,
			source: "calendar",
			evidence: s.evidence
		};
		if (o.push({
			message: e,
			exam: f
		}), d.length !== 1) {
			a.push(e);
			continue;
		}
		let p = i.find((e) => e.id === d[0].id);
		p ? p.exam = ea(p.exam, f) : a.push(e);
	}
	return {
		lessons: i,
		unassignedMessages: a,
		messageExams: o
	};
}
// src/config/defaults.ts
var V = {
	regular: "#4a91c4",
	substitution: "#00a985",
	cancelled: "#ff174d",
	exam: "#ffb300",
	modified: "#a78bfa"
}, H = {
	days: 5,
	defaultView: "today",
	defaultLayout: "auto",
	showTeacher: !0,
	showRoom: !0,
	showCurrentTime: !0,
	showSchoolEnd: !0,
	showExamIndicators: !0,
	showLessonNumber: !1,
	showEvents: !0
}, na = {
	timetableTtl: 300,
	messagesTtl: 600,
	refreshInterval: 60
}, ra = {
	theme: "dark",
	highContrast: !0,
	compact: !1,
	accent: "#4a91c4"
}, ia = {
	enabled: !0,
	keywords: [...ni],
	threshold: .55
};
// src/config/schema.ts
function U(e) {
	return e && typeof e == "object" && !Array.isArray(e) ? e : {};
}
function W(e, t = "") {
	return typeof e == "string" ? e : t;
}
function G(e, t) {
	return typeof e == "boolean" ? e : t;
}
function aa(e, t, n, r) {
	return typeof e != "number" || !Number.isFinite(e) ? t : Math.min(r, Math.max(n, e));
}
function oa(e) {
	return /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i.test(e.trim());
}
function K(e, t) {
	let n = W(e, "").trim();
	return oa(n) ? n : t;
}
function sa(e, t) {
	let n = U(e), r = W(n.device_id ?? n.deviceId).trim(), i = W(n.name).trim() || r || `Kind ${t + 1}`, a = {
		id: W(n.id).trim() || (r || i).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || `child_${t + 1}`,
		name: i,
		deviceId: r
	}, o = W(n.avatar).trim();
	o && (a.avatar = o);
	let s = W(n.accent).trim();
	oa(s) && (a.accent = s);
	let c = W(n.messages_entity ?? n.messagesEntity).trim();
	return c && (a.messagesEntity = c), a;
}
function ca(e) {
	if (!Array.isArray(e)) return [];
	let t = /* @__PURE__ */ new Map(), n = [];
	return e.forEach((e, r) => {
		if (!e || typeof e != "object") return;
		let i = sa(e, r), a = t.get(i.id) ?? 0;
		t.set(i.id, a + 1), a > 0 && (i.id = `${i.id}_${a + 1}`), n.push(i);
	}), n;
}
function la(e) {
	let t = W(e).trim();
	return z(t) === void 0 ? void 0 : t.padStart(5, "0");
}
function ua(e) {
	let t = U(e), n = la(t.start_time), r = la(t.end_time), i = z(n), a = z(r);
	return i !== void 0 && a !== void 0 && a <= i && (r = n = void 0), {
		days: 5,
		defaultView: t.default_view === "week" ? "week" : "today",
		defaultLayout: t.default_layout === "timeline" || t.default_layout === "agenda" ? t.default_layout : "auto",
		showTeacher: G(t.show_teacher, H.showTeacher),
		showRoom: G(t.show_room, H.showRoom),
		showCurrentTime: G(t.show_current_time, H.showCurrentTime),
		showSchoolEnd: G(t.show_school_end, H.showSchoolEnd),
		showExamIndicators: G(t.show_exam_indicators, H.showExamIndicators),
		showLessonNumber: G(t.show_lesson_number, H.showLessonNumber),
		showEvents: G(t.show_events, H.showEvents),
		...n ? { timeStart: n } : {},
		...r ? { timeEnd: r } : {}
	};
}
function da(e) {
	let t = U(e), n = t.keywords, r = [...ni];
	if (Array.isArray(n)) {
		let e = n.filter((e) => typeof e == "string").map((e) => e.trim()).filter(Boolean);
		e.length > 0 && (r = Array.from(new Set(e)));
	}
	return {
		enabled: G(t.enabled, ia.enabled),
		keywords: r,
		threshold: aa(t.threshold, ia.threshold, .1, 1)
	};
}
function eo(e) {
	let t = U(e), n = ca(t.children), r = ua(t.display), i = function(e) {
		let t = U(e);
		return {
			timetableTtl: aa(t.timetable_ttl, na.timetableTtl, 10, 86400),
			messagesTtl: aa(t.messages_ttl, na.messagesTtl, 10, 86400),
			refreshInterval: aa(t.refresh_interval, na.refreshInterval, 15, 3600)
		};
	}(t.cache), a = function(e) {
		let t = U(e);
		return {
			theme: t.theme === "light" ? "light" : "dark",
			highContrast: G(t.high_contrast, ra.highContrast),
			compact: G(t.compact, ra.compact),
			accent: K(t.accent, ra.accent)
		};
	}(t.appearance), o = da(t.exam_detection), s = function(e) {
		let t = U(e);
		return {
			regular: K(t.regular, V.regular),
			substitution: K(t.substitution, V.substitution),
			cancelled: K(t.cancelled, V.cancelled),
			exam: K(t.exam, V.exam),
			modified: K(t.modified, V.modified)
		};
	}(t.status_colors), c = W(t.title).trim();
	return {
		type: W(t.type, "custom:webuntis-timetable-card"),
		title: c || "Familien-Stundenplan",
		children: n,
		display: r,
		cache: i,
		appearance: a,
		examDetection: o,
		statusColors: s
	};
}
function to(e) {
	if (!e || typeof e != "object") return !1;
	let t = e;
	return typeof t.title == "string" && Array.isArray(t.children) && typeof t.display?.defaultView == "string" && typeof t.cache?.timetableTtl == "number" && typeof t.appearance?.theme == "string" && typeof t.examDetection?.threshold == "number" && typeof t.statusColors?.regular == "string";
}
function no(e) {
	let t = to(e) ? e : eo(e), n = t.children.map((e) => ({
		name: e.name,
		device_id: e.deviceId,
		...e.avatar ? { avatar: e.avatar } : {},
		...e.accent ? { accent: e.accent } : {},
		...e.messagesEntity ? { messages_entity: e.messagesEntity } : {}
	}));
	return {
		type: t.type,
		title: t.title,
		children: n,
		display: {
			days: t.display.days,
			default_view: t.display.defaultView,
			default_layout: t.display.defaultLayout ?? "auto",
			show_teacher: t.display.showTeacher,
			show_room: t.display.showRoom,
			show_current_time: t.display.showCurrentTime,
			show_school_end: t.display.showSchoolEnd,
			show_exam_indicators: t.display.showExamIndicators,
			show_lesson_number: t.display.showLessonNumber,
			show_events: t.display.showEvents,
			start_time: t.display.timeStart ?? "",
			end_time: t.display.timeEnd ?? ""
		},
		cache: {
			timetable_ttl: t.cache.timetableTtl,
			messages_ttl: t.cache.messagesTtl,
			refresh_interval: t.cache.refreshInterval
		},
		appearance: {
			theme: t.appearance.theme,
			high_contrast: t.appearance.highContrast,
			compact: t.appearance.compact,
			accent: t.appearance.accent
		},
		exam_detection: {
			enabled: t.examDetection.enabled,
			keywords: [...t.examDetection.keywords],
			threshold: t.examDetection.threshold
		},
		status_colors: { ...t.statusColors }
	};
}
// src/data/webuntis-client.ts
function q(e) {
	return typeof e == "object" && !!e;
}
function ro(e) {
	return e instanceof Error && e.message ? e.message : typeof e == "string" && e.trim() ? e : "Unbekannter Fehler";
}
function io(e, t, n) {
	let r = ro(e), i = r.toLowerCase(), a;
	return /(not connected|disconnected|connection (?:lost|closed|refused)|websocket)/.test(i) ? a = "Home Assistant ist nicht verbunden." : /(service.*not found|service not found|not_found.*service)/.test(i) ? a = `Dienst ${t}.${n} ist nicht verfügbar. Ist die WebUntis-Integration eingerichtet?` : /(entity.*not found|not found.*entity|unable to find entity)/.test(i) ? a = "Entität wurde nicht gefunden. Bitte die Entitäts-ID prüfen." : /(device.*not found|not found.*device|unknown device)/.test(i) ? a = "WebUntis-Gerät wurde nicht gefunden. Bitte die Geräte-ID prüfen." : /(unauthorized|not authenticated|\b401\b)/.test(i) ? a = "Anmeldung bei Home Assistant fehlgeschlagen. Bitte neu anmelden." : /(timeout|timed out)/.test(i) ? a = "Zeitüberschreitung bei der Verbindung zu Home Assistant." : /\b500\b|internal server error/.test(i) && (a = "Home Assistant meldete einen internen Fehler."), a && a !== r ? `${a} (${r})` : r;
}
var ao = class {
	constructor(e) {
		this.getHass = e;
	}
	async callServiceWithResponse(e, t, n, r) {
		let i = this.getHass(), a = i?.connection;
		if (!a || typeof a.sendMessagePromise != "function") throw Error("Home Assistant Verbindung ist nicht verfügbar.");
		if (i?.connected === !1) throw Error("Home Assistant ist nicht verbunden.");
		let o = {
			type: "call_service",
			domain: e,
			service: t,
			service_data: n,
			return_response: !0
		}, s;
		r && (o.target = r);
		try {
			s = await a.sendMessagePromise(o);
		} catch (n) {
			throw Error(io(n, e, t));
		}
		if (!q(s)) throw Error("Unerwartete Antwort von Home Assistant.");
		let c = s.response;
		if (c === void 0 && q(s.result) && (c = s.result.response), c == null) throw Error(`Dienst ${e}.${t} hat keine Antwort geliefert.`);
		return c;
	}
	async fetchTimetable(e, t, n) {
		let r = await this.callServiceWithResponse("webuntis", "get_rest_timetable", {
			device_id: e,
			start: t,
			end: n,
			raw: !0
		});
		if (!q(r) || !Array.isArray(r.days)) {
			let e = q(r) && Array.isArray(r.errors) ? r.errors : [];
			throw e.length > 0 ? Error(`WebUntis meldet einen Fehler: ${String(e[0])}`) : Error("WebUntis-Antwort enthält keine Stundenplandaten.");
		}
		return r;
	}
	async fetchMessages(e, t, n) {
		let r = await this.callServiceWithResponse("calendar", "get_events", {
			start_date_time: `${t} 00:00:00`,
			end_date_time: `${n} 23:59:59`
		}, { entity_id: e });
		if (!q(r)) return [];
		let i = r[e];
		return q(i) && Array.isArray(i.events) ? i.events : Array.isArray(r.events) ? r.events : [];
	}
};
// src/detection/cancellation-detector.ts
function oo(e) {
	return (e.status ?? "").toUpperCase() === "CANCELLED";
}
// src/detection/substitution-detector.ts
var so = [
	"position1",
	"position2",
	"position3",
	"position4",
	"position5",
	"position6",
	"position7"
];
function co(e) {
	let t = [];
	for (let n of so) {
		let r = e[n];
		Array.isArray(r) && t.push(...r);
	}
	return t;
}
function J(e, t) {
	let n = [], r = [], i = [];
	for (let a of co(e)) {
		let e = a.current ?? void 0, o = a.removed ?? void 0;
		e && (e.type ?? "").toUpperCase() === t && (n.push(e), (e.status ?? "").toUpperCase() === "ADDED" && i.push(e)), o && (o.type ?? "").toUpperCase() === t && r.push(o);
	}
	return {
		current: n,
		removed: r,
		added: i
	};
}
function Y(e) {
	let t = e.map((e) => (e.longName || e.shortName || e.displayName || "").trim()).filter(Boolean);
	return Array.from(new Set(t));
}
function lo(e, t) {
	return t.length !== 0 && [...e].sort().join("|") !== [...t].sort().join("|");
}
function uo(e) {
	let t = {
		subject: !1,
		teacher: !1,
		room: !1,
		time: !!e.moved,
		additional: (e.status ?? "").toUpperCase() === "ADDITIONAL"
	};
	if (oo(e)) return {
		status: "cancelled",
		changed: t
	};
	let n = J(e, "SUBJECT"), r = J(e, "TEACHER"), i = J(e, "ROOM"), a = Y(n.current), o = Y(r.current), s = Y(i.current), c = Y(n.removed), l = Y(r.removed), u = Y(i.removed), d = n.removed.length > 0 && lo(a, c), f = r.removed.length > 0 && lo(o, l), p = i.removed.length > 0 && lo(s, u);
	t.subject = d, t.teacher = f, t.room = p;
	let m = d || f || p, h = (e.status ?? "").toUpperCase(), g = (e.status ?? "").toUpperCase() === "CHANGED" || m || t.time || t.additional;
	if (!g && h === "REGULAR") return {
		status: "regular",
		changed: t
	};
	if (!g && h && h !== "REGULAR") return {
		status: "unknown",
		changed: t
	};
	let _ = d || f ? "substitution" : m || t.time || t.additional || g ? "modified" : "regular";
	return _ === "modified" && (e.substitutionText ?? "").trim().length, {
		status: _,
		changed: t,
		originalSubject: c.length ? c.join(", ") : void 0,
		originalTeacher: l.length ? l.join(", ") : void 0,
		originalRoom: u.length ? u.join(", ") : void 0
	};
}
function es(e, t = ", ") {
	let n = Y(e);
	return n.length ? n.join(t) : void 0;
}
function ts(e) {
	let t = Y(e);
	return t.length ? t.join(", ") : void 0;
}
// src/data/event-normalizer.ts
var ns = 45, rs = 720;
function X(e) {
	let t = (e ?? "").trim();
	return t.length ? t : void 0;
}
function is(e) {
	let t = [], n = (e) => {
		let n = X(e);
		n && t.push(n);
	};
	if (n(e.notesAll), n(e.lessonInfo), n(e.lessonText), n(e.substitutionText), n(e.name), Array.isArray(e.texts)) for (let t of e.texts) n(t?.text);
	let r = [];
	for (let e of t) r.includes(e) || r.push(e);
	return r;
}
function as(e) {
	if (!e) return;
	let t = e.trim().replace(/^#/, "");
	if (/^[0-9a-f]{6}$/i.test(t)) return `#${t.toLowerCase()}`;
}
function os(e, t, n) {
	let r = dr(e.duration?.start)?.minutes;
	return r === void 0 ? `${t}T${n}` : `${t}T${String(Math.floor(r / 60)).padStart(2, "0")}:${String(r % 60).padStart(2, "0")}`;
}
function ss(e, t) {
	let n = J(e, "INFO"), r = J(e, "SUBJECT");
	return ts(n.current) || es(r.current) || X(e.lessonInfo) || X(e.notesAll) || X(e.name) || t[0] || "Hinweis";
}
function cs(e, t, n) {
	let r = dr(e.duration?.start), i = dr(e.duration?.end);
	if (!r || !i) return;
	let a = r.date;
	if (i.minutes < r.minutes) return;
	let o = is(e), s = (e.type ?? "").toUpperCase(), c = J(e, "SUBJECT"), l = J(e, "TEACHER"), u = J(e, "ROOM"), d = J(e, "INFO"), f = es(c.current), p = es(l.current), m = es(u.current);
	if (function(e, t) {
		return t - e >= rs;
	}(r.minutes, i.minutes)) {
		let t = ss(e, o);
		t && n.length === 0 && n.push(t);
		return;
	}
	let h = e.ids?.length ? `${t}:${a}:${e.ids[0]}` : `${t}:${a}:${e.duration?.start ?? ""}:${f ?? s}`;
	if (s === "EVENT") {
		let n = {
			id: h,
			childId: t,
			date: a,
			start: os(e, a, "00:00"),
			end: os(e, a, "00:00"),
			startMinutes: r.minutes,
			endMinutes: i.minutes,
			subject: ss(e, o),
			status: "regular",
			changed: {
				subject: !1,
				teacher: !1,
				room: !1,
				time: !1,
				additional: !1
			},
			kind: "event",
			notes: o,
			periodCount: 0,
			rawType: e.type,
			rawStatus: e.status
		};
		p && (n.teacher = p), m && (n.room = m);
		let s = X(e.lessonInfo) || X(e.notesAll) || X(e.lessonText);
		s && (n.infoText = s);
		let c = as(e.color);
		return c && (n.subjectColor = c), n;
	}
	let g = oo(e), _ = uo(e), v = f || ts(d.current) || X(e.lessonInfo) || X(e.name) || o[0] || "Unterricht", y = {
		id: h,
		childId: t,
		date: a,
		start: os(e, a, "00:00"),
		end: os(e, a, "00:00"),
		startMinutes: r.minutes,
		endMinutes: i.minutes,
		subject: v,
		status: g ? "cancelled" : _.status,
		changed: _.changed,
		kind: "lesson",
		notes: o,
		periodCount: function(e, t) {
			return Math.max(1, Math.round((t - e) / ns));
		}(r.minutes, i.minutes),
		rawType: e.type,
		rawStatus: e.status
	}, b = c.current[0]?.shortName?.trim();
	b && b !== v && (y.subjectShort = b), p && (y.teacher = p), m && (y.room = m), _.originalSubject && (y.originalSubject = _.originalSubject), _.originalTeacher && (y.originalTeacher = _.originalTeacher), _.originalRoom && (y.originalRoom = _.originalRoom);
	let x = X(e.lessonInfo) || X(e.lessonText) || X(e.substitutionText) || X(e.notesAll);
	x && (y.infoText = x);
	let S = as(e.color);
	return S && (y.subjectColor = S), y;
}
function ls(e) {
	let t = (e.backEntries ?? []).find((e) => (e?.type ?? "").toUpperCase() === "HOLIDAY");
	if (!t) return;
	let n = X(t.longName), r = X(t.shortName);
	return n && !function(e) {
		return /^\d{1,2}\.\d{1,2}\.\d{2,4}\s*[-–]\s*\d{1,2}\.\d{1,2}\.\d{2,4}$/.test(e.trim());
	}(n) ? n : r && !/^ferien\s*\d+$/i.test(r) ? r : "Ferien";
}
function us(e, t) {
	let n = {}, r = Array.isArray(e.days) ? e.days : [];
	for (let e of r) {
		let r = X(e.date);
		if (!r) continue;
		let i = {
			date: r,
			lessons: []
		}, a = ls(e);
		a && (i.holiday = a);
		let o = [];
		for (let n of e.gridEntries ?? []) {
			if (!n) continue;
			let e = cs(n, t, o);
			e && i.lessons.push(e);
		}
		!i.holiday && o.length > 0 && i.lessons.length === 0 && (i.holiday = o[0]), i.lessons.sort((e, t) => e.startMinutes - t.startMinutes || t.endMinutes - e.endMinutes || e.subject.localeCompare(t.subject, "de")), n[r] = i;
	}
	return {
		childId: t,
		days: n
	};
}
function ds(e, t, n) {
	let r = [];
	return e.forEach((e, i) => {
		if (!e) return;
		let a = ei(e.start, n), o = ei(e.end, n), s = {
			id: `${t}:msg:${a?.date ?? "unknown"}:${i}:${e.summary ?? ""}`,
			childId: t,
			summary: X(e.summary) || "Mitteilung"
		}, c = X(e.description);
		c && (s.description = c);
		let l = X(e.location);
		l && (s.location = l), a && (s.date = a.date, s.startMinutes = a.minutes), o && (s.endMinutes = o.minutes), e.start && (s.startIso = e.start), e.end && (s.endIso = e.end), r.push(s);
	}), r;
}
// src/data/child-manager.ts
var ec = 5e3, tc = 12e4, nc = 1e3;
function rc(e, t = Math.random) {
	let n = Math.min(tc, ec * 2 ** Math.max(0, e - 1)), r = t();
	return n + (Number.isFinite(r) ? Math.floor(Math.max(0, Math.min(1, r)) * nc) : 0);
}
function ic(e, t) {
	return `tt|${e.id}|${e.deviceId}|${t}`;
}
function ac(e, t) {
	return `msg|${e.id}|${e.messagesEntity ?? ""}|${t}`;
}
function oc(e, t) {
	return e ? e.timetable === t.timetable && e.timetableUpdatedAt === t.timetableUpdatedAt && e.messagesUpdatedAt === t.messagesUpdatedAt && e.loading === t.loading && e.refreshing === t.refreshing && e.error === t.error && e.messagesError === t.messagesError && e.stale === t.stale && e.dataVersion === t.dataVersion && e.messages === t.messages && e.child === t.child : !1;
}
var sc = class {
	constructor(e) {
		this.options = e, this.children = [], this.states = /* @__PURE__ */ new Map(), this.dataVersions = /* @__PURE__ */ new Map(), this.dataSignatures = /* @__PURE__ */ new Map(), this.activeRefreshes = /* @__PURE__ */ new Set(), this.retries = /* @__PURE__ */ new Map(), this.timeZone = e.timeZone, this.now = e.now ?? (() => Date.now()), this.random = e.random ?? Math.random;
	}
	getState(e) {
		return this.states.get(e);
	}
	getStates() {
		return this.children.map((e) => this.states.get(e.id)).filter((e) => !!e);
	}
	setConfig(e) {
		this.config = e, this.children = e.children;
		let t = new Set(e.children.map((e) => e.id));
		for (let e of [...this.states.keys()]) t.has(e) || (this.states.delete(e), this.dataVersions.delete(e), this.dataSignatures.delete(e));
		for (let t of e.children) {
			let e = this.states.get(t.id);
			e && this.states.set(t.id, {
				...e,
				child: t
			});
		}
	}
	loadWeek(e) {
		this.weekStart = e;
		for (let t of this.children) this.syncFromCache(t, e), this.refreshChild(t, e, !1);
	}
	refreshStale() {
		if (this.weekStart) for (let e of this.children) this.refreshChild(e, this.weekStart, !1);
	}
	refreshAll() {
		if (this.weekStart) for (let e of this.children) this.refreshChild(e, this.weekStart, !0);
	}
	retryChild(e) {
		if (!this.weekStart) return;
		let t = this.children.find((t) => t.id === e);
		t && this.refreshChild(t, this.weekStart, !0);
	}
	getTtl() {
		let e = this.config?.cache;
		return {
			timetableTtl: e?.timetableTtl ?? 300,
			messagesTtl: e?.messagesTtl ?? 600
		};
	}
	ensureState(e) {
		let t = this.states.get(e.id);
		if (t) return t;
		let n = {
			child: e,
			messages: [],
			unassignedMessages: [],
			loading: !0,
			refreshing: !1,
			stale: !1,
			dataVersion: this.dataVersions.get(e.id) ?? 0
		};
		return this.states.set(e.id, n), n;
	}
	emit(e, t) {
		oc(this.states.get(e), t) || (this.states.set(e, t), this.options.onUpdate(e, t));
	}
	updateDataVersion(e, t) {
		this.dataSignatures.get(e) !== t && (this.dataSignatures.set(e, t), this.dataVersions.set(e, (this.dataVersions.get(e) ?? 0) + 1));
	}
	cacheSignature(e, t) {
		let n = this.options.cache.get(e), r = this.options.cache.get(t);
		return `${n?.signature ?? ""}|${r?.signature ?? ""}`;
	}
	syncFromCache(e, t) {
		let n = this.options.cache, r = ic(e, t), i = ac(e, t), a = n.get(r), o = e.messagesEntity ? n.get(i) : void 0, { timetableTtl: s } = this.getTtl(), c = this.states.get(e.id);
		this.updateDataVersion(e.id, this.cacheSignature(r, i));
		let l = {
			child: e,
			...a ? {
				timetable: a.data,
				timetableUpdatedAt: a.updatedAt
			} : {},
			messages: o?.data ?? [],
			unassignedMessages: c?.unassignedMessages ?? [],
			...o ? { messagesUpdatedAt: o.updatedAt } : {},
			loading: !a,
			refreshing: this.activeRefreshes.has(`${e.id}|${t}`),
			stale: a ? !n.isFresh(a, s) : !1,
			dataVersion: this.dataVersions.get(e.id) ?? 0
		};
		this.emit(e.id, l);
	}
	async refreshChild(e, t, n) {
		let r = this.options.cache, { timetableTtl: i, messagesTtl: a } = this.getTtl(), o = ic(e, t), s = ac(e, t), c = r.get(o), l = e.messagesEntity ? r.get(s) : void 0, u = `${e.id}|${t}`, d = this.retries.get(u), f = this.now(), p = !n && d?.timetable !== void 0 && f < d.timetable.nextAt, m = !n && d?.messages !== void 0 && f < d.messages.nextAt, h = !p && (n || !c || !r.isFresh(c, i) || !!d?.timetable), g = !!e.messagesEntity && !m && (n || !l || !r.isFresh(l, a) || !!d?.messages);
		if (!h && !g) {
			if (p || m) return;
			if (this.weekStart === t) {
				let n = this.states.get(e.id);
				n && (n.loading || n.stale || n.refreshing || n.error) && this.syncFromCache(e, t);
			}
			return;
		}
		if (this.activeRefreshes.has(u)) return;
		let _ = h, v = g;
		this.activeRefreshes.add(u);
		let y = this.ensureState(e), b = {
			...y,
			child: e,
			loading: !y.timetable,
			refreshing: !0
		};
		this.weekStart === t && this.emit(e.id, b);
		let x = +!!_ + +!!v, S = !_, C = {};
		y.error && (C.timetable = y.error), y.messagesError && (C.messages = y.messagesError);
		let w = (i, a) => {
			if (--x, i === "timetable" && (S = !0), this.weekStart !== t) return;
			let d = this.retries.get(u);
			if (a.ok) d && (delete d[i], !d.timetable && !d.messages && this.retries.delete(u)), delete C[i];
			else {
				let e = (n ? 0 : d?.[i]?.attempt ?? 0) + 1, t = d ?? {};
				t[i] = {
					attempt: e,
					nextAt: this.now() + rc(e, this.random)
				}, this.retries.set(u, t), C[i] = a.error;
			}
			let f = r.get(o) ?? c, p = e.messagesEntity ? r.get(s) ?? l : void 0;
			this.updateDataVersion(e.id, this.cacheSignature(o, s));
			let m = this.states.get(e.id) ?? b, h = !!(C.timetable && f || C.messages && p), g = {
				child: e,
				...f ? {
					timetable: f.data,
					timetableUpdatedAt: f.updatedAt
				} : {},
				messages: p?.data ?? [],
				unassignedMessages: m.unassignedMessages,
				...p ? { messagesUpdatedAt: p.updatedAt } : {},
				loading: !f && !S,
				refreshing: x > 0,
				stale: h,
				dataVersion: this.dataVersions.get(e.id) ?? 0
			};
			C.timetable && (g.error = C.timetable), C.messages && (g.messagesError = C.messages), this.emit(e.id, g);
		};
		try {
			let n = I(t, 4), i = _ ? r.dedupe(`fetch-tt|${o}`, async () => {
				let i = us(await this.options.client.fetchTimetable(e.deviceId, t, n), e.id);
				r.set(o, i);
			}).then(() => w("timetable", { ok: !0 }), (e) => w("timetable", {
				ok: !1,
				error: ro(e)
			})) : Promise.resolve(), a = v && e.messagesEntity ? r.dedupe(`fetch-msg|${s}`, async () => {
				let i = ds(await this.options.client.fetchMessages(e.messagesEntity, t, n), e.id, this.timeZone());
				r.set(s, i);
			}).then(() => w("messages", { ok: !0 }), (e) => w("messages", {
				ok: !1,
				error: ro(e)
			})) : Promise.resolve();
			await Promise.all([i, a]);
		} finally {
			this.activeRefreshes.delete(u);
		}
	}
};
function cc(e, t, n, r, i) {
	let a = t?.timetable?.days[n], o = ta(a?.lessons ?? [], t?.messages ?? [], r.examDetection, i), s = o.lessons, c = s.filter((e) => e.kind === "lesson"), l = r.display.showEvents ? s.filter((e) => e.kind === "event") : [], u = c.filter((e) => e.status !== "cancelled"), d = l.filter((e) => e.status !== "cancelled"), f = [...u, ...d].reduce((e, t) => e === void 0 ? t.endMinutes : Math.max(e, t.endMinutes), void 0), p = u.reduce((e, t) => e + t.periodCount, 0), m = c.filter((e) => e.status !== "regular").length, h = {
		child: e,
		date: n,
		lessons: c,
		notices: l,
		unassignedMessages: o.unassignedMessages,
		lessonCount: u.length,
		periodCount: p,
		changeCount: m,
		loading: t?.loading ?? !0,
		stale: t?.stale ?? !1,
		dataVersion: t?.dataVersion ?? 0
	};
	return f !== void 0 && (h.schoolEndMinutes = f), t?.error && (h.error = t.error), t?.timetableUpdatedAt !== void 0 && (h.updatedAt = t.timetableUpdatedAt), a?.holiday && c.length === 0 && l.length === 0 && (h.holiday = a.holiday), h;
}
var lc = .82;
function uc(e, t) {
	return Math.ceil(e / t) * t;
}
function dc(e, t = {}) {
	let n = t.padMinutes ?? 10, r = Math.max(1, t.roundMinutes ?? 15), i = t.defaultStartMinutes ?? 450, a = t.defaultEndMinutes ?? 810, o = t.fixedStartMinutes, s = t.fixedEndMinutes, c = (e, t) => {
		let n = Math.max(0, Math.min(1440, e)), r = Math.max(0, Math.min(1440, t));
		return o !== void 0 && (n = Math.min(n, Math.max(0, Math.min(1440, o)))), s !== void 0 && (r = Math.max(r, Math.max(0, Math.min(1440, s)))), r <= n && (r = Math.min(1440, n + 30)) <= n && (n = Math.max(0, r - 30)), {
			startMinutes: n,
			endMinutes: r
		};
	};
	if (e.length === 0) return o !== void 0 && s !== void 0 ? c(o, s) : c(i, a);
	let l = 1e400, u = -1e400;
	for (let t of e) Number.isFinite(t.startMinutes) && (l = Math.min(l, t.startMinutes)), Number.isFinite(t.endMinutes) && (u = Math.max(u, t.endMinutes));
	if (!Number.isFinite(l) || !Number.isFinite(u)) return c(i, a);
	let d = Math.max(0, function(e, t) {
		return Math.floor(e / t) * t;
	}(l - n, r));
	return c(d, Math.min(1440, Math.max(d + r, uc(u + n, r))));
}
function el(e, t, n = {}) {
	let r = Math.max(1, n.minorStep ?? 15), i = Math.max(r, n.labelStep ?? (e.endMinutes - e.startMinutes <= 270 ? 30 : 60)), a = uc(e.startMinutes, r), o = [];
	for (let n = a; n <= e.endMinutes; n += r) {
		let r = n % i === 0;
		o.push({
			minute: n,
			major: n % 60 == 0 || i === 30 && r,
			label: r,
			top: Math.round((n - e.startMinutes) * t * 100) / 100
		});
	}
	return o;
}
function tl(e) {
	let t = [...e].sort((e, t) => e.startMinutes - t.startMinutes || t.endMinutes - e.endMinutes || e.id.localeCompare(t.id)), n = [], r = 0, i = [], a = -1e400, o = [], s = () => {
		if (i.length === 0) return;
		let e = Math.max(1, o.length);
		r = Math.max(r, e);
		for (let t of i) n.push({
			lesson: t.lesson,
			column: t.column,
			columns: e
		});
		i = [], o.length = 0, a = -1e400;
	};
	for (let e of t) {
		i.length > 0 && e.startMinutes >= a && s();
		let t = o.findIndex((t) => t <= e.startMinutes);
		t === -1 ? (t = o.length, o.push(e.endMinutes)) : o[t] = e.endMinutes, i.push({
			lesson: e,
			column: t
		}), a = Math.max(a, e.endMinutes);
	}
	return s(), n.sort((e, t) => e.lesson.startMinutes - t.lesson.startMinutes || e.column - t.column || e.lesson.id.localeCompare(t.lesson.id)), {
		entries: n,
		maxColumns: r
	};
}
function nl(e, t, n, r, i) {
	let a = Math.max(1, r);
	return {
		top: Math.round((e.startMinutes - t.startMinutes) * n * 100) / 100,
		height: Math.round((e.endMinutes - e.startMinutes) * n * 100) / 100,
		leftPercent: Math.round(i / a * 1e4) / 100,
		widthPercent: Math.round(1 / a * 1e4) / 100
	};
}
function rl(e, t, n, r, i) {
	if (e === t && !(n < r.startMinutes || n > r.endMinutes)) return Math.round((n - r.startMinutes) * i * 100) / 100;
}
function il(e) {
	return `${B(e.startMinutes)}–${B(e.endMinutes)}`;
}
// src/data/day-status.ts
function al(e) {
	let t = 0, n = 0, r = 0, i = 0, a = 0, o = !1, s;
	for (let c of e) {
		let e = c.lessons;
		(e.length > 0 || c.notices.length > 0) && (o = !0), c.error && !c.loading && e.length === 0 && c.notices.length === 0 && (a += 1), !s && c.holiday && (s = c.holiday);
		for (let a of e) a.exam && (t += 1, a.exam.confirmed && (n += 1)), a.status === "cancelled" && (i += 1), a.status !== "regular" && (r += 1);
	}
	return {
		exams: t,
		confirmedExams: n,
		changes: r,
		cancelled: i,
		errors: a,
		hasEntries: o,
		...s ? { holiday: s } : {}
	};
}
function ol(e) {
	return [
		e.subject,
		il(e),
		e.teacher,
		e.room
	].filter(Boolean).join(" · ");
}
function sl(e, t) {
	let n = e.filter((e) => e.kind === "lesson" && e.status !== "cancelled").sort((e, t) => e.startMinutes - t.startMinutes || e.endMinutes - t.endMinutes || e.subject.localeCompare(t.subject, "de"));
	if (n.length === 0) return;
	let r = n.find((e) => e.startMinutes <= t && t < e.endMinutes), i = n.find((e) => e.startMinutes > t);
	if (!r && !i) return;
	let a = r ? `Jetzt: ${r.subject} bis ${B(r.endMinutes)}${i ? ` · danach ${i.subject} ${B(i.startMinutes)}` : ""}` : `Als Nächstes: ${i?.subject ?? ""} ${B(i?.startMinutes ?? 0)}`, o = [];
	return r && o.push(`Jetzt: ${ol(r)}`), i && o.push(`Danach: ${ol(i)}`), {
		...r ? { current: r } : {},
		...i ? { next: i } : {},
		text: a,
		tooltip: o.join("\n")
	};
}
// src/data/cache-manager.ts
var cl = "webuntis-timetable-card:cache:v2", ll = 18144e5, ul = 80;
function dl(e) {
	try {
		return JSON.stringify(e);
	} catch {
		return String(e);
	}
}
var eu = new class {
	constructor(e, t = cl, n = () => Date.now()) {
		this.storage = e, this.storageKey = t, this.now = n, this.entries = /* @__PURE__ */ new Map(), this.inFlight = /* @__PURE__ */ new Map(), this.load();
	}
	get(e) {
		let t = this.entries.get(e);
		if (t) return {
			data: t.data,
			updatedAt: t.updatedAt,
			signature: t.signature
		};
	}
	has(e) {
		return this.entries.has(e);
	}
	set(e, t, n = this.now()) {
		this.pruneEntries();
		let r = dl(t), i = this.entries.get(e), a = !i || i.signature !== r, o = {
			data: t,
			updatedAt: n,
			signature: r
		};
		return this.entries.set(e, o), this.persist(), {
			entry: {
				data: t,
				updatedAt: n,
				signature: r
			},
			changed: a
		};
	}
	prune(e = {}) {
		let t = this.pruneEntries(e);
		return t > 0 && this.persist(), t;
	}
	pruneEntries(e = {}) {
		let t = e.maxAgeMs ?? ll, n = Math.max(1, Math.floor(e.maxEntries ?? ul)), r = this.now(), i = 0;
		for (let [e, n] of [...this.entries.entries()]) r - n.updatedAt > t && (this.entries.delete(e), i += 1);
		if (this.entries.size > n) {
			let e = [...this.entries.entries()].sort((e, t) => e[1].updatedAt - t[1].updatedAt), t = this.entries.size - n;
			for (let n = 0; n < t; n += 1) this.entries.delete(e[n][0]), i += 1;
		}
		return i;
	}
	isFresh(e, t) {
		if (!e) return !1;
		let n = Math.max(0, t) * 1e3;
		return this.now() - e.updatedAt <= n;
	}
	isFreshKey(e, t) {
		return this.isFresh(this.entries.get(e), t);
	}
	delete(e) {
		this.entries.delete(e), this.persist();
	}
	clear() {
		this.entries.clear(), this.inFlight.clear(), this.persist();
	}
	dedupe(e, t) {
		let n = this.inFlight.get(e);
		if (n) return n;
		let r = t().finally(() => {
			this.inFlight.delete(e);
		});
		return this.inFlight.set(e, r), r;
	}
	hasInFlight(e) {
		return this.inFlight.has(e);
	}
	load() {
		if (this.storage) try {
			let e = this.storage.getItem(this.storageKey);
			if (!e) return;
			let t = JSON.parse(e);
			if (!t || typeof t != "object" || !("entries" in t) || typeof t.entries != "object") return;
			let n = t.entries ?? {};
			for (let [e, t] of Object.entries(n)) t && typeof t == "object" && typeof t.updatedAt == "number" && typeof t.signature == "string" && "data" in t && this.entries.set(e, t);
			this.pruneEntries();
		} catch {}
	}
	persist() {
		if (this.storage) try {
			let e = {
				version: 2,
				entries: Object.fromEntries(this.entries.entries())
			};
			this.storage.setItem(this.storageKey, JSON.stringify(e));
		} catch {}
	}
}(function() {
	try {
		if (typeof window < "u" && window.localStorage) return window.localStorage;
	} catch {}
}()), tu = "var(--wtc-info)";
function nu(e, t) {
	let n = t.statusColors, r = e.kind === "event", i = e.status === "cancelled", a = !!e.exam && t.display.showExamIndicators, o = [], s;
	if (r) s = tu, o.push({
		label: "Info",
		color: tu
	});
	else {
		if (s = i ? n.cancelled : a ? n.exam : e.status === "substitution" ? n.substitution : e.status === "modified" ? n.modified : n.regular, e.exam && t.display.showExamIndicators) {
			let t = e.exam;
			o.push({
				label: t.confirmed ? "Prüfung" : "Prüfung?",
				color: n.exam,
				title: t.confirmed ? `Von WebUntis als Prüfung markiert (${t.type})` : `Prüfungsverdacht (${Math.round(t.confidence * 100)} %): ${t.evidence.join(", ") || t.type}`
			});
		}
		if (i) o.push({
			label: "Entfall",
			color: n.cancelled
		});
		else if (e.status === "substitution") {
			let t = [];
			e.changed.subject && t.push("Fach geändert"), e.changed.teacher && t.push("Lehrkraft geändert"), e.changed.room && t.push("Raum geändert"), e.changed.time && t.push("Zeit geändert"), o.push({
				label: "Vertretung",
				color: n.substitution,
				...t.length ? { title: t.join(", ") } : {}
			});
		} else if (e.status === "modified") {
			let t = e.changed.room && !e.changed.subject && !e.changed.teacher, r = [];
			e.changed.time && r.push("Zeit geändert"), e.changed.additional && r.push("Zusatzstunde"), t && r.push("Raum geändert"), r.length === 0 && (e.changed.subject && r.push("Fach geändert"), e.changed.teacher && r.push("Lehrkraft geändert"), e.changed.room && r.push("Raum geändert")), r.length === 0 && (e.rawStatus ?? "").toUpperCase() === "CHANGED" && r.push("Von WebUntis als geändert markiert"), o.push({
				label: t ? "Raumwechsel" : "Geändert",
				color: n.modified,
				...r.length ? { title: r.join(", ") } : {}
			});
		}
	}
	let c = [];
	r || (t.display.showTeacher && (e.teacher || e.originalTeacher) && c.push({
		kind: "teacher",
		...e.teacher ? { current: e.teacher } : {},
		...e.changed.teacher && e.originalTeacher ? { original: e.originalTeacher } : {}
	}), t.display.showRoom && (e.room || e.originalRoom) && c.push({
		kind: "room",
		...e.room ? { current: e.room } : {},
		...e.changed.room && e.originalRoom ? { original: e.originalRoom } : {}
	}));
	let l = !r && e.changed.subject ? e.originalSubject : void 0, u;
	!r && e.infoText && e.infoText !== e.subject && (u = e.infoText);
	let d = il(e), f = c.map((e) => {
		let t = e.current ?? "–";
		return e.original ? `${t} statt ${e.original}` : t;
	}).join(" · "), p = [`${e.subject} · ${d}${e.periodCount ? ` · ${e.periodCount} Std.` : ""}`];
	r && p.push("Hinweis / Veranstaltung (kein Unterricht)");
	for (let e of o) e.title ? p.push(`${e.label}: ${e.title}`) : r || p.push(e.label);
	return l && p.push(`Fach: ${e.subject} statt ${l}`), f && p.push(f), u && p.push(u), r || p.push(`Raw: ${e.rawType ?? "?"} / ${e.rawStatus ?? "?"}`), {
		color: s,
		badges: o,
		meta: c,
		...l ? { originalSubject: l } : {},
		...u ? { detail: u } : {},
		tooltip: p.join("\n"),
		ariaLabel: p.join(", "),
		isEvent: r,
		isCancelled: i,
		isExam: a
	};
}
// src/card/agenda.ts
function ru(e, t, n, r) {
	let i = function(e) {
		return [...e].sort((e, t) => e.startMinutes - t.startMinutes || e.endMinutes - t.endMinutes || e.subject.localeCompare(t.subject, "de") || e.id.localeCompare(t.id));
	}([...e.lessons, ...e.notices]), a = /* @__PURE__ */ new Map();
	[...new Set(i.map((e) => e.startMinutes))].sort((e, t) => e - t).forEach((e, t) => a.set(e, t + 1));
	let o = r ? i.find((e) => e.kind === "lesson" && e.status !== "cancelled" && e.startMinutes > n)?.startMinutes : void 0;
	return i.map((e) => {
		let i = e.kind === "lesson" && e.status !== "cancelled", s = r && i && e.startMinutes <= n && n < e.endMinutes, c = r && i && o !== void 0 && e.startMinutes === o, l = t.display.showLessonNumber ? a.get(e.startMinutes) : void 0;
		return {
			lesson: e,
			presentation: nu(e, t),
			current: s,
			next: c,
			...l === void 0 ? {} : { number: l }
		};
	});
}
// src/card/detail.ts
function iu(e) {
	if (e.kind === "event") return "Hinweis / Veranstaltung";
	switch (e.status) {
		case "cancelled": return "Entfall";
		case "substitution": return "Vertretung";
		case "modified": return "Geändert";
		case "regular": return "Regulär";
		default: return "Unbekannt";
	}
}
function au(e) {
	switch (e) {
		case "webuntis": return "WebUntis";
		case "calendar": return "Kalender";
		default: return "Stichwort-Erkennung";
	}
}
function ou(e) {
	let t = e.subject.trim(), n = /* @__PURE__ */ new Set(), r = [];
	for (let i of [e.infoText, ...e.notes]) {
		let e = (i ?? "").trim();
		e && e !== t && !n.has(e) && (n.add(e), r.push(e));
	}
	return r;
}
function su(e, t) {
	if (e.kind === "event") return [];
	let n = [], r = t.display.showTeacher, i = t.display.showRoom;
	if (e.status === "cancelled" && n.push("Stunde entfällt – kein Unterricht"), e.changed.subject && n.push(e.originalSubject ? `Fach geändert: ${e.subject} statt ${e.originalSubject}` : "Fach geändert"), e.changed.teacher) {
		let t = r && e.originalTeacher ? `${e.teacher ?? "–"} statt ${e.originalTeacher}` : void 0;
		n.push(t ? `Lehrkraft geändert: ${t}` : "Lehrkraft geändert");
	}
	if (e.changed.room) {
		let t = i && e.originalRoom ? `${e.room ?? "–"} statt ${e.originalRoom}` : void 0;
		n.push(t ? `Raum geändert: ${t}` : "Raum geändert");
	}
	return e.changed.time && n.push("Zeit geändert"), e.changed.additional && n.push("Zusatzstunde"), n.length === 0 && e.status === "substitution" && n.push("Als Vertretung eingetragen"), n.length === 0 && e.status === "modified" && (e.rawStatus ?? "").toUpperCase() === "CHANGED" && n.push("Von WebUntis als geändert markiert"), n;
}
function cu(e, t, n) {
	let r = e.kind === "event", i = n.display.showTeacher, a = n.display.showRoom, o = [];
	!r && i && (e.teacher || e.originalTeacher) && o.push({
		key: "teacher",
		label: "Lehrkraft",
		value: e.teacher ?? "–",
		...e.changed.teacher && e.originalTeacher ? { original: e.originalTeacher } : {}
	}), !r && a && (e.room || e.originalRoom) && o.push({
		key: "room",
		label: "Raum",
		value: e.room ?? "–",
		...e.changed.room && e.originalRoom ? { original: e.originalRoom } : {}
	}), o.push({
		key: "status",
		label: "Status",
		value: iu(e)
	});
	let s = e.subjectShort && e.subjectShort !== e.subject ? e.subjectShort : void 0, c = !r && e.changed.subject ? e.originalSubject : void 0, l;
	e.exam && n.display.showExamIndicators && (l = {
		confirmed: e.exam.confirmed,
		type: e.exam.type,
		confidence: Math.round(e.exam.confidence * 100),
		sourceLabel: au(e.exam.source),
		evidence: [...e.exam.evidence]
	});
	let u = [e.rawType, e.rawStatus].filter(Boolean).join(" / "), d = Math.max(0, e.endMinutes - e.startMinutes);
	return {
		timeRange: `${B(e.startMinutes)} – ${B(e.endMinutes)}`,
		durationMinutes: d,
		periodCount: e.periodCount,
		statusLabel: iu(e),
		...s ? { subjectShort: s } : {},
		...c ? { originalSubject: c } : {},
		fields: o,
		badges: t.badges.map((e) => ({ ...e })),
		changes: su(e, n),
		notes: ou(e),
		...l ? { exam: l } : {},
		...u ? { rawInfo: u } : {}
	};
}
// src/card/helpers.ts
function lu(e) {
	let t = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(e.trim());
	if (!t) return;
	let n = t[1];
	return n.length === 3 && (n = n.split("").map((e) => e + e).join("")), {
		r: parseInt(n.slice(0, 2), 16),
		g: parseInt(n.slice(2, 4), 16),
		b: parseInt(n.slice(4, 6), 16)
	};
}
function uu(e) {
	let t = e / 255;
	return t <= .03928 ? t / 12.92 : ((t + .055) / 1.055) ** 2.4;
}
function du(e) {
	return function(e) {
		let t = lu(e);
		return t ? .2126 * uu(t.r) + .7152 * uu(t.g) + .0722 * uu(t.b) : 0;
	}(e) > .179 ? "#071018" : "#ffffff";
}
function ed(e, t) {
	let n = (e ?? "").trim();
	return n && (/^(https?:)?\/\//i.test(n) || /^data:image\//i.test(n) || /^\/local\//i.test(n) || /^\/api\//i.test(n)) ? {
		image: n,
		text: t.slice(0, 1).toUpperCase()
	} : n ? { text: n } : { text: t.trim().split(/\s+/).slice(0, 2).map((e) => e.slice(0, 1).toUpperCase()).join("") || "?" };
}
function td(e) {
	return String(e).padStart(2, "0");
}
function nd(e, t, n) {
	let r = cr(new Date(e), n), i = `${td(r.hour)}:${td(r.minute)}`;
	if (r.date === t) return i;
	let [, a, o] = r.date.split("-");
	return `${o}.${a}. ${i}`;
}
function rd(e, t) {
	let n = cr(new Date(e), t), [r, i, a] = n.date.split("-");
	return `${a}.${i}.${r} ${td(n.hour)}:${td(n.minute)}`;
}
// src/card/icons.ts
var id = {
	chevronLeft: "M15.41,16.58L10.83,12L15.41,7.41L14,6L8,12L14,18L15.41,16.58Z",
	chevronRight: "M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z",
	refresh: "M17.65,6.35C16.2,4.9 14.21,4 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20C15.73,20 18.84,17.45 19.73,14H17.65C16.83,16.33 14.61,18 12,18A6,6 0 0,1 6,12A6,6 0 0,1 12,6C13.66,6 15.14,6.69 16.22,7.78L13,11H20V4L17.65,6.35Z",
	clock: "M12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22C6.47,22 2,17.5 2,12A10,10 0 0,1 12,2M12.5,7V12.25L17,14.92L16.25,16.15L11,13V7H12.5Z",
	clockAlert: "M12,2C6.5,2 2,6.5 2,12C2,17.5 6.5,22 12,22C17.5,22 22,17.5 22,12C22,6.5 17.5,2 12,2M12,20C7.6,20 4,16.4 4,12C4,7.6 7.6,4 12,4C16.4,4 20,7.6 20,12C20,16.4 16.4,20 12,20M12.5,7H11V13L15.2,15.5L15.9,14.4L12.5,12.4V7M13,1H11V3H13V1Z",
	swap: "M21,9L17,5V8H10V10H17V13M7,11L3,15L7,19V16H14V14H7V11Z",
	book: "M18,2A2,2 0 0,1 20,4V20A2,2 0 0,1 18,22H6A2,2 0 0,1 4,20V4A2,2 0 0,1 6,2H18M6,4V20H18V4H6M8,6H16V8H8V6M8,10H16V12H8V10M8,14H13V16H8V14Z",
	alert: "M11,15H13V17H11V15M11,7H13V13H11V7M12,2C6.47,2 2,6.5 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20Z",
	calendar: "M19,19H5V8H19M16,1V3H8V1H6V3H5C3.89,3 3,3.89 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5A2,2 0 0,0 19,3H18V1M17,12H12V17H17V12Z",
	list: "M3,5H21V7H3V5M3,11H21V13H3V11M3,17H21V19H3V17Z",
	arrowUp: "M7,15L12,10L17,15H7Z",
	arrowDown: "M7,9L12,14L17,9H7Z",
	plus: "M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z",
	close: "M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z",
	information: "M11,9H13V7H11M12,20C7.59,20 4,16.41 4,12C4,7.59 7.59,4 12,4C16.41,4 20,7.59 20,12C20,16.41 16.41,20 12,20M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M11,17H13V11H11V17Z",
	user: "M12,4A4,4 0 0,1 16,8A4,4 0 0,1 12,12A4,4 0 0,1 8,8A4,4 0 0,1 12,4M12,14C16.42,14 20,15.79 20,18V20H4V18C4,15.79 7.58,14 12,14Z"
};
function Z(e, t = 16) {
	return ot`<svg viewBox="0 0 24 24" width=${t} height=${t} aria-hidden="true" focusable="false"><path fill="currentColor" d=${id[e]}></path></svg>`;
}
// src/card/styles.ts
var ad = o`
  :host {
    display: block;
    --wtc-axis-w: 50px;
    --wtc-col-min: 226px;
    --wtc-grid: 1fr;
  }

  * {
    box-sizing: border-box;
  }

  .wtc {
    --wtc-font: "Roboto", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    --wtc-tint: #ffffff;
    --wtc-bg: #0a0e13;
    --wtc-head: #0e141b;
    --wtc-col: #0c1118;
    --wtc-surface: #141b24;
    --wtc-block-bg: #17202b;
    --wtc-event-bg: #101821;
    --wtc-border: #2c3846;
    --wtc-border-strong: #465668;
    --wtc-border-soft: #1f2a35;
    --wtc-grid-line: rgba(255, 255, 255, 0.065);
    --wtc-grid-line-major: rgba(255, 255, 255, 0.13);
    --wtc-text: #f2f6fa;
    --wtc-text-2: #c3cedb;
    --wtc-muted: #8c9aab;
    --wtc-hover: rgba(255, 255, 255, 0.08);
    --wtc-warn: #f6b73c;
    --wtc-danger: #ff738a;
    --wtc-danger-bg: #2a1219;
    --wtc-info: #7fa9dc;
    --wtc-shadow: 0 14px 36px rgba(0, 0, 0, 0.42);
    --wtc-now: #ffffff;
    --wtc-nowline: #ff5a5f;
    --wtc-nowline-contrast: #ffffff;

    font-family: var(--wtc-font);
    color: var(--wtc-text);
    background: var(--wtc-bg);
    border: 1px solid var(--wtc-border);
    border-radius: 18px;
    box-shadow: var(--wtc-shadow);
    overflow: clip;
    line-height: 1.35;
    -webkit-font-smoothing: antialiased;
    text-rendering: optimizeLegibility;
  }

  .wtc.theme-dark:not(.hc) {
    --wtc-bg: #0d1218;
    --wtc-head: #111820;
    --wtc-col: #0f151c;
    --wtc-surface: #18202a;
    --wtc-block-bg: #1b2532;
    --wtc-event-bg: #131c26;
    --wtc-border: #27323f;
    --wtc-border-strong: #3d4c5e;
    --wtc-border-soft: #1d2732;
    --wtc-grid-line: rgba(255, 255, 255, 0.05);
    --wtc-grid-line-major: rgba(255, 255, 255, 0.1);
    --wtc-text: #edf2f7;
    --wtc-text-2: #b8c4d2;
    --wtc-muted: #7f8ea0;
    --wtc-danger: #ff6b84;
    --wtc-nowline: #ff7a7f;
  }

  .wtc.theme-light {
    --wtc-tint: #000000;
    --wtc-bg: #eef2f6;
    --wtc-head: #ffffff;
    --wtc-col: #f7f9fb;
    --wtc-surface: #ffffff;
    --wtc-block-bg: #ffffff;
    --wtc-event-bg: #eef2f7;
    --wtc-border: #c7d2dd;
    --wtc-border-strong: #95a5b6;
    --wtc-border-soft: #dde5ec;
    --wtc-grid-line: rgba(15, 30, 45, 0.06);
    --wtc-grid-line-major: rgba(15, 30, 45, 0.13);
    --wtc-text: #111a23;
    --wtc-text-2: #35434f;
    --wtc-muted: #5c6a79;
    --wtc-hover: rgba(15, 30, 45, 0.06);
    --wtc-warn: #96590a;
    --wtc-danger: #b0123a;
    --wtc-danger-bg: #fbe7ec;
    --wtc-info: #2f6398;
    --wtc-shadow: 0 10px 26px rgba(30, 45, 60, 0.14);
    --wtc-nowline: #d92d3a;
  }

  .wtc.theme-light.hc {
    --wtc-bg: #e9eef3;
    --wtc-col: #f3f6f9;
    --wtc-border: #9fadbc;
    --wtc-border-strong: #6f8092;
    --wtc-border-soft: #c9d3dd;
    --wtc-text: #000000;
    --wtc-text-2: #1f2b36;
    --wtc-muted: #485564;
    --wtc-grid-line: rgba(15, 30, 45, 0.09);
    --wtc-grid-line-major: rgba(15, 30, 45, 0.18);
  }

  .wtc.compact {
    --wtc-col-min: 208px;
  }

  /* ---------- Header ---------- */

  .wtc-sr {
    position: absolute;
    width: 1px;
    height: 1px;
    margin: -1px;
    padding: 0;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
    border: 0;
  }

  .wtc-offline {
    display: flex;
    align-items: center;
    gap: 7px;
    margin: 0 14px 10px;
    padding: 7px 10px;
    border-radius: 9px;
    border: 1px solid color-mix(in srgb, var(--wtc-warn) 45%, transparent);
    background: color-mix(in srgb, var(--wtc-warn) 12%, transparent);
    color: color-mix(in srgb, var(--wtc-warn) 72%, var(--wtc-text));
    font-size: 11.5px;
    font-weight: 600;
    line-height: 1.35;
  }

  .wtc-offline svg {
    width: 14px;
    height: 14px;
    flex: 0 0 auto;
  }

  .wtc-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px 18px;
    flex-wrap: wrap;
    padding: 15px 18px 8px;
  }

  .wtc-title-wrap {
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .wtc-title {
    margin: 0;
    font-size: 19px;
    line-height: 1.25;
    font-weight: 750;
    letter-spacing: -0.015em;
    color: var(--wtc-text);
  }

  .wtc-sub {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;
    font-size: 12.5px;
    font-weight: 550;
    color: var(--wtc-muted);
    font-variant-numeric: tabular-nums;
  }

  .wtc-sub svg {
    width: 14px;
    height: 14px;
    flex: 0 0 auto;
  }

  .wtc-sub .wtc-sub-sep {
    opacity: 0.55;
  }

  .wtc-controls {
    display: flex;
    align-items: center;
    gap: 6px;
    margin-left: auto;
  }

  .wtc-btn {
    appearance: none;
    border: 1px solid var(--wtc-border);
    background: var(--wtc-surface);
    color: var(--wtc-text-2);
    height: 34px;
    padding: 0 11px;
    border-radius: 10px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    font: inherit;
    font-size: 12.5px;
    font-weight: 650;
    line-height: 1;
    cursor: pointer;
    transition:
      background 0.15s ease,
      border-color 0.15s ease,
      color 0.15s ease;
  }

  .wtc-btn:hover {
    background: var(--wtc-hover);
    border-color: var(--wtc-border-strong);
    color: var(--wtc-text);
  }

  .wtc-btn:disabled {
    opacity: 0.45;
    cursor: default;
  }

  .wtc-btn.icon-only {
    width: 34px;
    padding: 0;
  }

  .wtc-btn svg {
    width: 18px;
    height: 18px;
    flex: 0 0 auto;
  }

  .wtc-btn.today-btn {
    padding: 0 12px;
  }

  .wtc-btn.refresh-btn {
    margin-left: 4px;
    color: var(--wtc-text);
    border-color: color-mix(in srgb, var(--wtc-accent) 45%, var(--wtc-border));
    background: color-mix(in srgb, var(--wtc-accent) 14%, var(--wtc-surface));
  }

  .wtc-btn.refresh-btn:hover {
    background: color-mix(in srgb, var(--wtc-accent) 24%, var(--wtc-surface));
  }

  .wtc-btn.refresh-btn.spinning svg {
    animation: wtc-spin 0.9s linear infinite;
  }

  .wtc button:focus-visible {
    outline: 2px solid var(--wtc-accent);
    outline-offset: 2px;
  }

  /* ---------- Day tabs ---------- */

  .wtc-days {
    position: sticky;
    top: 0;
    z-index: 8;
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 6px;
    padding: 4px 18px 12px;
    background: color-mix(in srgb, var(--wtc-bg) 92%, transparent);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
  }

  .wtc-day {
    position: relative;
    appearance: none;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 1px;
    min-width: 0;
    padding: 7px 4px 8px;
    border-radius: 11px;
    border: 1px solid transparent;
    background: transparent;
    color: var(--wtc-text-2);
    font: inherit;
    cursor: pointer;
    transition:
      background 0.15s ease,
      border-color 0.15s ease,
      color 0.15s ease;
  }

  .wtc-day:hover {
    background: var(--wtc-hover);
  }

  .wtc-day .d-name {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 10.5px;
    font-weight: 700;
    letter-spacing: 0.07em;
    text-transform: uppercase;
    color: var(--wtc-muted);
    line-height: 1.3;
  }

  .wtc-day .d-today {
    font-size: 9px;
    font-weight: 800;
    letter-spacing: 0.05em;
    padding: 0 4px;
    border-radius: 4px;
    background: color-mix(in srgb, var(--wtc-accent) 26%, transparent);
    color: color-mix(in srgb, var(--wtc-accent) 50%, var(--wtc-tint));
    line-height: 1.45;
  }

  .wtc-day .d-date {
    font-size: 14px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    line-height: 1.25;
  }

  .wtc-day.selected {
    background: color-mix(in srgb, var(--wtc-accent) 15%, var(--wtc-surface));
    border-color: color-mix(in srgb, var(--wtc-accent) 52%, var(--wtc-border));
    box-shadow: inset 0 -2px 0 var(--wtc-accent);
    color: var(--wtc-text);
  }

  .wtc-day.selected .d-name {
    color: var(--wtc-text-2);
  }

  .wtc-day .d-dots {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 3px;
    height: 5px;
    margin-top: 2px;
  }

  .wtc-day .d-dot {
    width: 5px;
    height: 5px;
    border-radius: 50%;
    background: var(--wtc-muted);
    flex: 0 0 auto;
  }

  .wtc-day .d-dot.exam {
    background: var(--wtc-status-exam);
  }

  .wtc-day .d-dot.exam.suspected {
    background: transparent;
    box-shadow: inset 0 0 0 1.5px var(--wtc-status-exam);
  }

  .wtc-day .d-dot.change {
    background: var(--wtc-status-modified);
  }

  .wtc-day .d-dot.holiday {
    background: var(--wtc-info);
  }

  .wtc-day .d-dot.error {
    background: var(--wtc-danger);
  }

  /* ---------- Board / scroller ---------- */

  .wtc-board {
    padding: 0 14px 12px;
  }

  .wtc-scroller {
    overflow-x: auto;
    overflow-y: hidden;
    border: 1px solid var(--wtc-border);
    border-radius: 14px;
    background: var(--wtc-col);
    overscroll-behavior-x: contain;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: thin;
    scrollbar-color: var(--wtc-border-strong) transparent;
  }

  .wtc-scroller::-webkit-scrollbar {
    height: 8px;
  }

  .wtc-scroller::-webkit-scrollbar-thumb {
    background: var(--wtc-border-strong);
    border-radius: 8px;
  }

  .wtc-scroller::-webkit-scrollbar-track {
    background: transparent;
  }

  .wtc-canvas {
    width: 100%;
    min-width: calc(var(--wtc-axis-w) + var(--wtc-cols, 1) * var(--wtc-col-min));
  }

  .wtc-row {
    display: grid;
    grid-template-columns: var(--wtc-axis-w) repeat(var(--wtc-cols, 1), minmax(0, 1fr));
  }

  .wtc-corner {
    position: sticky;
    left: 0;
    z-index: 6;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--wtc-head);
    border-right: 1px solid var(--wtc-border);
    border-bottom: 1px solid var(--wtc-border);
    color: var(--wtc-muted);
    font-size: 9.5px;
    font-weight: 750;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    padding-top: 3px;
  }

  .wtc-childhead {
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 9px 12px 8px;
    background: var(--wtc-head);
    border-bottom: 1px solid var(--wtc-border);
    border-left: 1px solid var(--wtc-border-soft);
    border-top: 3px solid var(--child-accent, var(--wtc-accent));
    padding-top: 7px;
  }

  .wtc-childhead.first {
    border-left-color: transparent;
  }

  .ch-top {
    display: flex;
    align-items: center;
    gap: 9px;
    min-width: 0;
  }

  .ch-avatar {
    width: 34px;
    height: 34px;
    flex: 0 0 auto;
    border-radius: 50%;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 13px;
    font-weight: 800;
    letter-spacing: 0.01em;
    color: var(--child-accent-contrast, #071018);
    background: var(--child-accent, var(--wtc-accent));
    border: 1px solid color-mix(in srgb, var(--child-accent, var(--wtc-accent)) 65%, #ffffff);
  }

  .ch-avatar img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }

  .ch-id {
    min-width: 0;
    flex: 1 1 auto;
    display: flex;
    flex-direction: column;
    gap: 1px;
  }

  .ch-name {
    font-size: 15.5px;
    font-weight: 750;
    letter-spacing: -0.01em;
    line-height: 1.25;
    color: var(--wtc-text);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .ch-sub {
    display: flex;
    align-items: center;
    gap: 5px;
    font-size: 12px;
    font-weight: 550;
    color: var(--wtc-text-2);
    line-height: 1.3;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    font-variant-numeric: tabular-nums;
  }

  .ch-sub svg {
    width: 13px;
    height: 13px;
    flex: 0 0 auto;
    color: var(--wtc-muted);
  }

  .ch-sub.muted {
    color: var(--wtc-muted);
  }

  .ch-sub.live {
    color: var(--wtc-text-2);
    font-weight: 600;
  }

  .ch-sub .live-text {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .live-dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    flex: 0 0 auto;
    background: var(--wtc-nowline);
    box-shadow: 0 0 0 3px color-mix(in srgb, var(--wtc-nowline) 22%, transparent);
    animation: wtc-pulse 2s ease-in-out infinite;
  }

  .ch-exam {
    flex: 0 0 auto;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 3px 8px;
    border-radius: 999px;
    font-size: 10.5px;
    font-weight: 750;
    letter-spacing: 0.01em;
    white-space: nowrap;
    color: color-mix(in srgb, var(--wtc-status-exam) 45%, var(--wtc-tint));
    background: color-mix(in srgb, var(--wtc-status-exam) 15%, transparent);
    border: 1px solid color-mix(in srgb, var(--wtc-status-exam) 48%, transparent);
  }

  .ch-exam.suspected {
    border-style: dashed;
    background: transparent;
  }

  .ch-meta {
    display: flex;
    align-items: center;
    gap: 5px 6px;
    min-height: 21px;
    min-width: 0;
    flex-wrap: wrap;
  }

  .chip {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    height: 21px;
    padding: 0 7px;
    border-radius: 999px;
    border: 1px solid var(--wtc-border-soft);
    background: var(--wtc-surface);
    color: var(--wtc-text-2);
    font-size: 11px;
    font-weight: 650;
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
  }

  .chip svg {
    width: 12px;
    height: 12px;
    flex: 0 0 auto;
    opacity: 0.8;
  }

  .chip.changes {
    color: color-mix(in srgb, var(--wtc-warn) 70%, var(--wtc-text));
    border-color: color-mix(in srgb, var(--wtc-warn) 35%, var(--wtc-border-soft));
    background: color-mix(in srgb, var(--wtc-warn) 10%, transparent);
  }

  .chip.unassigned {
    color: color-mix(in srgb, var(--wtc-danger) 68%, var(--wtc-text));
    border-color: color-mix(in srgb, var(--wtc-danger) 38%, var(--wtc-border-soft));
    border-style: dashed;
    background: color-mix(in srgb, var(--wtc-danger) 9%, transparent);
  }

  .ch-sync {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    margin-left: auto;
    min-width: 0;
    font-size: 10.5px;
    font-weight: 550;
    color: var(--wtc-muted);
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
  }

  .sync-stale {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    height: 19px;
    padding: 0 6px;
    border-radius: 999px;
    color: var(--wtc-warn);
    background: color-mix(in srgb, var(--wtc-warn) 14%, transparent);
    border: 1px solid color-mix(in srgb, var(--wtc-warn) 45%, transparent);
    font-size: 10px;
    font-weight: 750;
    white-space: nowrap;
  }

  .sync-stale svg {
    width: 11px;
    height: 11px;
  }

  .mini-retry {
    appearance: none;
    border: 1px solid var(--wtc-border);
    background: var(--wtc-surface);
    color: var(--wtc-text-2);
    width: 21px;
    height: 21px;
    padding: 0;
    border-radius: 6px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    flex: 0 0 auto;
  }

  .mini-retry:hover {
    color: var(--wtc-text);
    border-color: var(--wtc-border-strong);
    background: var(--wtc-hover);
  }

  .mini-retry svg {
    width: 13px;
    height: 13px;
  }

  /* ---------- Body / axis ---------- */

  .wtc-body {
    position: relative;
    background: var(--wtc-col);
  }

  .wtc-axis {
    position: sticky;
    left: 0;
    z-index: 5;
    height: 100%;
    background: var(--wtc-col);
    border-right: 1px solid var(--wtc-border);
  }

  .wtc-axis::after {
    content: "";
    position: absolute;
    top: 0;
    bottom: 0;
    right: -9px;
    width: 9px;
    pointer-events: none;
    background: linear-gradient(to right, rgba(0, 0, 0, 0.22), transparent);
    opacity: 0.55;
  }

  .wtc.theme-light .wtc-axis::after {
    background: linear-gradient(to right, rgba(20, 35, 50, 0.12), transparent);
  }

  .wtc-tick {
    position: absolute;
    right: 8px;
    transform: translateY(-50%);
    font-size: 10px;
    font-weight: 650;
    color: var(--wtc-muted);
    font-variant-numeric: tabular-nums;
    letter-spacing: 0.01em;
    white-space: nowrap;
    line-height: 1;
  }

  .wtc-now-tag {
    position: absolute;
    left: 4px;
    right: 4px;
    transform: translateY(-50%);
    z-index: 7;
    text-align: center;
    padding: 2px 0 2px;
    border-radius: 6px;
    background: var(--wtc-nowline);
    color: var(--wtc-nowline-contrast, #ffffff);
    font-size: 9.5px;
    font-weight: 800;
    line-height: 1.2;
    font-variant-numeric: tabular-nums;
    box-shadow: 0 0 0 2px var(--wtc-col);
  }

  .wtc-lines {
    position: absolute;
    top: 0;
    bottom: 0;
    left: var(--wtc-axis-w);
    right: 0;
    z-index: 1;
    pointer-events: none;
  }

  .wtc-line {
    position: absolute;
    left: 0;
    right: 0;
    height: 0;
    border-top: 1px solid var(--wtc-grid-line);
  }

  .wtc-line.major {
    border-top-color: var(--wtc-grid-line-major);
  }

  .wtc-col {
    position: relative;
    z-index: 2;
    height: 100%;
    min-width: 0;
    border-left: 1px solid var(--wtc-border-soft);
  }

  .wtc-col.first {
    border-left-color: transparent;
  }

  .wtc-nowline {
    position: absolute;
    left: var(--wtc-axis-w);
    right: 0;
    height: 0;
    z-index: 4;
    border-top: 2px solid var(--wtc-nowline);
    pointer-events: none;
    box-shadow: 0 0 10px color-mix(in srgb, var(--wtc-nowline) 55%, transparent);
  }

  .wtc-nowline::before {
    content: "";
    position: absolute;
    left: -4px;
    top: -5px;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--wtc-nowline);
    box-shadow: 0 0 0 2px var(--wtc-col);
  }

  /* ---------- Lesson blocks ---------- */

  .wtc-block {
    position: absolute;
    z-index: 2;
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: 1px;
    margin: 0;
    padding: 4px 6px 4px 7px;
    appearance: none;
    font: inherit;
    line-height: inherit;
    text-align: left;
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
    border-radius: 7px;
    overflow: hidden;
    background: color-mix(in srgb, var(--c) 17%, var(--wtc-block-bg));
    border: 1px solid color-mix(in srgb, var(--c) 36%, transparent);
    border-left: 3px solid var(--c);
    color: var(--wtc-text);
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.18);
    transition:
      filter 0.12s ease,
      box-shadow 0.12s ease;
  }

  .wtc-block:hover {
    filter: brightness(1.07);
    z-index: 3;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.25);
  }

  .wtc-block:active {
    filter: brightness(0.95);
  }

  .wtc-block:focus-visible,
  .wtc-agenda-item:focus-visible {
    outline: 2px solid var(--wtc-accent);
    outline-offset: 2px;
    z-index: 6;
  }

  .wtc.theme-light .wtc-block {
    box-shadow: 0 1px 2px rgba(20, 40, 60, 0.08);
  }

  .wtc-block.is-exam:not(.is-cancelled) {
    border-color: color-mix(in srgb, var(--c) 62%, transparent);
    box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--c) 22%, transparent);
  }

  .wtc-block.is-current:not(.is-event):not(.is-cancelled) {
    border-color: color-mix(in srgb, var(--wtc-nowline) 55%, var(--wtc-border));
    box-shadow:
      0 0 0 1px color-mix(in srgb, var(--wtc-nowline) 32%, transparent),
      0 4px 14px color-mix(in srgb, var(--wtc-nowline) 18%, transparent);
  }

  .wtc-block.is-current:not(.is-event):not(.is-cancelled)::after {
    content: "";
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 2px;
    pointer-events: none;
    background: linear-gradient(
      90deg,
      var(--wtc-nowline) 0 var(--wtc-progress, 0%),
      transparent var(--wtc-progress, 0%) 100%
    );
  }

  .wtc-block.is-cancelled .blk-subject {
    text-decoration: line-through;
    text-decoration-thickness: 1.5px;
    text-decoration-color: color-mix(in srgb, var(--wtc-status-cancelled) 65%, var(--wtc-text));
    color: var(--wtc-text-2);
  }

  .wtc-block.is-event {
    background: var(--wtc-event-bg);
    border: 1px dashed var(--wtc-border-strong);
    border-left: 3px solid var(--wtc-info);
    box-shadow: none;
  }

  .blk-row1 {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 6px;
    min-width: 0;
    flex: 0 0 auto;
  }

  .blk-subject {
    flex: 1 1 auto;
    min-width: 0;
    font-size: 12.5px;
    font-weight: 750;
    line-height: 1.22;
    letter-spacing: -0.005em;
    color: var(--wtc-text);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .wtc-block.is-event .blk-subject {
    font-weight: 650;
    color: var(--wtc-text);
  }

  .blk-time {
    flex: 0 0 auto;
    font-size: 10px;
    font-weight: 650;
    line-height: 1.3;
    color: var(--wtc-text-2);
    font-variant-numeric: tabular-nums;
    letter-spacing: 0.005em;
    white-space: nowrap;
  }

  .blk-row2 {
    display: flex;
    align-items: center;
    gap: 3px 5px;
    min-width: 0;
    flex: 0 0 auto;
    overflow: hidden;
  }

  .blk-badges {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    flex: 0 0 auto;
  }

  .blk-badge {
    flex: 0 0 auto;
    display: inline-flex;
    align-items: center;
    padding: 0 4px;
    height: 14px;
    border-radius: 4px;
    font-size: 8.5px;
    font-weight: 800;
    letter-spacing: 0.045em;
    text-transform: uppercase;
    white-space: nowrap;
    line-height: 1;
    color: color-mix(in srgb, var(--bc) 58%, var(--wtc-tint));
    background: color-mix(in srgb, var(--bc) 22%, transparent);
    border: 1px solid color-mix(in srgb, var(--bc) 46%, transparent);
  }

  .blk-meta {
    display: flex;
    align-items: center;
    gap: 3px;
    min-width: 0;
    flex: 0 1 auto;
    overflow: hidden;
    font-size: 10.5px;
    font-weight: 500;
    line-height: 1.3;
    color: var(--wtc-text-2);
    white-space: nowrap;
  }

  .meta-part {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    flex: 0 1 auto;
  }

  .meta-sep {
    flex: 0 0 auto;
    opacity: 0.6;
  }

  .meta-old {
    color: var(--wtc-muted);
  }

  .meta-old s {
    text-decoration-thickness: 1px;
  }

  .blk-row3 {
    display: flex;
    flex-direction: column;
    gap: 0;
    min-width: 0;
    flex: 0 0 auto;
  }

  .blk-orig {
    font-size: 10.5px;
    line-height: 1.3;
    color: var(--wtc-muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .blk-orig s {
    text-decoration-thickness: 1px;
  }

  .blk-detail {
    font-size: 10.5px;
    line-height: 1.32;
    color: var(--wtc-text-2);
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
    overflow-wrap: anywhere;
  }

  /* ---------- Empty, error, loading states ---------- */

  .wtc-col-state {
    position: absolute;
    inset: 0;
    z-index: 2;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 3px;
    padding: 12px 14px;
    text-align: center;
    color: var(--wtc-muted);
  }

  .wtc-col-state .state-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 30px;
    height: 30px;
    margin-bottom: 3px;
    border-radius: 50%;
    background: var(--wtc-surface);
    border: 1px solid var(--wtc-border-soft);
    color: var(--wtc-muted);
  }

  .wtc-col-state .state-icon svg {
    width: 16px;
    height: 16px;
  }

  .wtc-col-state .state-big {
    font-size: 12.5px;
    font-weight: 700;
    color: var(--wtc-text-2);
    line-height: 1.35;
  }

  .wtc-col-state .state-small {
    font-size: 11.5px;
    line-height: 1.4;
    max-width: 220px;
    overflow-wrap: anywhere;
  }

  .wtc-col-state.error .state-icon {
    color: var(--wtc-danger);
    background: var(--wtc-danger-bg);
    border-color: color-mix(in srgb, var(--wtc-danger) 40%, transparent);
  }

  .wtc-col-state.error .state-big {
    color: var(--wtc-danger);
  }

  .wtc-col-state .state-action {
    appearance: none;
    margin-top: 5px;
    border: 1px solid var(--wtc-border-strong);
    background: var(--wtc-surface);
    color: var(--wtc-text);
    border-radius: 8px;
    padding: 5px 10px;
    font: inherit;
    font-size: 11.5px;
    font-weight: 650;
    cursor: pointer;
  }

  .wtc-col-state .state-action:hover {
    background: var(--wtc-hover);
  }

  .wtc-skel {
    position: absolute;
    left: 8px;
    right: 8px;
    border-radius: 7px;
    background: linear-gradient(
      90deg,
      var(--wtc-block-bg) 20%,
      color-mix(in srgb, var(--wtc-block-bg) 72%, var(--wtc-text)) 48%,
      var(--wtc-block-bg) 76%
    );
    background-size: 220% 100%;
    animation: wtc-shimmer 1.5s linear infinite;
    opacity: 0.55;
    z-index: 2;
  }

  .wtc-skel.small {
    opacity: 0.38;
  }

  /* ---------- Legend / footer ---------- */

  .wtc-legend {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px 14px;
    padding: 9px 20px 13px;
    font-size: 11px;
    font-weight: 600;
    color: var(--wtc-muted);
  }

  .wtc-legend .lg-item {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    white-space: nowrap;
  }

  .wtc-legend .lg-dot {
    width: 8px;
    height: 8px;
    border-radius: 2px;
    background: var(--dot);
    flex: 0 0 auto;
  }

  /* ---------- Setup hint ---------- */

  .wtc-setup {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 6px;
    margin: 4px 16px 18px;
    padding: 26px 20px;
    border: 1px dashed var(--wtc-border-strong);
    border-radius: 14px;
    background: var(--wtc-col);
  }

  .wtc-setup .setup-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    border-radius: 12px;
    background: color-mix(in srgb, var(--wtc-accent) 16%, var(--wtc-surface));
    color: var(--wtc-accent);
    border: 1px solid color-mix(in srgb, var(--wtc-accent) 40%, transparent);
  }

  .wtc-setup .setup-title {
    font-size: 15px;
    font-weight: 750;
    color: var(--wtc-text);
  }

  .wtc-setup p {
    margin: 0;
    max-width: 460px;
    font-size: 12.5px;
    line-height: 1.5;
    color: var(--wtc-text-2);
  }

  /* ---------- Agenda / list view (narrow screens or manual toggle) ---------- */

  .wtc-agenda {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));
    gap: 12px;
    padding: 0 14px 12px;
  }

  .wtc-agenda-panel {
    min-width: 0;
    display: flex;
    flex-direction: column;
    border: 1px solid var(--wtc-border);
    border-radius: 14px;
    background: var(--wtc-col);
    overflow: hidden;
  }

  .wtc-agenda-panel .wtc-childhead {
    border-left: none;
    border-radius: 0;
  }

  .wtc-agenda-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 10px;
  }

  .wtc-agenda-item {
    display: grid;
    grid-template-columns: 48px minmax(0, 1fr);
    gap: 9px;
    align-items: stretch;
    width: 100%;
    margin: 0;
    padding: 8px 9px 8px 8px;
    appearance: none;
    font: inherit;
    line-height: inherit;
    text-align: left;
    color: var(--wtc-text);
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
    border-radius: 10px;
    border: 1px solid color-mix(in srgb, var(--c) 34%, transparent);
    border-left: 3px solid var(--c);
    background: color-mix(in srgb, var(--c) 13%, var(--wtc-block-bg));
    min-width: 0;
    transition:
      filter 0.12s ease,
      box-shadow 0.12s ease;
  }

  .wtc-agenda-item:hover {
    filter: brightness(1.05);
  }

  .wtc-agenda-item:active {
    filter: brightness(0.95);
  }

  .wtc-agenda-item.is-event {
    background: var(--wtc-event-bg);
    border: 1px dashed var(--wtc-border-strong);
    border-left: 3px solid var(--wtc-info);
  }

  .wtc-agenda-item.is-exam:not(.is-cancelled) {
    border-color: color-mix(in srgb, var(--c) 60%, transparent);
    border-left-color: var(--c);
  }

  .wtc-agenda-item.is-current:not(.is-event):not(.is-cancelled) {
    border-color: color-mix(in srgb, var(--wtc-nowline) 52%, var(--wtc-border));
    border-left-color: var(--wtc-nowline);
    box-shadow:
      0 0 0 1px color-mix(in srgb, var(--wtc-nowline) 26%, transparent),
      0 3px 12px color-mix(in srgb, var(--wtc-nowline) 14%, transparent);
  }

  .wtc-agenda-item.is-next {
    border-style: dashed;
  }

  .wtc-agenda-item.is-cancelled {
    background: color-mix(in srgb, var(--c) 8%, var(--wtc-block-bg));
  }

  .ag-time {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    justify-content: center;
    gap: 1px;
    font-variant-numeric: tabular-nums;
    line-height: 1.25;
    padding-right: 7px;
    border-right: 1px solid var(--wtc-border-soft);
  }

  .ag-start {
    font-size: 14px;
    font-weight: 750;
    color: var(--wtc-text);
  }

  .ag-end {
    font-size: 10.5px;
    font-weight: 600;
    color: var(--wtc-muted);
  }

  .ag-body {
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .ag-top {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 3px 6px;
    min-width: 0;
  }

  .ag-subject {
    flex: 1 1 auto;
    min-width: 0;
    font-size: 13.5px;
    font-weight: 750;
    line-height: 1.28;
    color: var(--wtc-text);
    overflow-wrap: anywhere;
  }

  .wtc-agenda-item.is-cancelled .ag-subject {
    text-decoration: line-through;
    text-decoration-thickness: 1.5px;
    text-decoration-color: color-mix(in srgb, var(--wtc-status-cancelled) 65%, var(--wtc-text));
    color: var(--wtc-text-2);
  }

  .ag-badges {
    flex-wrap: wrap;
    flex: 0 0 auto;
    max-width: 100%;
  }

  .wtc-agenda-item .blk-badge {
    height: 16px;
    font-size: 9px;
    padding: 0 5px;
  }

  .ag-badges .blk-badge.ag-live-badge.now {
    color: var(--wtc-nowline);
    background: color-mix(in srgb, var(--wtc-nowline) 14%, transparent);
    border-color: color-mix(in srgb, var(--wtc-nowline) 48%, transparent);
  }

  .ag-badges .blk-badge.ag-live-badge.next {
    --bc: var(--wtc-accent);
  }

  .wtc-agenda-item .blk-meta {
    flex-wrap: wrap;
    white-space: normal;
    font-size: 11.5px;
    gap: 2px 5px;
  }

  .wtc-agenda-item .meta-part {
    overflow: visible;
    white-space: normal;
    overflow-wrap: anywhere;
  }

  .ag-detail {
    display: block;
    margin-top: 1px;
    font-size: 11.5px;
    line-height: 1.4;
    color: var(--wtc-text-2);
    overflow-wrap: anywhere;
  }

  .wtc-agenda-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    gap: 5px;
    padding: 24px 14px;
    min-height: 136px;
    color: var(--wtc-text-2);
  }

  .wtc-agenda-state.error .state-icon,
  .wtc-agenda-state.error .state-big {
    color: var(--wtc-danger);
  }

  .wtc-agenda-state .state-action {
    margin-top: 5px;
    height: 30px;
    padding: 0 11px;
    border-radius: 8px;
    border: 1px solid color-mix(in srgb, var(--wtc-accent) 55%, var(--wtc-border));
    background: color-mix(in srgb, var(--wtc-accent) 14%, var(--wtc-surface));
    color: var(--wtc-text);
    font: inherit;
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
  }

  /* ---------- Animations ---------- */

  @keyframes wtc-pulse {
    0%,
    100% {
      opacity: 1;
      transform: scale(1);
    }
    50% {
      opacity: 0.55;
      transform: scale(0.82);
    }
  }

  @keyframes wtc-spin {
    to {
      transform: rotate(360deg);
    }
  }

  @keyframes wtc-shimmer {
    from {
      background-position: 120% 0;
    }
    to {
      background-position: -120% 0;
    }
  }

  /* ---------- Lesson detail dialog ---------- */

  .wtc-detail {
    position: fixed;
    inset: 0;
    margin: auto;
    padding: 0;
    border: none;
    background: transparent;
    color: var(--wtc-text);
    width: min(560px, calc(100vw - 32px));
    max-width: none;
    max-height: min(86vh, 780px);
    max-height: min(86dvh, 780px);
    overflow: visible;
  }

  .wtc-detail::backdrop {
    background: rgba(3, 7, 12, 0.62);
    backdrop-filter: blur(2px);
  }

  .detail-sheet {
    display: flex;
    flex-direction: column;
    max-height: min(86vh, 780px);
    max-height: min(86dvh, 780px);
    background: var(--wtc-head);
    color: var(--wtc-text);
    border: 1px solid var(--wtc-border);
    border-top: 4px solid var(--c, var(--wtc-accent));
    border-radius: 18px;
    box-shadow: 0 24px 64px rgba(0, 0, 0, 0.5);
    overflow: hidden;
  }

  @media (prefers-reduced-motion: no-preference) {
    .wtc-detail[open] .detail-sheet {
      animation: wtc-sheet-in 0.18s ease-out;
    }
  }

  @keyframes wtc-sheet-in {
    from {
      opacity: 0;
      transform: translateY(12px) scale(0.985);
    }
    to {
      opacity: 1;
      transform: none;
    }
  }

  .detail-head {
    flex: 0 0 auto;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding: 10px 10px 8px 18px;
    border-bottom: 1px solid var(--wtc-border-soft);
  }

  .detail-who {
    display: flex;
    flex-direction: column;
    gap: 1px;
    min-width: 0;
  }

  .detail-child {
    font-size: 11.5px;
    font-weight: 750;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    color: var(--wtc-accent);
  }

  .detail-date {
    font-size: 13.5px;
    font-weight: 650;
    color: var(--wtc-text-2);
  }

  .detail-close {
    flex: 0 0 auto;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    margin: 0;
    padding: 0;
    appearance: none;
    border: 1px solid transparent;
    border-radius: 12px;
    background: transparent;
    color: var(--wtc-text-2);
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .detail-close:hover {
    background: var(--wtc-hover);
    color: var(--wtc-text);
  }

  .detail-close:active {
    background: var(--wtc-hover);
  }

  .detail-close:focus-visible,
  .detail-done:focus-visible {
    outline: 2px solid var(--wtc-accent);
    outline-offset: 2px;
  }

  .detail-body {
    flex: 1 1 auto;
    min-height: 0;
    overflow-y: auto;
    -webkit-overflow-scrolling: touch;
    overscroll-behavior: contain;
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 16px 18px 10px;
  }

  .detail-title-row {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 6px 10px;
  }

  .detail-title {
    flex: 1 1 auto;
    min-width: 0;
    margin: 0;
    font-size: 20px;
    font-weight: 800;
    line-height: 1.25;
    letter-spacing: -0.01em;
    color: var(--wtc-text);
    overflow-wrap: anywhere;
  }

  .detail-badges {
    flex: 0 0 auto;
    display: inline-flex;
    flex-wrap: wrap;
    gap: 4px;
    padding-top: 3px;
  }

  .detail-badges .blk-badge {
    height: 20px;
    padding: 0 7px;
    font-size: 10px;
    border-radius: 5px;
  }

  .detail-subline {
    margin-top: -7px;
    font-size: 13px;
    color: var(--wtc-text-2);
    overflow-wrap: anywhere;
  }

  .detail-subline s,
  .detail-old s {
    text-decoration-thickness: 1px;
  }

  .detail-time {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px 8px;
    padding: 10px 12px;
    border-radius: 12px;
    background: color-mix(in srgb, var(--c, var(--wtc-accent)) 13%, var(--wtc-surface));
    border: 1px solid color-mix(in srgb, var(--c, var(--wtc-accent)) 34%, transparent);
    color: var(--wtc-text-2);
    font-size: 13px;
  }

  .detail-time svg {
    flex: 0 0 auto;
    color: var(--wtc-text);
  }

  .detail-time-range {
    font-size: 16px;
    font-weight: 750;
    color: var(--wtc-text);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  .detail-time-meta {
    font-size: 12.5px;
  }

  .detail-list {
    display: flex;
    flex-direction: column;
    margin: 0;
  }

  .detail-row {
    display: grid;
    grid-template-columns: 94px minmax(0, 1fr);
    gap: 4px 12px;
    align-items: baseline;
    padding: 8px 0;
    border-top: 1px solid var(--wtc-border-soft);
  }

  .detail-row:first-child {
    border-top: none;
  }

  .detail-row dt {
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--wtc-muted);
  }

  .detail-row dd {
    margin: 0;
    font-size: 14px;
    font-weight: 600;
    color: var(--wtc-text);
    overflow-wrap: anywhere;
  }

  .detail-old {
    font-weight: 500;
    color: var(--wtc-muted);
  }

  .detail-section {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding-top: 12px;
    border-top: 1px solid var(--wtc-border-soft);
  }

  .detail-section h4 {
    margin: 0;
    font-size: 11px;
    font-weight: 750;
    letter-spacing: 0.05em;
    text-transform: uppercase;
    color: var(--wtc-muted);
  }

  .detail-exam-line {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px 8px;
    font-size: 14px;
    font-weight: 650;
    color: var(--wtc-text);
  }

  .detail-exam-line .blk-badge {
    height: 20px;
    padding: 0 7px;
    font-size: 10px;
  }

  .detail-exam-src {
    font-size: 12.5px;
    color: var(--wtc-text-2);
    overflow-wrap: anywhere;
  }

  .detail-bullets {
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin: 0;
    padding-left: 18px;
    font-size: 13.5px;
    color: var(--wtc-text);
    overflow-wrap: anywhere;
  }

  .detail-bullets li::marker {
    color: var(--wtc-muted);
  }

  .detail-note {
    margin: 0;
    padding: 9px 11px;
    border-radius: 10px;
    border: 1px solid var(--wtc-border-soft);
    background: var(--wtc-surface);
    font-size: 14px;
    line-height: 1.45;
    color: var(--wtc-text);
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }

  .detail-raw {
    padding-top: 2px;
    font-size: 11px;
    color: var(--wtc-muted);
    overflow-wrap: anywhere;
  }

  .detail-foot {
    flex: 0 0 auto;
    display: flex;
    justify-content: flex-end;
    padding: 10px 18px calc(12px + env(safe-area-inset-bottom, 0px));
    border-top: 1px solid var(--wtc-border-soft);
    background: var(--wtc-head);
  }

  .detail-done {
    min-height: 44px;
    margin: 0;
    padding: 0 22px;
    appearance: none;
    border: 1px solid var(--wtc-border-strong);
    border-radius: 12px;
    background: var(--wtc-surface);
    color: var(--wtc-text);
    font: inherit;
    font-size: 14px;
    font-weight: 700;
    cursor: pointer;
    touch-action: manipulation;
    -webkit-tap-highlight-color: transparent;
  }

  .detail-done:hover {
    background: var(--wtc-hover);
  }

  .detail-done:active {
    background: var(--wtc-hover);
  }

  /* ---------- Responsive ---------- */

  @media (max-width: 640px) {
    /* Bottom sheet: full width, anchored to the bottom edge for thumbs. */
    .wtc-detail {
      inset: auto 0 0 0;
      margin: 0;
      width: 100%;
      max-width: 100%;
      max-height: 90vh;
      max-height: 90dvh;
    }

    .detail-sheet {
      max-height: 90vh;
      max-height: 90dvh;
      border-left: none;
      border-right: none;
      border-bottom: none;
      border-radius: 20px 20px 0 0;
    }

    @media (prefers-reduced-motion: no-preference) {
      .wtc-detail[open] .detail-sheet {
        animation: wtc-sheet-up 0.2s ease-out;
      }
    }

    .detail-head {
      padding: 8px 8px 6px 16px;
    }

    .detail-body {
      padding: 14px 16px 8px;
    }

    .detail-title {
      font-size: 19px;
    }

    .detail-row {
      grid-template-columns: 84px minmax(0, 1fr);
    }

    .detail-foot {
      padding: 10px 16px calc(12px + env(safe-area-inset-bottom, 0px));
    }

    .detail-done {
      width: 100%;
    }
  }

  @keyframes wtc-sheet-up {
    from {
      opacity: 0;
      transform: translateY(28px);
    }
    to {
      opacity: 1;
      transform: none;
    }
  }

  @media (max-width: 720px) {
    :host {
      --wtc-axis-w: 44px;
      /* Wide enough that two overlapping tracks still show readable labels;
         narrower screens scroll the board horizontally. */
      --wtc-col-min: 244px;
    }

    .wtc-agenda {
      grid-template-columns: 1fr;
      padding: 0 8px 8px;
    }

    .wtc-offline {
      margin: 0 10px 8px;
    }

    .wtc {
      border-radius: 15px;
    }

    .wtc-top {
      padding: 12px 12px 8px;
      gap: 8px 10px;
    }

    .wtc-title {
      font-size: 17px;
    }

    .wtc-sub {
      font-size: 11.5px;
    }

    .wtc-controls {
      gap: 5px;
    }

    .wtc-btn {
      height: 32px;
      font-size: 12px;
      padding: 0 9px;
    }

    .wtc-btn.icon-only {
      width: 32px;
    }

    .wtc-days {
      padding: 2px 10px 10px;
      gap: 4px;
    }

    .wtc-day {
      padding: 6px 2px 7px;
    }

    .wtc-day .d-name {
      font-size: 9.5px;
      letter-spacing: 0.05em;
      gap: 3px;
    }

    .wtc-day .d-today {
      font-size: 8px;
      padding: 0 3px;
    }

    .wtc-day .d-date {
      font-size: 13px;
    }

    .wtc-board {
      padding: 0 8px 8px;
    }

    .wtc-legend {
      padding: 8px 12px 12px;
      gap: 5px 11px;
      font-size: 10.5px;
    }

    .wtc-childhead {
      padding: 8px 10px 7px;
    }

    .wtc-tick {
      right: 5px;
      font-size: 9.5px;
    }

    .wtc-now-tag {
      left: 3px;
      right: 3px;
      font-size: 9px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .wtc-btn.refresh-btn.spinning svg,
    .wtc-skel,
    .live-dot {
      animation: none;
    }

    .wtc-btn,
    .wtc-day,
    .wtc-block,
    .wtc-agenda-item {
      transition: none;
    }
  }
`, od = 15e3, sd = class extends N {
	static {
		this.styles = ad;
	}
	static getConfigElement() {
		return document.createElement("webuntis-timetable-card-editor");
	}
	static getStubConfig() {
		return {
			type: "custom:webuntis-timetable-card",
			title: "Familien-Stundenplan",
			children: []
		};
	}
	getConfigElement() {
		return this.constructor.getConfigElement();
	}
	getStubConfig() {
		return this.constructor.getStubConfig();
	}
	constructor() {
		super(), this._states = /* @__PURE__ */ new Map(), this._weekStart = "", this._selectedDate = "", this._selectionInitialized = !1, this._userNavigated = !1, this._today = "", this._nowMinutes = 0, this._lastClockKey = "", this._isNarrow = !1, this._onVisibilityChange = () => {
			typeof document < "u" && document.visibilityState === "visible" && (this.updateClock(), this._manager.refreshStale());
		}, this._onMediaChange = (e) => {
			this._isNarrow = e.matches, this.requestUpdate();
		}, this._onDetailClosed = () => {
			this._detail && (this._detail = void 0, this.requestUpdate());
		}, this._onDetailBackdrop = (e) => {
			e.target === e.currentTarget && this.closeDetail();
		}, this._onKeyDown = (e) => {
			if (this._detail || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
			let t = e.target;
			(!t || t.tagName !== "INPUT" && t.tagName !== "TEXTAREA" && t.tagName !== "SELECT" && !t.isContentEditable) && (e.key === "ArrowLeft" ? (e.preventDefault(), this.stepDay(-1)) : e.key === "ArrowRight" ? (e.preventDefault(), this.stepDay(1)) : e.key === "PageUp" ? (e.preventDefault(), this.shiftWeek(-1)) : e.key === "PageDown" && (e.preventDefault(), this.shiftWeek(1)));
		}, this._onTouchStart = (e) => {
			if (this._detail) return;
			let t = e.touches[0];
			if (!t) return;
			let n = typeof e.composedPath == "function" ? e.composedPath() : [], r = !this.effectiveAgenda() && n.some((e) => typeof e.classList?.contains == "function" && e.classList.contains("wtc-scroller"));
			this._touchStart = {
				x: t.clientX,
				y: t.clientY,
				time: Date.now(),
				blocked: r
			};
		}, this._onTouchEnd = (e) => {
			let t = this._touchStart;
			if (this._touchStart = void 0, !t || t.blocked) return;
			let n = e.changedTouches[0];
			if (!n) return;
			let r = n.clientX - t.x, i = n.clientY - t.y;
			Date.now() - t.time > 900 || Math.abs(r) < 55 || Math.abs(r) < Math.abs(i) * 1.5 || this.stepDay(r < 0 ? 1 : -1);
		}, this._client = new ao(() => this._hass), this._manager = new sc({
			client: this._client,
			cache: eu,
			onUpdate: (e, t) => this.handleChildUpdate(e, t),
			timeZone: () => this.timeZone()
		}), this.updateClock();
	}
	setConfig(e) {
		let t = eo(e), n = this._config;
		this._config = t, this._manager.setConfig(t);
		for (let e of [...this._states.keys()]) t.children.some((t) => t.id === e) || this._states.delete(e);
		this._detail && !t.children.some((e) => e.id === this._detail?.lesson.childId) && (this._detail = void 0);
		let r = n !== void 0 && n.display.defaultView !== t.display.defaultView;
		if (n !== void 0 && n.display.defaultLayout !== t.display.defaultLayout && (this._agendaOverride = void 0), !this._selectionInitialized || r && !this._userNavigated) {
			let e = ti(this._today, t.display.defaultView);
			this._weekStart = e.weekStart, this._selectedDate = e.selectedDate, this._selectionInitialized = !0, this._userNavigated = !1;
		}
		this.isConnected && this.configureRefreshTimer(), this.requestUpdate(), this.loadCurrentWeek();
	}
	set hass(e) {
		let t = this._hass;
		if (this._hass = e, !e || !this._config) return;
		let n = t?.connection !== e.connection, r = t?.connected === !1 && e.connected !== !1, i = t?.config?.time_zone !== e.config?.time_zone;
		n || i ? (this.updateClock(), this.loadCurrentWeek(), r && this._manager.refreshAll(), this.requestUpdate()) : t?.connected !== e.connected && this.requestUpdate();
	}
	get hass() {
		return this._hass;
	}
	getCardSize() {
		return 11;
	}
	getGridOptions() {
		return {
			columns: "full",
			rows: "auto",
			min_columns: 6
		};
	}
	updated() {
		let e = this.renderRoot.querySelector("dialog.wtc-detail");
		if (e && this._detail && !e.open) {
			if (typeof e.showModal == "function") try {
				e.showModal();
				return;
			} catch {}
			e.setAttribute("open", "");
		}
	}
	connectedCallback() {
		super.connectedCallback(), this.setupMedia(), this.updateClock(), this.startTimers(), this.loadCurrentWeek(), this.requestUpdate();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.stopTimers(), this.teardownMedia();
	}
	setupMedia() {
		if (this._mediaQuery || typeof window > "u" || typeof window.matchMedia != "function") return;
		let e = window.matchMedia("(max-width: 640px)");
		this._mediaQuery = e, this._isNarrow = e.matches, typeof e.addEventListener == "function" && e.addEventListener("change", this._onMediaChange);
	}
	teardownMedia() {
		this._mediaQuery &&= (typeof this._mediaQuery.removeEventListener == "function" && this._mediaQuery.removeEventListener("change", this._onMediaChange), void 0);
	}
	startTimers() {
		typeof window < "u" && (this._clockTimer ||= window.setInterval(() => this.updateClock(), od), this.configureRefreshTimer(), typeof document < "u" && document.addEventListener("visibilitychange", this._onVisibilityChange));
	}
	stopTimers() {
		this._clockTimer &&= (window.clearInterval(this._clockTimer), void 0), this._refreshTimer &&= (window.clearInterval(this._refreshTimer), void 0), typeof document < "u" && document.removeEventListener("visibilitychange", this._onVisibilityChange);
	}
	configureRefreshTimer() {
		if (this._refreshTimer &&= (window.clearInterval(this._refreshTimer), void 0), !this._config || !this.isConnected || typeof window > "u") return;
		let e = Math.max(15, this._config.cache.refreshInterval);
		this._refreshTimer = window.setInterval(() => {
			(typeof document > "u" || document.visibilityState !== "hidden") && this._manager.refreshStale();
		}, e * 1e3);
	}
	timeZone() {
		return this._hass?.config?.time_zone || Intl.DateTimeFormat().resolvedOptions().timeZone || "Europe/Berlin";
	}
	updateClock() {
		let e = this.timeZone(), t = /* @__PURE__ */ new Date(), n = lr(e, t), r = ur(e, t), i = `${n}|${r}`;
		(i !== this._lastClockKey || this._today === "") && (this._today = n, this._nowMinutes = r, this._lastClockKey = i, this.requestUpdate());
	}
	handleChildUpdate(e, t) {
		this._states.set(e, t), this.requestUpdate();
	}
	loadCurrentWeek() {
		this._config && this._hass?.connection && this._weekStart && this._config.children.length !== 0 && this._manager.loadWeek(this._weekStart);
	}
	selectDate(e) {
		e !== this._selectedDate && (this.closeDetail(), this._selectedDate = e, this._userNavigated = !0, this.requestUpdate());
	}
	shiftWeek(e) {
		this.closeDetail(), this._weekStart = I(this._weekStart, e * 7), this._selectedDate = I(this._selectedDate, e * 7), this._userNavigated = !0, this.loadCurrentWeek(), this.requestUpdate();
	}
	jumpToToday() {
		this.closeDetail();
		let e = ti(this._today, "today");
		this._weekStart = e.weekStart, this._selectedDate = e.selectedDate, this._userNavigated = !1, this.loadCurrentWeek(), this.requestUpdate();
	}
	refreshAll() {
		this.updateClock(), this._manager.refreshAll();
	}
	retryChild(e) {
		this._manager.retryChild(e);
	}
	openDetail(e) {
		let t = this._config?.children.find((t) => t.id === e.childId);
		this._detail = {
			lesson: e,
			childName: t?.name ?? ""
		}, this.requestUpdate();
	}
	closeDetail() {
		if (!this._detail) return;
		let e = this.renderRoot.querySelector("dialog.wtc-detail");
		if (e?.open) {
			if (typeof e.close == "function") try {
				e.close();
			} catch {
				e.removeAttribute("open");
			}
			else e.removeAttribute("open");
		}
		this._detail = void 0, this.requestUpdate();
	}
	effectiveAgenda() {
		if (this._agendaOverride !== void 0) return this._agendaOverride;
		let e = this._config?.display.defaultLayout ?? "auto";
		return e === "agenda" || e !== "timeline" && this._isNarrow;
	}
	toggleAgenda() {
		this._agendaOverride = !this.effectiveAgenda(), this.requestUpdate();
	}
	stepDay(e) {
		let t = nr(this._weekStart, 5), n = Math.max(0, t.indexOf(this._selectedDate)) + e;
		if (n >= 0 && n < t.length) {
			this.selectDate(t[n]);
			return;
		}
		this.shiftWeek(e > 0 ? 1 : -1);
		let r = nr(this._weekStart, 5), i = e > 0 ? r[0] : r[r.length - 1];
		i && i !== this._selectedDate && (this._selectedDate = i, this.requestUpdate());
	}
	render() {
		if (!this._config || !this._weekStart || !this._selectedDate) return O``;
		let e = this._config, t = e.statusColors, n = [
			`--wtc-accent:${e.appearance.accent}`,
			`--wtc-accent-contrast:${du(e.appearance.accent)}`,
			`--wtc-status-regular:${t.regular}`,
			`--wtc-status-substitution:${t.substitution}`,
			`--wtc-status-cancelled:${t.cancelled}`,
			`--wtc-status-exam:${t.exam}`,
			`--wtc-status-modified:${t.modified}`,
			`--wtc-cols:${e.children.length || 1}`
		].join(";");
		return O`
      <section
        class=${[
			"wtc",
			`theme-${e.appearance.theme}`,
			e.appearance.highContrast ? "hc" : "",
			e.appearance.compact ? "compact" : ""
		].filter(Boolean).join(" ")}
        style=${n}
        aria-label=${e.title}
        @keydown=${this._onKeyDown}
        @touchstart=${this._onTouchStart}
        @touchend=${this._onTouchEnd}
      >
        ${this.renderTop(e)}
        ${this._hass?.connected === !1 ? this.renderOffline() : A}
        ${e.children.length === 0 ? this.renderSetup() : this.renderContent(e)}
        ${this._detail ? this.renderDetail(e) : A}
      </section>
    `;
	}
	renderOffline() {
		return O`
      <div class="wtc-offline" role="status">
        ${Z("alert", 14)}
        <span>Keine Verbindung zu Home Assistant – angezeigte Daten sind möglicherweise veraltet.</span>
      </div>
    `;
	}
	renderTop(e) {
		let t = rr(this._weekStart), n = e.children.length > 0, r = e.children.some((e) => this._states.get(e.id)?.refreshing === !0), i = this.effectiveAgenda();
		return O`
      <header class="wtc-top">
        <div class="wtc-title-wrap">
          <h2 class="wtc-title">${e.title}</h2>
          <div class="wtc-sub">
            ${Z("calendar", 14)}
            <span>KW ${t.week}</span>
            <span class="wtc-sub-sep" aria-hidden="true">·</span>
            <span>${ar(this._weekStart, 5)}</span>
          </div>
        </div>
        <div class="wtc-controls" role="group" aria-label="Wochen- und Tagesnavigation">
          <button
            class="wtc-btn icon-only"
            type="button"
            title="Vorherige Woche"
            aria-label="Vorherige Woche"
            @click=${() => this.shiftWeek(-1)}
          >
            ${Z("chevronLeft", 18)}
          </button>
          <button
            class="wtc-btn today-btn"
            type="button"
            title="Zum heutigen Tag (am Wochenende: nächster Schultag)"
            @click=${() => this.jumpToToday()}
          >
            Heute
          </button>
          <button
            class="wtc-btn icon-only"
            type="button"
            title="Nächste Woche"
            aria-label="Nächste Woche"
            @click=${() => this.shiftWeek(1)}
          >
            ${Z("chevronRight", 18)}
          </button>
          <button
            class="wtc-btn icon-only view-btn"
            type="button"
            title=${i ? "Zur Zeitplan-Ansicht wechseln" : "Zur Listenansicht wechseln"}
            aria-label=${i ? "Zeitplan-Ansicht anzeigen" : "Listenansicht anzeigen"}
            aria-pressed=${i ? "true" : "false"}
            @click=${() => this.toggleAgenda()}
          >
            ${Z(i ? "calendar" : "list", 18)}
          </button>
          <button
            class="wtc-btn icon-only refresh-btn ${r ? "spinning" : ""}"
            type="button"
            title="Jetzt aktualisieren"
            aria-label="Jetzt aktualisieren"
            ?disabled=${!n}
            @click=${() => this.refreshAll()}
          >
            ${Z("refresh", 18)}
          </button>
        </div>
      </header>
    `;
	}
	renderSetup() {
		return O`
      <div class="wtc-setup">
        <span class="setup-icon">${Z("calendar", 22)}</span>
        <span class="setup-title">Noch keine Kinder eingerichtet</span>
        <p>
          Öffne den Karten-Editor und füge mindestens ein Kind mit Name und WebUntis-Geräte-ID
          hinzu. Die Geräte-ID findest du in Home Assistant unter Einstellungen → Geräte &amp;
          Dienste → WebUntis, wenn du dort das Gerät öffnest.
        </p>
      </div>
    `;
	}
	renderContent(e) {
		let t = this.timeZone(), n = e.children.map((n) => cc(n, this._states.get(n.id), this._selectedDate, e, t)), r = nr(this._weekStart, 5), i = /* @__PURE__ */ new Map();
		for (let n of r) {
			let r = e.children.map((r) => cc(r, this._states.get(r.id), n, e, t));
			i.set(n, al(r));
		}
		let a = n.every((e) => {
			let t = this._states.get(e.child.id), n = e.lessons.length > 0 || e.notices.length > 0, r = !(!e.error || t?.timetable);
			return !n && !e.loading && !r;
		}), o = this.effectiveAgenda(), s = n.some((e) => {
			let t = this._states.get(e.child.id);
			return !t?.timetable && (e.loading || !!t?.refreshing);
		}), c = n.some((e) => !!e.error), l = s ? "Stundenplandaten werden geladen." : c ? "Mindestens ein Stundenplan konnte nicht aktualisiert werden." : "Stundenplan ist aktuell.";
		return O`
      ${this.renderDayTabs(r, i)}
      ${o ? this.renderAgenda(n, e) : this.renderBoard(n, e, a)}
      ${a ? A : this.renderLegend(e)}
      <span class="wtc-sr" role="status" aria-live="polite">${l}</span>
    `;
	}
	renderDayTabs(e, t) {
		return O`
      <nav class="wtc-days" aria-label="Schultag wählen">
        ${e.map((e) => {
			let n = L(e), r = e === this._selectedDate, i = e === this._today, a = t.get(e), o = [or(n), R(e)];
			return i && o.push("heute"), a && (a.confirmedExams > 0 ? o.push(`${a.confirmedExams} ${a.confirmedExams === 1 ? "Prüfung" : "Prüfungen"}`) : a.exams > 0 && o.push(`${a.exams} Prüfungsverdacht`), a.changes > 0 && o.push(`${a.changes} ${a.changes === 1 ? "Änderung" : "Änderungen"}`), a.errors > 0 && o.push("Ladefehler"), a.holiday && o.push(a.holiday)), O`
            <button
              class="wtc-day ${r ? "selected" : ""}"
              type="button"
              aria-pressed=${r ? "true" : "false"}
              aria-label=${o.join(", ")}
              title=${o.join(" · ")}
              @click=${() => this.selectDate(e)}
            >
              <span class="d-name">
                ${sr(n)}
                ${i ? O`<span class="d-today">Heute</span>` : A}
              </span>
              <span class="d-date">${ir(e)}</span>
              ${a && (a.exams > 0 || a.changes > 0 || a.holiday || a.errors > 0) ? O`<span class="d-dots" aria-hidden="true">
                    ${a.exams > 0 ? O`<span
                          class="d-dot exam ${a.confirmedExams === 0 ? "suspected" : ""}"
                        ></span>` : A}
                    ${a.changes > 0 ? O`<span class="d-dot change"></span>` : A}
                    ${a.holiday && a.exams === 0 && a.changes === 0 ? O`<span class="d-dot holiday"></span>` : A}
                    ${a.errors > 0 ? O`<span class="d-dot error"></span>` : A}
                  </span>` : A}
            </button>
          `;
		})}
      </nav>
    `;
	}
	renderBoard(e, t, n) {
		let r = dc(n ? [] : e.flatMap((e) => [...e.lessons, ...e.notices]), {
			fixedStartMinutes: z(t.display.timeStart),
			fixedEndMinutes: z(t.display.timeEnd)
		}), i = t.appearance.compact ? lc : 1, a = n ? 112 : Math.round((r.endMinutes - r.startMinutes) * i), o = n ? [] : el(r, i), s = n || !t.display.showCurrentTime ? void 0 : rl(this._selectedDate, this._today, this._nowMinutes, r, i);
		return O`
      <div class="wtc-board">
        <div class="wtc-scroller">
          <div class="wtc-canvas">
            <div class="wtc-row wtc-headrow">
              <div class="wtc-corner" aria-hidden="true">Zeit</div>
              ${e.map((e, n) => this.renderChildHeader(e, t, n === 0))}
            </div>
            <div class="wtc-row wtc-body" style=${`height:${a}px`}>
              <div class="wtc-axis" aria-hidden="true">
                ${o.filter((e) => e.label).map((e) => O`<span class="wtc-tick" style=${`top:${Math.min(Math.max(e.top, 8), Math.max(8, a - 8))}px`}
                      >${B(e.minute)}</span
                    >`)}
                ${s === void 0 ? A : O`<span class="wtc-now-tag" style=${`top:${s}px`}
                      >${B(this._nowMinutes)}</span
                    >`}
              </div>
              ${n ? A : O`<div class="wtc-lines" aria-hidden="true">
                    ${o.map((e) => O`<div
                          class="wtc-line ${e.major ? "major" : ""}"
                          style=${`top:${e.top}px`}
                        ></div>`)}
                  </div>`}
              ${e.map((e, o) => this.renderColumn(e, t, r, i, n, a, o === 0))}
              ${s === void 0 ? A : O`<div class="wtc-nowline" style=${`top:${s}px`} aria-hidden="true"></div>`}
            </div>
          </div>
        </div>
      </div>
    `;
	}
	renderAgenda(e, t) {
		return O`
      <div class="wtc-agenda">
        ${e.map((e) => this.renderAgendaColumn(e, t))}
      </div>
    `;
	}
	renderAgendaColumn(e, t) {
		let n = this._states.get(e.child.id), r = !!n?.timetable, i = !r && (e.loading || !!n?.refreshing), a = !r && !!e.error, o = ru(e, t, this._nowMinutes, this._selectedDate === this._today), s;
		return s = i ? O`<div class="wtc-agenda-state">
        <span class="state-big">Lädt …</span>
      </div>` : a ? O`<div class="wtc-agenda-state error" role="alert">
        <span class="state-icon">${Z("alert", 16)}</span>
        <span class="state-big">Stundenplan nicht verfügbar</span>
        <span class="state-small">${e.error}</span>
        <button
          class="state-action"
          type="button"
          @click=${() => this.retryChild(e.child.id)}
        >
          Erneut versuchen
        </button>
      </div>` : o.length === 0 ? O`<div class="wtc-agenda-state">
        <span class="state-icon">${Z("information", 16)}</span>
        <span class="state-big">${e.holiday ?? "Kein Unterricht"}</span>
        <span class="state-small">
          ${e.holiday ? "Kein Unterricht eingetragen" : "Für diesen Tag sind keine Stunden eingetragen."}
        </span>
      </div>` : O`<div
        class="wtc-agenda-list"
        role="group"
        aria-label="Stundenplan ${e.child.name}, ${R(e.date)}"
      >
        ${o.map((e) => this.renderAgendaEntry(e))}
      </div>`, O`
      <section class="wtc-agenda-panel" aria-label="Stundenplan ${e.child.name}">
        ${this.renderChildHeader(e, t, !0)} ${s}
      </section>
    `;
	}
	renderAgendaEntry(e) {
		let { lesson: t, presentation: n, current: r, next: i, number: a } = e;
		return O`
      <button
        class=${[
			"wtc-agenda-item",
			n.isEvent ? "is-event" : "",
			n.isCancelled ? "is-cancelled" : "",
			n.isExam ? "is-exam" : "",
			r ? "is-current" : "",
			i ? "is-next" : ""
		].filter(Boolean).join(" ")}
        style=${`--c:${n.color}`}
        type="button"
        aria-label=${n.ariaLabel}
        title=${n.tooltip}
        @click=${() => this.openDetail(t)}
      >
        <span class="ag-time">
          <span class="ag-start">${B(t.startMinutes)}</span>
          <span class="ag-end">${B(t.endMinutes)}</span>
        </span>
        <span class="ag-body">
          <span class="ag-top">
            <span class="ag-subject"
              >${a === void 0 ? "" : `${a}. `}${t.subject}</span
            >
            <span class="blk-badges ag-badges">
              ${r ? O`<span class="blk-badge ag-live-badge now">Jetzt</span>` : A}
              ${i ? O`<span class="blk-badge ag-live-badge next">Als Nächstes</span>` : A}
              ${n.badges.map((e) => O`<span
                  class="blk-badge"
                  style=${`--bc:${e.color}`}
                  title=${e.title ?? e.label}
                  >${e.label}</span
                >`)}
            </span>
          </span>
          ${this.renderMeta(n, "blk-meta ag-meta")}
          ${n.detail ? O`<span class="ag-detail">${n.detail}</span>` : A}
        </span>
      </button>
    `;
	}
	renderMeta(e, t) {
		return e.meta.length === 0 && !e.originalSubject ? A : O`<span class=${t}>
      ${e.meta.length > 0 ? e.meta.map((e, t) => O`${t > 0 ? O`<span class="meta-sep" aria-hidden="true">·</span>` : A}<span class="meta-part"
                  >${e.current ?? "–"}${e.original ? O` <span class="meta-old">statt <s>${e.original}</s></span>` : A}</span
                >`) : A}
      ${e.meta.length > 0 && e.originalSubject ? O`<span class="meta-sep" aria-hidden="true">·</span>` : A}
      ${e.originalSubject ? O`<span class="meta-part meta-old"
            >statt <s>${e.originalSubject}</s></span
          >` : A}
    </span>`;
	}
	renderChildHeader(e, t, n) {
		let r = e.child, i = this._states.get(r.id), a = this.timeZone(), o = r.accent ?? t.appearance.accent, s = ed(r.avatar, r.name), c = !!i?.timetable, l = !c && (e.loading || !!i?.refreshing), u = `--child-accent:${o};--child-accent-contrast:${du(o)}`, d = e.schoolEndMinutes === void 0 ? void 0 : B(e.schoolEndMinutes), f = !l && this._selectedDate === this._today ? sl(e.lessons, this._nowMinutes) : void 0, p;
		p = l ? O`<div class="ch-sub muted">Lädt …</div>` : f ? O`<div class="ch-sub live" title=${`${f.tooltip}${d && t.display.showSchoolEnd ? `
Schulende: ${d}` : ""}`}>
        <span class="live-dot" aria-hidden="true"></span>
        <span class="live-text">${f.text}</span>
      </div>` : d && t.display.showSchoolEnd ? O`<div class="ch-sub">
        ${Z("clock", 13)}<span>Schulende ${d}</span>
      </div>` : e.error && !c ? O`<div class="ch-sub muted">Nicht verfügbar</div>` : e.lessonCount > 0 ? O`<div class="ch-sub muted">Unterricht</div>` : O`<div class="ch-sub muted">Kein Unterricht</div>`;
		let m = t.display.showExamIndicators ? e.lessons.filter((e) => !!e.exam).map((e) => ({
			lesson: e,
			exam: e.exam
		})) : [], h = m.filter((e) => e.exam.confirmed), g = m.filter((e) => !e.exam.confirmed), _ = A;
		if (m.length > 0) {
			let e = [];
			h.length > 0 && e.push(h.length === 1 ? "1 Prüfung" : `${h.length} Prüfungen`), g.length > 0 && e.push(h.length > 0 ? `${g.length}?` : g.length === 1 ? "Prüfung?" : `${g.length} Verdacht`);
			let t = m.map(({ lesson: e, exam: t }) => {
				let n = t.confirmed ? "bestätigt" : `Verdacht (${Math.round(t.confidence * 100)} %)`;
				return `${e.subject}: ${t.type} (${n})`;
			});
			_ = O`<span
        class="ch-exam ${h.length === 0 ? "suspected" : ""}"
        title=${t.join("\n")}
        >${e.join(" · ")}</span
      >`;
		}
		let v = e.updatedAt, y = e.unassignedMessages, b = y.map((e) => `${e.date ? `${ir(e.date)} ` : ""}${e.summary}`).join("\n"), x = v === void 0 ? void 0 : `Letzte Aktualisierung fehlgeschlagen: ${e.error ?? "unbekannter Fehler"}. Angezeigt werden die zuletzt erfolgreich geladenen Daten (${rd(v, a)}).`;
		return O`
      <div
        class="wtc-childhead ${n ? "first" : ""}"
        style=${u}
        aria-label="Kind: ${r.name}"
      >
        <div class="ch-top">
          <div class="ch-avatar" aria-hidden="true">
            ${s.image ? O`<img src=${s.image} alt="" loading="lazy" />` : O`${s.text}`}
          </div>
          <div class="ch-id">
            <div class="ch-name">${r.name}</div>
            ${p}
          </div>
          ${_}
        </div>
        <div class="ch-meta">
          ${!l && e.lessonCount > 0 ? O`<span class="chip" title="Unterrichtsstunden (45 Minuten)">
                ${Z("book", 12)}${e.periodCount} Std.
              </span>` : A}
          ${!l && e.changeCount > 0 ? O`<span
                class="chip changes"
                title="Änderungen, Vertretungen und Entfall"
              >
                ${Z("swap", 12)}${e.changeCount}
                ${e.changeCount === 1 ? "Änderung" : "Änderungen"}
              </span>` : A}
          ${!l && y.length > 0 ? O`<span
                class="chip unassigned"
                title=${`Diesen Kalenderterminen konnte kein Fach zugeordnet werden:
${b}`}
              >
                ${Z("alert", 12)}${y.length}
                ${y.length === 1 ? "Termin" : "Termine"} ohne Fach
              </span>` : A}
          ${!l && e.lessonCount === 0 && c ? O`<span class="chip">Frei</span>` : A}
          <span class="ch-sync">
            ${e.stale ? O`<span class="sync-stale" title=${x ?? "Veraltete Daten"}>
                  ${Z("alert", 11)}Veraltet
                </span>` : A}
            ${v === void 0 ? A : O`<span title=${`Zuletzt erfolgreich geladen: ${rd(v, a)}`}
                  >Stand ${nd(v, this._today, a)}</span
                >`}
            ${e.error ? O`<button
                  class="mini-retry"
                  type="button"
                  title="Erneut versuchen"
                  aria-label="Erneut versuchen für ${r.name}"
                  @click=${() => this.retryChild(r.id)}
                >
                  ${Z("refresh", 13)}
                </button>` : A}
          </span>
        </div>
      </div>
    `;
	}
	renderColumn(e, t, n, r, i, a, o) {
		let s = this._states.get(e.child.id), c = !!s?.timetable, l = [...e.lessons, ...e.notices], u = tl(l), d = /* @__PURE__ */ new Map();
		[...new Set(l.map((e) => e.startMinutes))].sort((e, t) => e - t).forEach((e, t) => d.set(e, t + 1));
		let f = !c && (e.loading || !!s?.refreshing), p = !c && e.error, m;
		return m = f ? i ? O`<div class="wtc-col-state">
          <span class="state-big">Lädt …</span>
        </div>` : [
			O`<div
            class="wtc-skel"
            style=${`top:${Math.round(a * .12)}px;height:${Math.min(56, a * .2)}px`}
          ></div>`,
			O`<div
            class="wtc-skel"
            style=${`top:${Math.round(a * .36)}px;height:${Math.min(96, a * .3)}px`}
          ></div>`,
			O`<div
            class="wtc-skel small"
            style=${`top:${Math.round(a * .72)}px;height:${Math.min(48, a * .16)}px`}
          ></div>`
		] : p ? O`
        <div class="wtc-col-state error" role="alert">
          <span class="state-icon">${Z("alert", 16)}</span>
          <span class="state-big">Stundenplan nicht verfügbar</span>
          <span class="state-small">${e.error}</span>
          <button
            class="state-action"
            type="button"
            @click=${() => this.retryChild(e.child.id)}
          >
            Erneut versuchen
          </button>
        </div>
      ` : u.entries.length === 0 ? O`
        <div class="wtc-col-state">
          <span class="state-icon">${Z("information", 16)}</span>
          <span class="state-big">${e.holiday ?? "Kein Unterricht"}</span>
          <span class="state-small">
            ${e.holiday ? "Kein Unterricht eingetragen" : "Für diesen Tag sind keine Stunden eingetragen."}
          </span>
        </div>
      ` : u.entries.map((e) => this.renderBlock(e, t, n, r, d)), O`
      <div
        class="wtc-col ${o ? "first" : ""}"
        role="group"
        aria-label="Stundenplan ${e.child.name}, ${R(e.date)}"
      >
        ${m}
      </div>
    `;
	}
	renderBlock(e, t, n, r, i) {
		let { lesson: a, column: o, columns: s } = e, c = nu(a, t), l = nl(a, n, r, s, o), u = Math.max(18, Math.round((l.height - 2) * 100) / 100), d = t.display.showLessonNumber ? i.get(a.startMinutes) : void 0, f = a.kind === "lesson" && a.status !== "cancelled", p = this._selectedDate === this._today && f && a.startMinutes <= this._nowMinutes && this._nowMinutes < a.endMinutes, m = p && a.endMinutes > a.startMinutes ? Math.max(0, Math.min(100, Math.round((this._nowMinutes - a.startMinutes) / (a.endMinutes - a.startMinutes) * 100))) : 0, h = [
			`top:${l.top}px`,
			`height:${u}px`,
			`left:calc(${l.leftPercent}% + 2px)`,
			`width:calc(${l.widthPercent}% - 4px)`,
			`--c:${c.color}`,
			`--wtc-progress:${m}%`
		].join(";"), g = !!c.detail && u >= 56;
		return O`
      <button
        class=${[
			"wtc-block",
			c.isEvent ? "is-event" : "",
			c.isCancelled ? "is-cancelled" : "",
			c.isExam ? "is-exam" : "",
			p ? "is-current" : ""
		].filter(Boolean).join(" ")}
        style=${h}
        type="button"
        aria-label=${c.ariaLabel}
        title=${c.tooltip}
        @click=${() => this.openDetail(a)}
      >
        <span class="blk-row1">
          <span class="blk-subject">${a.subject}</span>
          <span class="blk-time"
            >${d === void 0 ? "" : `${d}. `}${il(a)}</span
          >
        </span>
        <span class="blk-row2">
          ${c.badges.length > 0 ? O`<span class="blk-badges">
                ${c.badges.map((e) => O`<span
                      class="blk-badge"
                      style=${`--bc:${e.color}`}
                      title=${e.title ?? e.label}
                      >${e.label}</span
                    >`)}
              </span>` : A}
          ${this.renderMeta(c, "blk-meta")}
        </span>
        ${g && c.detail ? O`<span class="blk-row3">
              <span class="blk-detail">${c.detail}</span>
            </span>` : A}
      </button>
    `;
	}
	renderDetail(e) {
		let t = this._detail;
		if (!t) return O``;
		let { lesson: n, childName: r } = t, i = nu(n, e), a = cu(n, i, e), o = `${or(L(n.date))}, ${R(n.date)}`, s = a.periodCount > 0 ? ` · ${a.periodCount} ${a.periodCount === 1 ? "Schulstunde" : "Schulstunden"}` : "", c = e.statusColors.exam;
		return O`
      <dialog
        class="wtc-detail"
        aria-labelledby="wtc-detail-title"
        @close=${this._onDetailClosed}
        @click=${this._onDetailBackdrop}
      >
        <div class="detail-sheet" style=${`--c:${i.color}`}>
          <header class="detail-head">
            <div class="detail-who">
              ${r ? O`<span class="detail-child">${r}</span>` : A}
              <span class="detail-date">${o}</span>
            </div>
            <button
              class="detail-close"
              type="button"
              aria-label="Details schließen"
              @click=${() => this.closeDetail()}
            >
              ${Z("close", 22)}
            </button>
          </header>
          <div class="detail-body">
            <div class="detail-title-row">
              <h3 class="detail-title" id="wtc-detail-title">${n.subject}</h3>
              ${a.badges.length > 0 ? O`<div class="detail-badges">
                    ${a.badges.map((e) => O`<span class="blk-badge" style=${`--bc:${e.color}`}
                          >${e.label}</span
                        >`)}
                  </div>` : A}
            </div>
            ${a.originalSubject ? O`<div class="detail-subline">statt <s>${a.originalSubject}</s></div>` : A}
            ${a.subjectShort ? O`<div class="detail-subline">Kürzel: ${a.subjectShort}</div>` : A}
            <div class="detail-time">
              ${Z("clock", 16)}
              <span class="detail-time-range">${a.timeRange}</span>
              <span class="detail-time-meta">${a.durationMinutes} Min.${s}</span>
            </div>
            <dl class="detail-list">
              ${a.fields.map((e) => O`
                  <div class="detail-row">
                    <dt>${e.label}</dt>
                    <dd>
                      ${e.value}${e.original ? O` <span class="detail-old">statt <s>${e.original}</s></span>` : A}
                    </dd>
                  </div>
                `)}
            </dl>
            ${a.exam ? O`
                  <section class="detail-section">
                    <h4>${a.exam.confirmed ? "Bestätigte Prüfung" : "Prüfungsverdacht"}</h4>
                    <div class="detail-exam-line">
                      <span class="blk-badge" style=${`--bc:${c}`}
                        >${a.exam.confirmed ? "Prüfung" : "Prüfung?"}</span
                      >
                      <span>
                        ${a.exam.type}${a.exam.confirmed ? "" : ` · ${a.exam.confidence} % Konfidenz`}
                      </span>
                    </div>
                    <div class="detail-exam-src">
                      Quelle: ${a.exam.sourceLabel}${a.exam.evidence.length > 0 ? ` · ${a.exam.evidence.join(", ")}` : ""}
                    </div>
                  </section>
                ` : A}
            ${a.changes.length > 0 ? O`
                  <section class="detail-section">
                    <h4>Änderungen</h4>
                    <ul class="detail-bullets">
                      ${a.changes.map((e) => O`<li>${e}</li>`)}
                    </ul>
                  </section>
                ` : A}
            ${a.notes.length > 0 ? O`
                  <section class="detail-section">
                    <h4>Notizen &amp; Hinweise</h4>
                    ${a.notes.map((e) => O`<p class="detail-note">${e}</p>`)}
                  </section>
                ` : A}
            ${a.rawInfo ? O`<div class="detail-raw">WebUntis: ${a.rawInfo}</div>` : A}
          </div>
          <footer class="detail-foot">
            <button class="detail-done" type="button" @click=${() => this.closeDetail()}>
              Schließen
            </button>
          </footer>
        </div>
      </dialog>
    `;
	}
	renderLegend(e) {
		let t = e.statusColors;
		return O`
      <div class="wtc-legend" aria-label="Legende">
        ${[
			{
				label: "Regulär",
				color: t.regular
			},
			{
				label: "Vertretung",
				color: t.substitution
			},
			{
				label: "Geändert",
				color: t.modified
			},
			{
				label: "Entfall",
				color: t.cancelled
			},
			{
				label: "Prüfung",
				color: t.exam
			}
		].map((e) => O`<span class="lg-item"
              ><span class="lg-dot" style=${`--dot:${e.color}`}></span>${e.label}</span
            >`)}
      </div>
    `;
	}
};
// src/card/editor.ts
function cd(e) {
	let t = e?.states;
	return !t || typeof t != "object" ? [] : Object.keys(t).filter((e) => e.startsWith("calendar.")).sort((e, t) => e.localeCompare(t));
}
function Q(e) {
	return e.target.value;
}
function $(e) {
	return e.target.checked;
}
function ld(e, t) {
	let n = Number(Q(e));
	return Number.isFinite(n) ? n : t;
}
var ud = o`
  :host {
    display: block;
    color: var(--primary-text-color, #e6ebf0);
    font-family: var(
      --paper-font-body1_-_font-family,
      "Roboto",
      "Inter",
      -apple-system,
      BlinkMacSystemFont,
      "Segoe UI",
      sans-serif
    );
    font-size: 14px;
    line-height: 1.4;
  }

  * {
    box-sizing: border-box;
  }

  .editor {
    display: flex;
    flex-direction: column;
    gap: 18px;
    padding: 2px 0 10px;
  }

  .section {
    display: flex;
    flex-direction: column;
    gap: 11px;
    padding-top: 16px;
    border-top: 1px solid var(--divider-color, rgba(127, 127, 127, 0.28));
  }

  .section:first-child {
    border-top: none;
    padding-top: 0;
  }

  .section-title {
    margin: 0;
    font-size: 12px;
    font-weight: 750;
    letter-spacing: 0.07em;
    text-transform: uppercase;
    color: var(--secondary-text-color, #9aa6b2);
  }

  .section-hint {
    margin: -4px 0 0;
    font-size: 12px;
    line-height: 1.45;
    color: var(--secondary-text-color, #9aa6b2);
  }

  .grid2 {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px 12px;
  }

  .grid3 {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 10px 12px;
  }

  .field {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
  }

  .field > label,
  .field-label {
    font-size: 12px;
    font-weight: 650;
    color: var(--secondary-text-color, #a9b4bf);
    line-height: 1.3;
  }

  .field input[type="text"],
  .field input[type="number"],
  .field input[type="time"],
  .field select,
  .field textarea {
    width: 100%;
    min-width: 0;
    font: inherit;
    font-size: 13.5px;
    padding: 8px 10px;
    border-radius: 8px;
    border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.42));
    background: var(--secondary-background-color, rgba(127, 127, 127, 0.13));
    color: var(--primary-text-color, #e6ebf0);
    outline: none;
    appearance: auto;
    transition:
      border-color 0.15s ease,
      box-shadow 0.15s ease;
  }

  .field input[type="text"]:focus-visible,
  .field input[type="number"]:focus-visible,
  .field input[type="time"]:focus-visible,
  .field select:focus-visible,
  .field textarea:focus-visible {
    border-color: var(--primary-color, #4a91c4);
    box-shadow: 0 0 0 2px color-mix(in srgb, var(--primary-color, #4a91c4) 30%, transparent);
  }

  .field input::placeholder,
  .field textarea::placeholder {
    color: var(--secondary-text-color, #9aa6b2);
    opacity: 0.75;
  }

  .field textarea {
    resize: vertical;
    min-height: 92px;
    line-height: 1.45;
    font-family: ui-monospace, "SFMono-Regular", "Roboto Mono", Menlo, Consolas, monospace;
    font-size: 12.5px;
  }

  .field .mono {
    font-family: ui-monospace, "SFMono-Regular", "Roboto Mono", Menlo, Consolas, monospace;
    font-size: 12.5px;
  }

  .help {
    font-size: 11.5px;
    line-height: 1.4;
    color: var(--secondary-text-color, #9aa6b2);
  }

  .help.warn {
    color: var(--warning-color, #e8a33d);
  }

  .child-actions {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    flex: 0 0 auto;
  }

  .icon-btn:disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }

  .icon-btn:disabled:hover {
    color: var(--secondary-text-color, #9aa6b2);
    border-color: var(--divider-color, rgba(127, 127, 127, 0.4));
  }

  .icon-btn.danger:hover {
    color: var(--error-color, #ff6b6b);
    border-color: currentColor;
  }

  .icon-btn.move:hover {
    color: var(--primary-text-color, #e6ebf0);
    border-color: var(--primary-text-color, #e6ebf0);
  }

  .section-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    flex-wrap: wrap;
  }

  .toggle-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 6px 12px;
  }

  .toggle-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 7px 10px;
    border-radius: 9px;
    border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.28));
    background: color-mix(in srgb, var(--primary-text-color, #888) 3%, transparent);
    cursor: pointer;
    min-width: 0;
  }

  .toggle-row input[type="checkbox"] {
    width: 18px;
    height: 18px;
    flex: 0 0 auto;
    accent-color: var(--primary-color, #4a91c4);
    cursor: pointer;
    margin: 0;
  }

  .toggle-text {
    display: flex;
    flex-direction: column;
    gap: 1px;
    min-width: 0;
  }

  .toggle-label {
    font-size: 13px;
    font-weight: 600;
    color: var(--primary-text-color, #e6ebf0);
  }

  .toggle-hint {
    font-size: 11px;
    line-height: 1.35;
    color: var(--secondary-text-color, #9aa6b2);
  }

  .child-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .child-card {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 12px;
    border-radius: 12px;
    border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.34));
    background: color-mix(in srgb, var(--primary-text-color, #888) 4%, transparent);
  }

  .child-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }

  .child-title {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    font-size: 13.5px;
    font-weight: 700;
    color: var(--primary-text-color, #e6ebf0);
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .child-title .dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    flex: 0 0 auto;
    background: var(--child-dot, var(--primary-color, #4a91c4));
  }

  .icon-btn {
    appearance: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 30px;
    height: 30px;
    flex: 0 0 auto;
    border-radius: 8px;
    border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.4));
    background: transparent;
    color: var(--secondary-text-color, #9aa6b2);
    cursor: pointer;
    padding: 0;
  }

  .icon-btn:hover {
    color: var(--error-color, #ff6b6b);
    border-color: currentColor;
  }

  .add-btn {
    appearance: none;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    align-self: flex-start;
    height: 34px;
    padding: 0 12px;
    border-radius: 9px;
    border: 1px solid var(--primary-color, #4a91c4);
    background: transparent;
    color: var(--primary-color, #4a91c4);
    font: inherit;
    font-size: 13px;
    font-weight: 650;
    cursor: pointer;
  }

  .add-btn:hover {
    background: color-mix(in srgb, var(--primary-color, #4a91c4) 12%, transparent);
  }

  .add-btn svg,
  .icon-btn svg {
    width: 16px;
    height: 16px;
    flex: 0 0 auto;
  }

  .color-field {
    display: flex;
    flex-direction: column;
    gap: 5px;
    min-width: 0;
  }

  .color-field .field-label {
    display: block;
  }

  .color-control {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }

  .color-control input[type="color"] {
    width: 38px;
    height: 32px;
    flex: 0 0 auto;
    padding: 2px;
    border-radius: 8px;
    border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.42));
    background: transparent;
    cursor: pointer;
  }

  .color-code {
    font-family: ui-monospace, "SFMono-Regular", "Roboto Mono", Menlo, Consolas, monospace;
    font-size: 12px;
    color: var(--secondary-text-color, #9aa6b2);
    white-space: nowrap;
  }

  .reset-btn {
    appearance: none;
    border: 1px solid var(--divider-color, rgba(127, 127, 127, 0.4));
    background: transparent;
    color: var(--secondary-text-color, #9aa6b2);
    height: 28px;
    padding: 0 9px;
    border-radius: 7px;
    font: inherit;
    font-size: 11.5px;
    font-weight: 600;
    cursor: pointer;
    white-space: nowrap;
  }

  .reset-btn:hover {
    color: var(--primary-text-color, #e6ebf0);
    border-color: var(--primary-text-color, #e6ebf0);
  }

  .range-row {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .range-row input[type="range"] {
    flex: 1 1 auto;
    min-width: 0;
    accent-color: var(--primary-color, #4a91c4);
  }

  .range-value {
    flex: 0 0 auto;
    min-width: 44px;
    text-align: right;
    font-size: 12.5px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
    color: var(--primary-text-color, #e6ebf0);
  }

  .empty-children {
    padding: 12px;
    border-radius: 10px;
    border: 1px dashed var(--divider-color, rgba(127, 127, 127, 0.42));
    font-size: 12.5px;
    color: var(--secondary-text-color, #9aa6b2);
  }

  button:focus-visible,
  input:focus-visible,
  select:focus-visible,
  textarea:focus-visible {
    outline: 2px solid var(--primary-color, #4a91c4);
    outline-offset: 2px;
  }

  @media (max-width: 560px) {
    .grid2,
    .grid3,
    .toggle-grid {
      grid-template-columns: 1fr;
    }
  }
`, dd = class extends N {
	static {
		this.styles = ud;
	}
	set hass(e) {
		this._hass = e, this.requestUpdate();
	}
	get hass() {
		return this._hass;
	}
	setConfig(e) {
		this._config = no(e), this.requestUpdate();
	}
	cloneConfig() {
		let e = this._config;
		if (!e) throw Error("Editor wurde ohne Konfiguration geöffnet.");
		return {
			type: e.type,
			title: e.title,
			children: e.children.map((e) => ({ ...e })),
			display: { ...e.display },
			cache: { ...e.cache },
			appearance: { ...e.appearance },
			exam_detection: {
				...e.exam_detection,
				keywords: [...e.exam_detection.keywords]
			},
			status_colors: { ...e.status_colors }
		};
	}
	commit(e) {
		this._config = e, this.dispatchEvent(new CustomEvent("config-changed", {
			detail: { config: e },
			bubbles: !0,
			composed: !0
		})), this.requestUpdate();
	}
	updateTitle(e) {
		let t = this.cloneConfig();
		t.title = Q(e), this.commit(t);
	}
	patchSection(e, t) {
		let n = this.cloneConfig();
		n[e] = {
			...n[e],
			...t
		}, this.commit(n);
	}
	updateChild(e, t) {
		let n = this.cloneConfig(), r = n.children[e];
		if (!r) return;
		let i = {
			...r,
			...t
		};
		[
			"avatar",
			"accent",
			"messages_entity"
		].forEach((e) => {
			let t = i[e];
			typeof t == "string" && t.trim() === "" && delete i[e];
		}), typeof i.name == "string" && (i.name = i.name.trim()), typeof i.device_id == "string" && (i.device_id = i.device_id.trim()), n.children[e] = i, this.commit(n);
	}
	addChild() {
		let e = this.cloneConfig();
		e.children.push({
			name: `Kind ${e.children.length + 1}`,
			device_id: ""
		}), this.commit(e);
	}
	removeChildAt(e) {
		let t = this.cloneConfig();
		t.children.splice(e, 1), this.commit(t);
	}
	moveChild(e, t) {
		let n = this.cloneConfig(), r = e + t;
		if (r < 0 || r >= n.children.length) return;
		let [i] = n.children.splice(e, 1);
		n.children.splice(r, 0, i), this.commit(n);
	}
	resetStatusColors() {
		this.patchSection("status_colors", { ...V });
	}
	resetStatusColor(e) {
		this.patchSection("status_colors", { [e]: V[e] });
	}
	resetAccent() {
		this.patchSection("appearance", { accent: ra.accent });
	}
	updateKeywords(e) {
		let t = Q(e).split(/[\n,;]+/).map((e) => e.trim()).filter(Boolean);
		this.patchSection("exam_detection", { keywords: t.length > 0 ? Array.from(new Set(t)) : [...ni] });
	}
	renderToggle(e, t, n, r) {
		return O`
      <label class="toggle-row">
        <span class="toggle-text">
          <span class="toggle-label">${e}</span>
          ${t ? O`<span class="toggle-hint">${t}</span>` : A}
        </span>
        <input type="checkbox" .checked=${n} @change=${r} />
      </label>
    `;
	}
	renderColorField(e, t, n, r) {
		return O`
      <div class="color-field">
        <span class="field-label">${e}</span>
        <div class="color-control">
          <input
            type="color"
            aria-label=${e}
            .value=${t}
            @change=${n}
          />
          <span class="color-code">${t}</span>
          ${r ? O`<button
                class="reset-btn"
                type="button"
                title="${e} auf Standardfarbe zurücksetzen"
                aria-label="${e} auf Standardfarbe zurücksetzen"
                @click=${r}
              >
                ↺
              </button>` : A}
        </div>
      </div>
    `;
	}
	renderChild(e, t, n, r, i) {
		let a = e.accent ?? r, o = e.name || `Kind ${t + 1}`, s = (e.device_id ?? "").trim(), c = s.length > 0 && !/^[0-9a-f]{32}$/i.test(s) ? "Erwartet wird eine 32-stellige Hex-ID ohne Leerzeichen. Bitte prüfen." : "", l = i.length === 0 || !e.messages_entity || i.includes(e.messages_entity);
		return O`
      <div
        class="child-card"
        role="group"
        aria-label="Kind ${t + 1}: ${o}"
      >
        <div class="child-head">
          <span class="child-title">
            <span class="dot" style=${`--child-dot:${a}`}></span>
            ${o}
          </span>
          <span class="child-actions">
            <button
              class="icon-btn move"
              type="button"
              title="Nach oben verschieben"
              aria-label="${o} nach oben verschieben"
              ?disabled=${t === 0}
              @click=${() => this.moveChild(t, -1)}
            >
              ${Z("arrowUp", 16)}
            </button>
            <button
              class="icon-btn move"
              type="button"
              title="Nach unten verschieben"
              aria-label="${o} nach unten verschieben"
              ?disabled=${t === n - 1}
              @click=${() => this.moveChild(t, 1)}
            >
              ${Z("arrowDown", 16)}
            </button>
            <button
              class="icon-btn danger"
              type="button"
              title="Kind entfernen"
              aria-label="${o} entfernen"
              @click=${() => this.removeChildAt(t)}
            >
              ${Z("close", 16)}
            </button>
          </span>
        </div>

        <div class="grid2">
          <div class="field">
            <label for=${`wtc-child-name-${t}`}>Name</label>
            <input
              id=${`wtc-child-name-${t}`}
              type="text"
              placeholder="z. B. Mia"
              autocomplete="off"
              .value=${e.name ?? ""}
              @change=${(e) => this.updateChild(t, { name: Q(e) })}
            />
          </div>
          <div class="field">
            <label for=${`wtc-child-device-${t}`}>WebUntis-Geräte-ID</label>
            <input
              id=${`wtc-child-device-${t}`}
              class="mono"
              type="text"
              placeholder="z. B. 0a1b2c3d4e5f60718293a4b5c6d7e8f9"
              spellcheck="false"
              autocomplete="off"
              aria-invalid=${c ? "true" : "false"}
              aria-describedby=${c ? `wtc-child-device-help-${t}` : A}
              .value=${e.device_id ?? ""}
              @change=${(e) => this.updateChild(t, { device_id: Q(e) })}
            />
            ${c ? O`<span
                  class="help warn"
                  id=${`wtc-child-device-help-${t}`}
                  role="status"
                >
                  ${c}
                </span>` : A}
          </div>
          <div class="field">
            <label for=${`wtc-child-avatar-${t}`}>Avatar (URL oder Emoji/Kürzel)</label>
            <input
              id=${`wtc-child-avatar-${t}`}
              type="text"
              placeholder="z. B. /local/mia.png oder E"
              autocomplete="off"
              .value=${e.avatar ?? ""}
              @change=${(e) => this.updateChild(t, { avatar: Q(e) })}
            />
          </div>
          <div class="field">
            <label for=${`wtc-child-messages-${t}`}>Mitteilungskalender (optional)</label>
            <input
              id=${`wtc-child-messages-${t}`}
              class="mono"
              type="text"
              list="wtc-calendar-entities"
              placeholder="calendar.mia_untis_prufungen"
              spellcheck="false"
              autocomplete="off"
              aria-describedby=${l ? A : `wtc-child-calendar-help-${t}`}
              .value=${e.messages_entity ?? ""}
              @change=${(e) => this.updateChild(t, { messages_entity: Q(e) })}
            />
            ${l ? A : O`<span
                  class="help warn"
                  id=${`wtc-child-calendar-help-${t}`}
                  role="status"
                >
                  Diese Entität ist aktuell nicht in Home Assistant vorhanden.
                </span>`}
          </div>
        </div>

        <div class="field">
          <span class="field-label">Akzentfarbe</span>
          <div class="color-control">
            <input
              type="color"
              aria-label="Akzentfarbe für ${o}"
              .value=${a}
              @change=${(e) => this.updateChild(t, { accent: Q(e) })}
            />
            <span class="color-code">${e.accent ? e.accent : "Standard"}</span>
            ${e.accent ? O`<button
                  class="reset-btn"
                  type="button"
                  aria-label="Akzentfarbe für ${o} auf Standard zurücksetzen"
                  @click=${() => this.updateChild(t, { accent: "" })}
                >
                  Standardfarbe
                </button>` : A}
          </div>
        </div>
      </div>
    `;
	}
	render() {
		let e = this._config;
		if (!e) return O``;
		let t = e, n = cd(this._hass), r = z(t.display.start_time), i = z(t.display.end_time), a = r !== void 0 && i !== void 0 && i <= r, o = Object.keys(V).some((e) => t.status_colors[e] !== V[e]);
		return O`
      <div class="editor">
        <datalist id="wtc-calendar-entities">
          ${n.map((e) => O`<option value=${e}></option>`)}
        </datalist>
        <section class="section" aria-labelledby="wtc-sec-general">
          <h3 class="section-title" id="wtc-sec-general">Allgemein</h3>
          <div class="grid2">
            <div class="field">
              <label for="wtc-title">Titel</label>
              <input
                id="wtc-title"
                type="text"
                placeholder="Familien-Stundenplan"
                .value=${t.title}
                @change=${(e) => this.updateTitle(e)}
              />
            </div>
            <div class="field">
              <label for="wtc-theme">Design</label>
              <select
                id="wtc-theme"
                @change=${(e) => this.patchSection("appearance", { theme: Q(e) === "light" ? "light" : "dark" })}
              >
                <option value="dark" ?selected=${t.appearance.theme === "dark"}>Dunkel</option>
                <option value="light" ?selected=${t.appearance.theme === "light"}>Hell</option>
              </select>
            </div>
          </div>
          <div class="grid2">
            <div class="field">
              <span class="field-label">Akzentfarbe</span>
              <div class="color-control">
                <input
                  type="color"
                  aria-label="Akzentfarbe"
                  .value=${t.appearance.accent}
                  @change=${(e) => this.patchSection("appearance", { accent: Q(e) })}
                />
                <span class="color-code">${t.appearance.accent}</span>
                ${t.appearance.accent === ra.accent ? A : O`<button
                      class="reset-btn"
                      type="button"
                      @click=${() => this.resetAccent()}
                    >
                      Standard
                    </button>`}
              </div>
            </div>
            <div class="toggle-grid">
              ${this.renderToggle("Hoher Kontrast", "Kräftigere Farben und Linien", t.appearance.high_contrast, (e) => this.patchSection("appearance", { high_contrast: $(e) }))}
              ${this.renderToggle("Kompakt", "Engere Zeitachse und Spalten", t.appearance.compact, (e) => this.patchSection("appearance", { compact: $(e) }))}
            </div>
          </div>
        </section>

        <section class="section" aria-labelledby="wtc-sec-children">
          <h3 class="section-title" id="wtc-sec-children">Kinder</h3>
          <p class="section-hint">
            Jedes Kind wird über seine WebUntis-Geräte-ID geladen. Die ID steht in Home Assistant
            unter Einstellungen → Geräte &amp; Dienste → WebUntis. Mit den Pfeilen lässt sich die
            Reihenfolge der Spalten ändern.
          </p>
          ${t.children.length === 0 ? O`<div class="empty-children">
                Noch keine Kinder hinzugefügt. Füge mindestens ein Kind hinzu, damit der
                Stundenplan geladen wird.
              </div>` : O`<div class="child-list">
                ${t.children.map((e, r) => this.renderChild(e, r, t.children.length, t.appearance.accent, n))}
              </div>`}
          <button class="add-btn" type="button" @click=${() => this.addChild()}>
            ${Z("plus", 16)} Kind hinzufügen
          </button>
        </section>

        <section class="section" aria-labelledby="wtc-sec-display">
          <h3 class="section-title" id="wtc-sec-display">Anzeige</h3>
          <div class="grid2">
            <div class="field">
              <label for="wtc-default-view">Starttag beim Öffnen</label>
              <select
                id="wtc-default-view"
                @change=${(e) => this.patchSection("display", { default_view: Q(e) === "week" ? "week" : "today" })}
              >
                <option value="today" ?selected=${t.display.default_view === "today"}>
                  Heutiger Tag
                </option>
                <option value="week" ?selected=${t.display.default_view === "week"}>
                  Wochenstart (Montag)
                </option>
              </select>
              <span class="help">
                Am Wochenende öffnet die Karte immer die kommende Schulwoche.
              </span>
            </div>
            <div class="field">
              <label for="wtc-default-layout">Standard-Ansicht</label>
              <select
                id="wtc-default-layout"
                @change=${(e) => {
			let t = Q(e);
			this.patchSection("display", { default_layout: t === "timeline" || t === "agenda" ? t : "auto" });
		}}
              >
                <option value="auto" ?selected=${t.display.default_layout === "auto"}>
                  Automatisch (Smartphone: Liste, sonst Zeitplan)
                </option>
                <option value="timeline" ?selected=${t.display.default_layout === "timeline"}>
                  Zeitplan (Zeitachse)
                </option>
                <option value="agenda" ?selected=${t.display.default_layout === "agenda"}>
                  Listenansicht
                </option>
              </select>
              <span class="help">
                Gilt beim Öffnen der Karte. Über die Ansichts-Schaltfläche im Kopfbereich
                lässt sich jederzeit umschalten.
              </span>
            </div>
          </div>
          <div class="grid2">
            <div class="field">
              <label for="wtc-start-time">Frühester Zeitpunkt (optional)</label>
              <input
                id="wtc-start-time"
                type="time"
                step="300"
                .value=${t.display.start_time}
                aria-invalid=${a ? "true" : "false"}
                @change=${(e) => this.patchSection("display", { start_time: Q(e) })}
              />
            </div>
            <div class="field">
              <label for="wtc-end-time">Spätester Zeitpunkt (optional)</label>
              <input
                id="wtc-end-time"
                type="time"
                step="300"
                .value=${t.display.end_time}
                aria-invalid=${a ? "true" : "false"}
                @change=${(e) => this.patchSection("display", { end_time: Q(e) })}
              />
            </div>
          </div>
          <span class=${`help ${a ? "warn" : ""}`} role=${a ? "alert" : A}>
            ${a ? "Der späteste Zeitpunkt muss nach dem frühesten liegen. Die Zeitachse nutzt sonst automatisch den sichtbaren Zeitraum." : "Leer lassen berechnet den Zeitraum automatisch aus den sichtbaren Stunden. Ein fester Zeitraum erweitert die Achse bei Bedarf."}
          </span>
          <div class="toggle-grid">
            ${this.renderToggle("Lehrkraft anzeigen", "Name unter dem Fach", t.display.show_teacher, (e) => this.patchSection("display", { show_teacher: $(e) }))}
            ${this.renderToggle("Raum anzeigen", "Raum unter dem Fach", t.display.show_room, (e) => this.patchSection("display", { show_room: $(e) }))}
            ${this.renderToggle("Aktuelle Uhrzeit", "Linie und laufende Stunde im heutigen Plan", t.display.show_current_time, (e) => this.patchSection("display", { show_current_time: $(e) }))}
            ${this.renderToggle("Schulende anzeigen", "Im Kopf jeder Kinderspalte", t.display.show_school_end, (e) => this.patchSection("display", { show_school_end: $(e) }))}
            ${this.renderToggle("Prüfungshinweise", "Bestätigte und vermutete Prüfungen", t.display.show_exam_indicators, (e) => this.patchSection("display", { show_exam_indicators: $(e) }))}
            ${this.renderToggle("Blocknummern", "Laufende Nummer je Zeitblock vor der Uhrzeit", t.display.show_lesson_number, (e) => this.patchSection("display", { show_lesson_number: $(e) }))}
            ${this.renderToggle("Hinweise & Ereignisse", "z. B. Schulschluss oder Klassenlehrerstunde", t.display.show_events, (e) => this.patchSection("display", { show_events: $(e) }))}
          </div>
        </section>

        <section class="section" aria-labelledby="wtc-sec-exam">
          <h3 class="section-title" id="wtc-sec-exam">Prüfungserkennung</h3>
          ${this.renderToggle("Prüfungserkennung aktiv", "Erkennt Prüfungen anhand von WebUntis-Daten und Schlüsselwörtern", t.exam_detection.enabled, (e) => this.patchSection("exam_detection", { enabled: $(e) }))}
          <div class="field">
            <label for="wtc-threshold">
              Mindest-Konfidenz für vermutete Prüfungen:
              <span class="range-value">${Math.round(t.exam_detection.threshold * 100)} %</span>
            </label>
            <div class="range-row">
              <input
                id="wtc-threshold"
                type="range"
                min="0.1"
                max="0.95"
                step="0.05"
                .value=${String(t.exam_detection.threshold)}
                @change=${(e) => this.patchSection("exam_detection", { threshold: ld(e, t.exam_detection.threshold) })}
              />
              <span class="range-value">${Math.round(t.exam_detection.threshold * 100)} %</span>
            </div>
            <span class="help">
              Als „bestätigt“ gelten nur Prüfungen, die WebUntis selbst als Prüfung kennzeichnet.
              Alles andere bleibt ein Verdacht („Prüfung?“).
            </span>
          </div>
          <div class="field">
            <label for="wtc-keywords">Schlüsselwörter (eins pro Zeile oder mit Komma getrennt)</label>
            <textarea
              id="wtc-keywords"
              rows="6"
              spellcheck="false"
              .value=${t.exam_detection.keywords.join("\n")}
              @change=${(e) => this.updateKeywords(e)}
            ></textarea>
            <span class="help">
              Groß-/Kleinschreibung spielt keine Rolle. Leer lassen setzt die Standardliste
              (Klassenarbeit, Klausur, Test, KA, Exam, …) zurück.
            </span>
          </div>
        </section>

        <section class="section" aria-labelledby="wtc-sec-cache">
          <h3 class="section-title" id="wtc-sec-cache">Cache &amp; Aktualisierung</h3>
          <div class="grid3">
            <div class="field">
              <label for="wtc-tt-timetable">Stundenplan-Cache (Sek.)</label>
              <input
                id="wtc-tt-timetable"
                type="number"
                min="10"
                max="86400"
                step="10"
                .value=${String(t.cache.timetable_ttl)}
                @change=${(e) => this.patchSection("cache", { timetable_ttl: ld(e, t.cache.timetable_ttl) })}
              />
            </div>
            <div class="field">
              <label for="wtc-tt-messages">Mitteilungs-Cache (Sek.)</label>
              <input
                id="wtc-tt-messages"
                type="number"
                min="10"
                max="86400"
                step="10"
                .value=${String(t.cache.messages_ttl)}
                @change=${(e) => this.patchSection("cache", { messages_ttl: ld(e, t.cache.messages_ttl) })}
              />
            </div>
            <div class="field">
              <label for="wtc-refresh">Prüfintervall (Sek.)</label>
              <input
                id="wtc-refresh"
                type="number"
                min="15"
                max="3600"
                step="5"
                .value=${String(t.cache.refresh_interval)}
                @change=${(e) => this.patchSection("cache", { refresh_interval: ld(e, t.cache.refresh_interval) })}
              />
            </div>
          </div>
          <span class="help">
            Die Karte lädt nur neu, wenn der Cache abgelaufen ist, und zeigt bei Fehlern weiter die
            zuletzt erfolgreich geladenen Daten als „Veraltet“ an.
          </span>
        </section>

        <section class="section" aria-labelledby="wtc-sec-colors">
          <div class="section-head">
            <h3 class="section-title" id="wtc-sec-colors">Statusfarben</h3>
            ${o ? O`<button class="reset-btn" type="button" @click=${() => this.resetStatusColors()}>
                  Alle auf Standard zurücksetzen
                </button>` : A}
          </div>
          <div class="grid3">
            ${this.renderColorField("Regulär", t.status_colors.regular, (e) => this.patchSection("status_colors", { regular: Q(e) }), t.status_colors.regular === V.regular ? void 0 : () => this.resetStatusColor("regular"))}
            ${this.renderColorField("Vertretung", t.status_colors.substitution, (e) => this.patchSection("status_colors", { substitution: Q(e) }), t.status_colors.substitution === V.substitution ? void 0 : () => this.resetStatusColor("substitution"))}
            ${this.renderColorField("Geändert", t.status_colors.modified, (e) => this.patchSection("status_colors", { modified: Q(e) }), t.status_colors.modified === V.modified ? void 0 : () => this.resetStatusColor("modified"))}
            ${this.renderColorField("Entfall", t.status_colors.cancelled, (e) => this.patchSection("status_colors", { cancelled: Q(e) }), t.status_colors.cancelled === V.cancelled ? void 0 : () => this.resetStatusColor("cancelled"))}
            ${this.renderColorField("Prüfung", t.status_colors.exam, (e) => this.patchSection("status_colors", { exam: Q(e) }), t.status_colors.exam === V.exam ? void 0 : () => this.resetStatusColor("exam"))}
          </div>
          <span class="help">
            Die Farben werden für Status-Badges, Rahmen und Zeitblöcke verwendet. Einzelne
            Farben lassen sich über die Zurücksetzen-Schaltfläche wiederherstellen.
          </span>
        </section>
      </div>
    `;
	}
};
customElements.get("webuntis-timetable-card-editor") || customElements.define("webuntis-timetable-card-editor", dd), customElements.get("webuntis-timetable-card") || customElements.define("webuntis-timetable-card", sd), window.customCards = window.customCards || [], window.customCards.some((e) => e.type === "webuntis-timetable-card") || window.customCards.push({
	type: "webuntis-timetable-card",
	name: "WebUntis Timetable Card",
	description: "Stundenplan für mehrere Kinder"
});
export { sd as WebuntisTimetableCard, dd as WebuntisTimetableCardEditor };
