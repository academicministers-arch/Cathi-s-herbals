import json, os, re, time
from urllib.parse import quote
from markupsafe import Markup
from flask import Flask, render_template, abort, request, jsonify, send_from_directory

app = Flask(__name__)
BASE = os.path.dirname(os.path.abspath(__file__))
PRODUCTS = json.load(open(os.path.join(BASE, "data", "products.json"), encoding="utf-8"))
for _p in PRODUCTS:   # lighter picture for cards/cart/categories (made by tools/process_images.py); falls back to the full image
    _t = "images/products/thumbs/" + os.path.basename(_p["image"])
    _p["thumb"] = _t if os.path.exists(os.path.join(BASE, "static", _t)) else _p["image"]

# ---- Edit these details in one place ----
CONFIG = dict(
    brand="Cathi's Herbals",
    tagline="Organic, time-tested, safe, effective bodycare",
    wa_number="256751657887",
    phone="+256 751 657887",
    email="cathsherbals@cathisherbals.store",
    catalogue="https://wa.me/c/256751657887",
    instagram="https://www.instagram.com/cathis.herbals/",
    facebook="https://www.facebook.com/catherine.imekedet.5/",
    handle="Cathi's Herbals",  # Instagram / Facebook name
)
LOCATIONS = [
    ("Kampala", 0.3476, 32.5825), ("Entebbe", 0.0512, 32.4637), ("Jinja", 0.4244, 33.2041),
    ("Masaka", -0.3136, 31.7409), ("Mbarara", -0.6072, 30.6545), ("Mbale", 1.0821, 34.1751),
    ("Gulu", 2.7746, 32.2990), ("Fort Portal", 0.6710, 30.2750),
]

def wa(text):
    return f"https://wa.me/{CONFIG['wa_number']}?text={quote(text)}"

def order_link(p):
    price = f"UGX {p['price']:,}" if p["price"] else "please confirm price"
    size = f"\nSize: {p['size']}" if p["size"] else ""
    return wa(f"Hello {CONFIG['brand']},\n\nI would like to order:\n\nProduct: {p['name']}{size}\nPrice: {price}\n\nPlease confirm availability and delivery information.")

ICONS = {
    "leaf": '<path d="M5 19C5 9 11 4 20 4c0 9-5 15-15 15zM5 19l8-8"/>',
    "drop": '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
    "spark": '<path d="M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/>',
    "heart": '<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.5A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/>',
    "shield": '<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/><path d="M9 12l2 2 4-4"/>',
    "truck": '<path d="M2 6h11v9H2zM13 9h4l3 3v3h-7z"/><circle cx="6" cy="17" r="2"/><circle cx="16" cy="17" r="2"/>',
    "check": '<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>',
    "pin": '<path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    "mail": '<path d="M3 5h18v14H3zM3 6l9 7 9-7"/>',
    "phone": '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    "hand": '<path d="M7 12V6a1.5 1.5 0 0 1 3 0v5m0-1V4.5a1.5 1.5 0 0 1 3 0V11m0-1V6a1.5 1.5 0 0 1 3 0v8c0 4-2 6-5 6s-5-2-6-5l-1-3a1.5 1.5 0 0 1 3-1z"/>',
    "up": '<path d="M12 19V5M5 12l7-7 7 7"/>',
    "send": '<path d="M21 3L3 11l7 3 3 7z"/><path d="M10 14l11-11"/>',
}

def ic(name, s=26):
    return Markup(f'<svg class="ic" width="{s}" height="{s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{ICONS[name]}</svg>')

app.jinja_env.globals.update(order_link=order_link, wa=wa, ic=ic)

@app.context_processor
def inject():
    woman = "images/hero-woman.jpg" if os.path.exists(os.path.join(BASE, "static", "images", "hero-woman.jpg")) else "images/hero-woman.svg"
    return dict(C=CONFIG, woman=woman, categories=sorted({p["category"] for p in PRODUCTS}))

# Replace the sample entries with real customer feedback (set "sample": False)
TESTIMONIALS = [
    {"name": "Sample customer", "text": "Replace this with a real customer review about a Cathi's Herbals product.", "sample": True},
    {"name": "Sample customer", "text": "Add real testimonials here once customers have shared their feedback.", "sample": True},
    {"name": "Sample customer", "text": "Each testimonial appears as a card on the home page.", "sample": True},
]

@app.route("/")
def home():
    featured = [p for p in PRODUCTS if p["id"] in (20, 8, 30, 25, 26, 29)]
    ids = {"Face & Skin": 5, "Hair Care": 25, "Soaps & Body": 20, "Oils": 19, "Beard & Men": 34, "Wellness": 9}
    catimgs = {c: next(p["thumb"] for p in PRODUCTS if p["id"] == i) for c, i in ids.items()}
    catinfo = [(c, im, sum(p["category"] == c for p in PRODUCTS)) for c, im in catimgs.items()]
    return render_template("index.html", featured=featured, catinfo=catinfo, count=len(PRODUCTS), locations=LOCATIONS,
                           key=os.environ.get("MAPTILER_API_KEY", ""), testimonials=TESTIMONIALS, hero=next(p for p in PRODUCTS if p["id"] == 5))

@app.route("/products")
def products():
    return render_template("products.html", products=PRODUCTS)

@app.route("/product/<slug>")
def product(slug):
    p = next((x for x in PRODUCTS if x["slug"] == slug), None) or abort(404)
    related = [x for x in PRODUCTS if x["category"] == p["category"] and x is not p][:4]
    return render_template("product.html", p=p, related=related)

@app.route("/about")
def about(): return render_template("about.html")

@app.route("/delivery")
def delivery():
    return render_template("delivery.html", locations=LOCATIONS, key=os.environ.get("MAPTILER_API_KEY", ""))

@app.route("/contact")
def contact(): return render_template("contact.html")

@app.route("/faq")
def faq(): return render_template("faq.html")

@app.errorhandler(404)
def nf(e): return render_template("base.html", content404=True), 404


# ---------------- Chat assistant (Groq, with built-in fallback) ----------------
HITS = {}
def limited(ip, n=20, per=60):
    now = time.time()
    HITS[ip] = [t for t in HITS.get(ip, []) if now - t < per]
    HITS[ip].append(now)
    return len(HITS[ip]) > n

def catalogue_text():
    return "\n".join(f"- {p['name']} | {p['category']} | {'UGX {:,}'.format(p['price']) if p['price'] else 'price on request'}"
                     f"{' | ' + p['size'] if p['size'] else ''} | {p['description']} | Listed benefits: {'; '.join(p.get('benefits') or [])} | /product/{p['slug']}" for p in PRODUCTS)

def system_prompt():
    return ("You are Herbal Guardian, the friendly, curious, professional botanical guide on the Cathi's Herbals website (organic, time-tested, safe, effective bodycare in Uganda). "
            "About the business: a small eco-friendly 'green' enterprise crafting and formulating high quality, skin-safe, hand-made herbal cosmetics and bodycare products for healthy skin, hair and well-being, "
            "using African herbal knowledge, research and availability; sustainable and cruelty-free. Product line: skincare (lotion, serums, masks, toners, cleansers, body oils); haircare (non-stripping shampoo bars, conditioners, hair masks, oils); "
            "ingestibles (teas, dry fruit powder); formulation classes; and consultation. For classes and consultations, direct customers to WhatsApp. "
            "Use ONLY the catalogue below as your source of truth for products, prices and sizes. If something is not in it, say you don't have that information and suggest asking on WhatsApp "
            f"{CONFIG['phone']}. Never invent ingredients, prices, availability, clinical evidence, medical benefits or delivery guarantees. "
            "Do not diagnose skin conditions or present products as medical treatments; for medical concerns advise seeing a qualified healthcare professional. "
            "Delivery: customers must confirm availability, fees and timing on WhatsApp. Ordering: add items to the cart and use Checkout on WhatsApp, or tap Order on any product. "
            "You may give general botanical education, clearly separated from claims about our products. Never promise cures. Recommend products by asking about preferences. Site pages: /products /about /delivery /faq /contact. "
            "Keep answers short, warm and professional. When recommending a product, include its link path.\n\nCATALOGUE:\n" + catalogue_text()
            + "\n\nFAQ PAGE SOURCE:\n" + open(os.path.join(BASE, "templates", "faq.html"), encoding="utf-8").read())

STOP = {"what","which","have","with","that","this","show","need","want","your","price","cost","much","product","products","please","about","tell","best","good","for","the"}
MED = ("eczema","psoriasis","infection","rash","disease","diagnos","medical","cure","treat")

def fallback(q):
    l = q.lower()
    wa_link = f"https://wa.me/{CONFIG['wa_number']}"
    if re.fullmatch(r"\W*(hi|hello|hey|good (morning|afternoon|evening))\W*", l):
        return "Hello! I can help you find products, prices, delivery and how to order. What are you looking for?"
    if any(m in l for m in MED) or any(w in l for w in ("pregnan", "allerg", "medication", "pain")):
        return "I can't diagnose or recommend treatment. Please speak to a doctor, pharmacist or other qualified healthcare professional. If it is severe or urgent, seek care now. You can still browse our bodycare here: /products"
    if l in ("explore herbal products", "product information"):
        return "Which interests you: " + ", ".join(sorted({p["category"] for p in PRODUCTS})) + "? Name a product or ingredient, or browse all: /products"
    if l in ("learn about herbs", "wellness education"):
        return "Name a herb or ingredient, such as rosemary, aloe vera, baobab or tea tree, and I'll show the products that list it. Common questions are here: /faq"
    if "faq" in l or "question" in l:
        return "You'll find common questions here: /faq"
    if any(w in l for w in ("deliver", "shipping", "ship ")):
        return f"We serve many towns in Uganda, including Kampala, Entebbe, Jinja, Masaka, Mbarara, Mbale, Gulu and Fort Portal. Availability, fees and timing are confirmed per order, so please message us on WhatsApp: {wa_link}"
    if "class" in l or "consult" in l or "formulat" in l:
        return f"We offer formulation classes and consultations. Please message us on WhatsApp to ask about classes or book a consultation: {wa_link}"
    if any(w in l for w in ("contact", "phone", "call", "whatsapp", "number", "reach")):
        return f"You can reach us on WhatsApp or phone at {CONFIG['phone']}: {wa_link}"
    if any(w in l for w in ("how do i order", "how to order", "order", "pay", "payment", "checkout")):
        return f"Add items to your cart and tap Checkout on WhatsApp, or press the WhatsApp button on any product. We confirm availability, payment and delivery with you there: {wa_link}"
    if "price" in l or "cost" in l or "how much" in l:
        pr = sorted(p["price"] for p in PRODUCTS if p["price"])
        return f"Prices are in UGX, from about {pr[0]:,} to {pr[-1]:,}. Tell me a product name and I'll share its price, or see the Products page: /products"
    words = [w for w in re.findall(r"[a-z]+", l) if len(w) > 3 and w not in STOP]
    scored = sorted(((sum(w in (p["name"] + " " + p["category"] + " " + p["description"]).lower() for w in words), p) for p in PRODUCTS), key=lambda x: -x[0])
    top = [p for s, p in scored if s > 0][:3]
    if top:
        lines = [f"- {p['name']} ({'UGX {:,}'.format(p['price']) if p['price'] else 'ask for price'}): /product/{p['slug']}" for p in top]
        extra = "\n\nI can't give medical advice. For skin or health concerns, please see a qualified healthcare professional." if any(m in l for m in MED) else ""
        return "Here is what I found:\n" + "\n".join(lines) + extra
    if "product" in l or "range" in l or "sell" in l:
        return "We offer organic, handmade bodycare: " + ", ".join(sorted({p["category"] for p in PRODUCTS})) + ". Tell me what you need, or browse everything here: /products"
    return f"I couldn't find that in our catalogue. You can browse all products on the Products page or ask us on WhatsApp: {wa_link}"

@app.post("/api/chat")
def chat():
    if limited(request.remote_addr or "x"):
        return jsonify(reply="You are sending messages very quickly. Please wait a moment and try again."), 429
    data = request.get_json(silent=True) or {}
    msgs = [{"role": m["role"], "content": str(m.get("content", ""))[:600]} for m in (data.get("messages") or [])[-10:]
            if isinstance(m, dict) and m.get("role") in ("user", "assistant")]
    if not msgs or msgs[-1]["role"] != "user":
        return jsonify(error="empty"), 400
    key = os.environ.get("GROQ_API_KEY")
    if key:
        try:
            from groq import Groq
            r = Groq(api_key=key).chat.completions.create(
                model=os.environ.get("GROQ_MODEL", "llama-3.1-8b-instant"),
                messages=[{"role": "system", "content": system_prompt()}] + msgs, temperature=0.3, max_tokens=400)
            return jsonify(reply=r.choices[0].message.content)
        except Exception as e:
            app.logger.warning("Groq error: %s", e)
    return jsonify(reply=fallback(msgs[-1]["content"]))

# Favicon at the site root (Google and browsers look for /favicon.ico)
@app.route("/favicon.ico")
def favicon():
    return send_from_directory(os.path.join(BASE, "static", "favicon"), "favicon.ico",
                               mimetype="image/vnd.microsoft.icon", max_age=60 * 60 * 24 * 7)

# ---------------- Search engines (sitemap and robots) ----------------
SITE_URL = "https://cathi-s-herbals.onrender.com"

@app.route("/sitemap.xml")
def sitemap():
    paths = ["/", "/products", "/about", "/delivery", "/faq", "/contact"]
    paths += ["/product/" + quote(p["slug"]) for p in PRODUCTS]
    urls = "".join(f"<url><loc>{SITE_URL}{x}</loc></url>" for x in paths)
    xml = ('<?xml version="1.0" encoding="UTF-8"?>'
           '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + urls + "</urlset>")
    return app.response_class(xml, mimetype="application/xml")

@app.route("/robots.txt")
def robots():
    return app.response_class(f"User-agent: *\nAllow: /\nSitemap: {SITE_URL}/sitemap.xml\n",
                              mimetype="text/plain")

@app.route("/google56d6260d12f2903f.html")
def google_verify():   # Google Search Console ownership check; keep this
    return "google-site-verification: google56d6260d12f2903f.html"

if __name__ == "__main__":
    app.run(debug=True)
