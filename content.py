"""
All the words on the website live in this file.
Edit text here, save, and the site updates (restart the app, or run build_static.py again).

Nothing in this file is shown as raw HTML: every value is escaped automatically,
so it is safe to type any text you like.
"""

BUSINESS = {
    "name": "ProFix Plumbing Services",
    "short": "ProFix",
    # WhatsApp / phone number in international format, digits only (no +, no spaces)
    "phone": "263786215982",
    "phone_display": "+263 78 621 5982",
    "tagline": "Plumbing and tiling for homes, offices and new builds.",
    # Your website address once it is live, e.g. "https://www.profixplumbing.co.zw"
    "site_url": "",
}

# key = icon name (see templates/_icons.html), title, description
SERVICES = [
    {"icon": "leak", "title": "Leaks and burst pipes",
     "text": "Dripping taps, leaking joints, burst pipes and hidden leaks pushing up your water bill."},
    {"icon": "drain", "title": "Drains, toilets and septic tanks",
     "text": "Sinks, showers, toilets and outside drains cleared, and septic tanks built and connected."},
    {"icon": "geyser", "title": "Geysers and water heaters",
     "text": "Electric and solar geyser installation, replacement, element and thermostat repairs, and pressure valves."},
    {"icon": "bath", "title": "Bathrooms and kitchens",
     "text": "Toilets, basins, showers, baths, sinks and mixers fitted neatly and sealed properly."},
    {"icon": "tank", "title": "Tanks, pumps and water filters",
     "text": "Water tank and pump connections, 3-stage water filter systems, pressure systems and borehole plumbing."},
    {"icon": "pipe", "title": "New builds and renovations",
     "text": "Full plumbing for new houses, extensions and renovations, from first fix to finish."},
]

TILING = {
    "title": "Floor and wall tiling",
    "text": ("ProFix also lays tiles. Bathrooms, kitchens, floors and splashbacks, "
             "so the same team can do the plumbing and the finish."),
    "items": ["Bathroom walls and floors", "Kitchen splashbacks", "Floor tiling",
              "Shower areas", "Re-grouting and repairs"],
}

STEPS = [
    ("Message us on WhatsApp", "Tell us what is wrong and where. A photo or short video helps us understand it quickly."),
    ("Get a clear quote", "We look at the job and agree a price with you before any work starts."),
    ("Fixed, tested, cleaned up", "We do the work, test it with you there, and leave the place tidy."),
]

# ===== OUR WORK =====
# To add a job photo:
#   1. Copy the photo into  static/images/work/   (JPG, PNG or WebP)
#   2. Put its file name in "img", e.g. "img": "geyser-job.jpg"
#      Several photos of the same job? Use "imgs": ["photo1.jpg", "photo2.jpg"] and they become a slider.
#   3. Set the title, place and category (one of the keys in WORK_CATEGORIES)
WORK_CATEGORIES = {
    "all": "All jobs",
    "leaks": "Leaks",
    "drains": "Drains and septic tanks",
    "geysers": "Geysers",
    "installs": "Installations",
    "filters": "Water filters",
    "tanks": "Tanks, pumps and boreholes",
    "tiling": "Tiling",
}
WORKS = [
    {"cat": "filters", "title": "3-stage water filter installation",
     "place": "Three filter housings fitted in line with the pressure pump.",
     "imgs": ["water-filter-3-stage.jpg", "water-filter-fitting.jpg"]},
    {"cat": "tanks", "title": "JoJo tank and booster pump installation",
     "place": "Tank set up on its stand, with a booster pump connected to the outlet.",
     "imgs": ["jojo-tank-stand.jpg", "jojo-pump-fitting.jpg"]},
    {"cat": "tanks", "title": "Borehole and JoJo tank installation",
     "place": "Tank raised on a steel stand, and solar panels set up to power the borehole pump.",
     "imgs": ["borehole-tank-stand.jpg", "borehole-solar-panels.jpg"]},
    {"cat": "installs", "title": "Bath tub installation",
     "place": "Bath tub fitted with a mixer tap and hand shower.",
     "img": "bath-tub.jpg"},
    {"cat": "drains", "title": "Septic tank installation",
     "place": "Brick septic tank built, with the inlet pipe fitted.",
     "img": "septic-tank.jpg"},
    {"cat": "geysers", "title": "Solar geyser installation",
     "place": "Solar geyser mounted on its stand on the roof.",
     "img": "solar-geyser.jpg"},
]

WHY = [
    ("Upfront pricing", "You agree the price before we pick up a tool."),
    ("Done right first time", "Quality fittings and careful work, so you are not calling back for the same problem."),
    ("Tested in front of you", "We run the water and show you the job working before we leave."),
    ("Clean and respectful", "Your home is treated with care and left tidy."),
]

# ===== REVIEWS =====
# Only add real reviews from real customers (with their permission).
# Empty entries show as "Customer review coming soon".
REVIEWS = [
    {"text": "", "name": "", "place": ""},
    {"text": "", "name": "", "place": ""},
    {"text": "", "name": "", "place": ""},
]

FAQS = [
    ("How do I get a quote?",
     "Send us a WhatsApp message with what is wrong, where you are and a photo if possible. "
     "We will reply with a quote or arrange to come and look."),
    ("Do you handle emergencies?",
     "Yes. For burst pipes and major leaks, message or call straight away and mark it as an emergency. "
     "Turn off your main water valve while you wait."),
    ("Do you also do tiling?",
     "Yes. We tile bathrooms, kitchens, floors and shower areas, and can do the plumbing and tiling as one job."),
    ("Do you supply the parts?",
     "We can supply all parts, fittings and tiles, or use ones you have already bought. "
     "Either way the cost is agreed before work starts."),
    ("Can you do a whole new house?",
     "Yes. We do full plumbing for new builds and renovations, from laying pipes to fitting the final taps and toilets."),
    ("Where is my main water valve?",
     "Usually near the water meter at the front boundary, or where the supply pipe enters the house. "
     "We can show you on any visit."),
]

# ===== EXAMPLE CHATS (animated section) =====
# These show visitors how a WhatsApp chat with ProFix goes. They are examples,
# and the page labels them that way. "c" = client, "p" = ProFix. photo=True shows a picture.
CHATS = [
    {"topic": "Burst pipe", "msgs": [
        ("c", "Hi, a pipe just burst in my kitchen and water is everywhere", False),
        ("p", "Close the main valve near the water meter first. Can you send a photo?", False),
        ("c", "Here it is", True),
        ("p", "Thanks. That joint needs replacing. Send your area and we'll give you a price.", False),
        ("c", "Sending my location now", False),
        ("p", "Got it. We'll confirm the price with you before we start.", False),
        ("c", "Great, thank you!", False),
    ]},
    {"topic": "Blocked drain", "msgs": [
        ("c", "Hello, my shower drain is blocked and the water won't go down", False),
        ("p", "We can clear that. Is it just the shower, or the basin too?", False),
        ("c", "Just the shower", False),
        ("p", "Okay. Send your area and we'll agree a price before we start.", False),
        ("c", "Here's my location", False),
        ("p", "Thanks. We'll send you the price before any work starts.", False),
        ("c", "Perfect, thanks", False),
    ]},
    {"topic": "Tiling", "msgs": [
        ("c", "Do you also do tiling? I want my bathroom floor redone", False),
        ("p", "Yes, we do. Send a photo of the floor and the room size.", False),
        ("c", "It's about 2 by 3 metres", False),
        ("p", "Thanks. We'll quote for the plumbing and the tiling together.", False),
        ("c", "Can you also move the basin to the other wall?", False),
        ("p", "Yes, we can. We'll include it in the same quote.", False),
        ("c", "Great, looking forward to it", False),
    ]},
    {"topic": "Geyser", "msgs": [
        ("c", "My geyser is dripping from the overflow pipe", False),
        ("p", "Switch it off at the distribution board. It may be the pressure valve.", False),
        ("c", "Done, it's off now", False),
        ("p", "Good. Send a photo of the geyser label and we'll quote.", False),
        ("c", "Here's the label", False),
        ("p", "Thanks. We'll check it and send you a price.", False),
        ("c", "Thank you!", False),
    ]},
]
