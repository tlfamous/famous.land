import type { Metadata } from "next";
import { requireAdminPage } from "@/lib/adminAuth";
import "../projects.css";

export const metadata: Metadata = {
  title: "Round wood-fired sauna · Famous Land",
  description: "Build log for an 8 ft round wood-fired sauna on Lake Monomonac, Winchendon MA: design, mockups, timeline, HUUM specs, materials, expenses and decisions.",
  robots: { index: false, follow: false, nocache: true }
};

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function SaunaProjectPage() {
  await requireAdminPage("/projects/sauna");

  return (
    <div className="pj-root pj-wrap">
  <div className="pj-hero">
    <p className="pj-eyebrow"><a href="/projects">Projects</a> / Sauna</p>
    <h1>Round wood-fired sauna</h1>
    <p className="pj-lede">An 8 ft round sauna with one squared-off corner, heated by a HUUM HIVE Flow wood stove, on the patio at Lake Monomonac, Winchendon MA.</p>
    <p><span className="pj-pill">In progress</span><span className="pj-pill pj-muted">Updated Nov 30, 2026</span></p>
    <ul className="pj-toc">
      <li><a href="#overview">Overview</a></li>
      <li><a href="#mockups">Mockups</a></li>
      <li><a href="#timeline">Build timeline</a></li>
      <li><a href="#stove">HUUM stove</a></li>
      <li><a href="#materials">Materials &amp; shopping</a></li>
      <li><a href="#expenses">Expenses</a></li>
      <li><a href="#decisions">Decision log</a></li>
      <li><a href="#open">Open items</a></li>
    </ul>
  </div>

  {/* 1. OVERVIEW */}
  <section className="pj-block" id="overview">
    <h2>Overview and current design</h2>
    <div className="pj-grid pj-two">
      <figure className="pj-feature">
        <a href="/projects-assets/sauna/renders/exterior-3q-v4.jpg"><img src="/projects-assets/sauna/renders/exterior-3q-v4.jpg" alt="Current design rendering: round sauna, vertical Harvest Honey siding, curved glass window left of the open entry, straight chimney pipe" width="1800" height="1200" /></a>
        <figcaption>Current design (rev 4), Nov 30, 2026. Concept render, not for construction.</figcaption>
      </figure>
      <dl className="pj-specs">
        <dt>Footprint</dt><dd>8 ft diameter circle with one quadrant squared off, about 53.7 sq ft</dd>
        <dt>Walls</dt><dd>9 ft tall, 2×4 studs at 16″ on center, CDX sheathing</dd>
        <dt>Siding</dt><dd>LP SmartSide ExpertFinish, Harvest Honey, installed vertically: 38 Series 6″ boards (5.84″ face) to follow the curve</dd>
        <dt>Window</dt><dd>Curved shower-door glass: two 24″ curved panes with a ½″ post between them. Glass is 6 ft tall and starts 6″ off the ground. Three-layer steam-bent cedar header. Glass is an American Standard Ovation Curve sliding shower door (bought).</dd>
        <dt>Sill</dt><dd>Alder inside, black PVC outside</dd>
        <dt>Roof</dt><dd>Reads flat from the side, finished with a thin copper ring at the top of the boards. Over the existing taped ZIP deck: a tapered XPS V-valley (≥ ¼″ per ft) with a ½″ HD polyiso cover board and 60-mil EPDM, draining to a scupper and a concealed downspout chase in the 12″ exterior vestibule, right of the door</dd>
        <dt>Chimney</dt><dd>Straight stainless pipe that rises inside the entry, so it's only visible above the roof</dd>
        <dt>Door</dt><dd>Glass door with alder frame, 27⅛″ × 75″ in a 28″ × 76″ rough opening (Finn Sauna quote #348). Gray-tint glass chosen Nov 24.</dd>
        <dt>Stove</dt><dd>HUUM HIVE Flow, 9.8 kW wood-fired</dd>
        <dt>Interior</dt><dd>Foil vapor barrier and 1×4 thermo-aspen tongue-and-groove (STS4)</dd>
        <dt>Slab</dt><dd>3″ concrete with welded wire mesh, over 2″ XPS foam on the patio</dd>
        <dt>Rainscreen</dt><dd>DRY-UP dimpled HDPE membrane (4″ × 65′ roll, DB-04-R) installed 4.5″ deep around the slab perimeter, separating the wall framing from the slab and giving water a drainage path, with 100% pure copper mesh tucked under the bottom at patio level as a rustproof, mouse-resistant bug and rodent screen</dd>
      </dl>
    </div>
  </section>

  {/* 2. MOCKUPS */}
  <section className="pj-block" id="mockups">
    <h2>Mockups</h2>
    <p>Rev 4 is the current design. Revs 1–3 are earlier iterations from the same day, kept to show how the design changed.</p>

    <h3>Current design: rev 4</h3>
    <figure className="pj-feature">
      <a href="/projects-assets/sauna/renders/elevations-v4.jpg"><img src="/projects-assets/sauna/renders/elevations-v4.jpg" alt="Rev 4 dimensioned west and south elevations" width="2200" height="1066" loading="lazy" /></a>
      <figcaption>Rev 4 elevations: 9 ft walls, 6 ft glass starting 6″ off the ground, flat roof with copper ring, plain straight chimney pipe, window turned toward the entry and clear of the patio wall.</figcaption>
    </figure>

    <h3>Earlier iterations</h3>
    <div className="pj-grid pj-gallery">
      <figure><a href="/projects-assets/sauna/renders/exterior-3q-v3.jpg"><img src="/projects-assets/sauna/renders/exterior-3q-v3.jpg" alt="Rev 3 render" width="1800" height="1200" loading="lazy" /></a><figcaption><span className="pj-pill pj-muted">Iteration</span> Rev 3: camera turned to the door and window; window moved clear of the patio wall.</figcaption></figure>
      <figure><a href="/projects-assets/sauna/renders/elevations-v3.jpg"><img className="pj-contain" src="/projects-assets/sauna/renders/elevations-v3.jpg" alt="Rev 3 elevations" width="2200" height="1066" loading="lazy" /></a><figcaption><span className="pj-pill pj-muted">Iteration</span> Rev 3 elevations.</figcaption></figure>
      <figure><a href="/projects-assets/sauna/renders/exterior-3q-v2.jpg"><img src="/projects-assets/sauna/renders/exterior-3q-v2.jpg" alt="Rev 2 render" width="1800" height="1200" loading="lazy" /></a><figcaption><span className="pj-pill pj-muted">Iteration</span> Rev 2: 9 ft walls, 6 ft glass, flat roof with copper ring, patio wall added.</figcaption></figure>
      <figure><a href="/projects-assets/sauna/renders/elevations-v2.jpg"><img className="pj-contain" src="/projects-assets/sauna/renders/elevations-v2.jpg" alt="Rev 2 elevations" width="2200" height="1066" loading="lazy" /></a><figcaption><span className="pj-pill pj-muted">Iteration</span> Rev 2 elevations.</figcaption></figure>
      <figure><a href="/projects-assets/sauna/renders/exterior-3q-v1.jpg"><img src="/projects-assets/sauna/renders/exterior-3q-v1.jpg" alt="Rev 1 render" width="1800" height="1200" loading="lazy" /></a><figcaption><span className="pj-pill pj-muted">Iteration</span> Rev 1: first look at vertical SmartSide on 8 ft walls, with a collar and rain cap on the chimney.</figcaption></figure>
      <figure><a href="/projects-assets/sauna/renders/elevations-v1.jpg"><img className="pj-contain" src="/projects-assets/sauna/renders/elevations-v1.jpg" alt="Rev 1 elevations" width="2200" height="1066" loading="lazy" /></a><figcaption><span className="pj-pill pj-muted">Iteration</span> Rev 1 elevations.</figcaption></figure>
    </div>

    <h3>Drawings</h3>
    <div className="pj-grid pj-gallery pj-drawings">
      <figure><a href="/projects-assets/sauna/drawings/floor-plan.jpg"><img src="/projects-assets/sauna/drawings/floor-plan.jpg" alt="Floor plan: round room with curved bench, heater against the partition wall, chimney in the outdoor entry, door in the partition" width="1300" height="990" loading="lazy" /></a><figcaption>Floor plan (Nov 26). Bench, heater, chimney in the entry, 28″ × 76″ door. Drawn before the gray-tint door glass was chosen.</figcaption></figure>
      <figure><a href="/projects-assets/sauna/drawings/door-elevation.jpg"><img src="/projects-assets/sauna/drawings/door-elevation.jpg" alt="Door elevation from outside: left-hand outswing, hinge on right, 27 1/8 by 75 inch door in 28 by 76 rough opening" width="1001" height="1099" loading="lazy" /></a><figcaption>Door elevation (Nov 26): left-hand outswing, hinge on the right viewed from outside. Drawn with the earlier 84″ wall height.</figcaption></figure>
      <figure><a href="/projects-assets/sauna/drawings/curved-window-framing.jpg"><img src="/projects-assets/sauna/drawings/curved-window-framing.jpg" alt="Curved window framing sheet: plan section, header section, sill section and divider post" width="2200" height="1637" loading="lazy" /></a><figcaption>Curved window framing (Nov 29). <strong>Predates the ½″ post change:</strong> it still shows a 1½″ (2×4) divider post and labels the header cedar.</figcaption></figure>
      <figure><a href="/projects-assets/sauna/drawings/sauna-wall-base-dimple-copper.png"><img src="/projects-assets/sauna/drawings/sauna-wall-base-dimple-copper.png" alt="Wall-base section: 4x4 posts on 1 inch galvanized bases outside the slab, dimple drainage board facing the concrete, copper mesh bug screen at the bottom" width="3075" height="1947" loading="lazy" /></a><figcaption>Wall-base section (Nov 30). 4×4 posts on 1″ galvanized bases sit on the patio, exterior to the slab, held ~1″ off the concrete by 4″ DRY-UP dimple board (dimples facing the slab) with 100% pure copper mesh tucked at the bottom as a drainage and bug/rodent screen.</figcaption></figure>
      <figure><a href="/projects-assets/sauna/drawings/sauna-roof-v-valley-drain.png"><img src="/projects-assets/sauna/drawings/sauna-roof-v-valley-drain.png" alt="Roof plan, V-valley section, and scupper-to-chase detail for the teardrop sauna: tapered XPS and polyiso under EPDM, 12 inch exterior vestibule, outward-swing door, concealed downspout chase" width="3393" height="2388" loading="lazy" /></a><figcaption>Roof drainage (Nov 30). Tapered V-valley in XPS and ½″ HD polyiso under 60-mil EPDM, draining to a through-wall scupper and a concealed rectangular downspout chase in the 12″ exterior vestibule, right of the outward-swinging door.</figcaption></figure>
    </div>
  </section>

  {/* 3. TIMELINE */}
  <section className="pj-block" id="timeline">
    <h2>Build timeline</h2>
    <p>Dates come from the photos. The slab is <strong>3″ of concrete with welded wire mesh, over 2″ XPS foam on the patio</strong>.</p>
    <ol className="pj-timeline">
      <li>
        <span className="pj-date">Sun, Nov 1</span> · XPS foam layout
        <p>Pink 2″ XPS foam cut to the round footprint with one squared corner, laid on the paver patio inside the curved block wall.</p>
        <div className="pj-photos">
          <figure><a href="/projects-assets/sauna/timeline/2026-11-01_01_xps-foam-layout.jpg"><img src="/projects-assets/sauna/timeline/2026-11-01_01_xps-foam-layout.jpg" alt="Pink XPS foam cut to the sauna footprint on the paver patio" width="1200" height="1600" loading="lazy" /></a><figcaption>Foam laid out</figcaption></figure>
        </div>
      </li>
      <li>
        <span className="pj-date">Sat, Nov 7</span> · Quikrete pickup, edge forms, pour
        <p>Twenty 60 lb bags of Quikrete and welded wire mesh picked up in the morning. Edge forms set around the foam (metal edging on the curve, 2×4 on the square corner), then the slab was mixed, poured and troweled between about 12:15 and 1:30 PM.</p>
        <div className="pj-photos">
          <figure><a href="/projects-assets/sauna/timeline/2026-11-07_02_quikrete-delivery.jpg"><img src="/projects-assets/sauna/timeline/2026-11-07_02_quikrete-delivery.jpg" alt="Pallet of Quikrete 60 lb bags in a truck bed" width="1200" height="1600" loading="lazy" /></a><figcaption>9:21 AM · Quikrete load</figcaption></figure>
          <figure><a href="/projects-assets/sauna/timeline/2026-11-07_03_edge-form-set.jpg"><img src="/projects-assets/sauna/timeline/2026-11-07_03_edge-form-set.jpg" alt="Metal edge form strapped around the curved foam under a canopy" width="1200" height="1600" loading="lazy" /></a><figcaption>12:14 PM · Edge forms set</figcaption></figure>
          <figure><a href="/projects-assets/sauna/timeline/2026-11-07_04_pour-in-progress.jpg"><img src="/projects-assets/sauna/timeline/2026-11-07_04_pour-in-progress.jpg" alt="Drum mixer and the first load of concrete on the foam" width="1200" height="1600" loading="lazy" /></a><figcaption>12:50 PM · Pour starts</figcaption></figure>
          <figure><a href="/projects-assets/sauna/timeline/2026-11-07_05_wet-pour-finished.jpg"><img src="/projects-assets/sauna/timeline/2026-11-07_05_wet-pour-finished.jpg" alt="Troweled wet slab filled to the top of the form" width="1200" height="1600" loading="lazy" /></a><figcaption>1:33 PM · Poured and troweled</figcaption></figure>
        </div>
      </li>
      <li>
        <span className="pj-date">Sun, Nov 8</span> · Curing under the canopy
        <p>The slab set overnight under a pop-up canopy. The curved form is off; the square-corner form is still on.</p>
        <div className="pj-photos">
          <figure><a href="/projects-assets/sauna/timeline/2026-11-08_06_curing-under-canopy.jpg"><img src="/projects-assets/sauna/timeline/2026-11-08_06_curing-under-canopy.jpg" alt="Finished slab curing under a canopy on the patio" width="1200" height="1600" loading="lazy" /></a><figcaption>Curing</figcaption></figure>
        </div>
      </li>
      <li>
        <span className="pj-date">Sun, Nov 29</span> · Framing, curved ribs, roof deck, lower sheathing
        <p>2×4 posts (4×4 at the corner), curved plywood ribs, an OSB roof deck, and curved plywood wrapped around the lower wall.</p>
        <div className="pj-photos">
          <figure><a href="/projects-assets/sauna/timeline/2026-11-29_07_curved-plywood-sheathing.jpg"><img src="/projects-assets/sauna/timeline/2026-11-29_07_curved-plywood-sheathing.jpg" alt="Curved plywood sheathing around the lower wall with the lake behind" width="1200" height="1600" loading="lazy" /></a><figcaption>8:20 AM · Lower curved plywood</figcaption></figure>
          <figure><a href="/projects-assets/sauna/timeline/2026-11-29_08_framing-and-roof-deck.jpg"><img src="/projects-assets/sauna/timeline/2026-11-29_08_framing-and-roof-deck.jpg" alt="Framing seen from the squared entry: posts, curved ribs and OSB roof deck" width="1200" height="1600" loading="lazy" /></a><figcaption>9:55 AM · Framing and roof deck</figcaption></figure>
        </div>
      </li>
      <li>
        <span className="pj-date">Fri, Dec 4</span> · Interior wood delivered
        <p>The Finn Sauna interior wood arrived on a wrapped pallet: 99 boards of 8 ft thermo-aspen, 1×4 (15 × 90 mm) tongue-and-groove with a nickel gap. The heater and chimney kit are coming in a separate delivery.</p>
        <div className="pj-photos">
          <figure><a href="/projects-assets/sauna/timeline/2026-12-04_09_wood-pallet-in-truck.jpg"><img src="/projects-assets/sauna/timeline/2026-12-04_09_wood-pallet-in-truck.jpg" alt="Wrapped pallet of sauna wood strapped in a truck bed" width="1200" height="1600" loading="lazy" /></a><figcaption>Pallet in the truck</figcaption></figure>
          <figure><a href="/projects-assets/sauna/timeline/2026-12-04_10_thermo-aspen-boards.jpg"><img src="/projects-assets/sauna/timeline/2026-12-04_10_thermo-aspen-boards.jpg" alt="Thermo-aspen tongue-and-groove board ends under the pallet wrap" width="1200" height="1600" loading="lazy" /></a><figcaption>Thermo-aspen T&amp;G</figcaption></figure>
          <figure><a href="/projects-assets/sauna/timeline/2026-12-04_11_packing-slip.jpg"><img src="/projects-assets/sauna/timeline/2026-12-04_11_packing-slip.jpg" alt="Packing slip listing 99 thermo-aspen 1x4 tongue-and-groove boards, with address and order numbers blacked out" width="1200" height="1600" loading="lazy" /></a><figcaption>Packing slip (99 boards)</figcaption></figure>
        </div>
      </li>
      <li>
        <span className="pj-date">Fri, Dec 4</span> · Chimney kit delivered
        <p>FedEx Ground delivered the chimney kit at 1:56 PM: one through-wall chimney set with a backside connection (534-128905). The heater was not in this shipment.</p>
        <div className="pj-photos">
          <figure><a href="/projects-assets/sauna/timeline/2026-12-04_12_chimney-kit-pick-ticket.jpg"><img src="/projects-assets/sauna/timeline/2026-12-04_12_chimney-kit-pick-ticket.jpg" alt="Bathing Brands pick ticket for one through-wall backside-connection chimney set, with addresses and order numbers blacked out" width="1600" height="1200" loading="lazy" /></a><figcaption>Chimney kit pick ticket</figcaption></figure>
        </div>
      </li>
      <li>
        <span className="pj-date">Fri, Dec 4</span> · Sauna door delivered
        <p>XPO delivered the sauna door at 2:58 PM: one 110 lb pallet with liftgate service, shrink wrap intact on arrival.</p>
        <div className="pj-photos">
          <figure><a href="/projects-assets/sauna/timeline/2026-12-04_13_sauna-door-delivery-receipt.jpg"><img src="/projects-assets/sauna/timeline/2026-12-04_13_sauna-door-delivery-receipt.jpg" alt="XPO delivery receipt for one pallet labeled sauna door, 110 lb, with address, phone numbers and signature blacked out" width="1275" height="945" loading="lazy" /></a><figcaption>Door delivery receipt</figcaption></figure>
        </div>
      </li>
      <li>
        <span className="pj-date">Next</span> · Waiting on the Finn Sauna delivery (wood first, then stove and chimney, then door), siding, window glass and interior.
      </li>
    </ol>
    <p className="pj-note">No photos yet of form building (Nov 2–6) or of the framing going up (Nov 9–28).</p>
  </section>

  {/* 4. HUUM */}
  <section className="pj-block" id="stove">
    <h2>HUUM HIVE Flow 9.8 kW</h2>
    <p>Wood-fired sauna stove with reheating. Figures are from the HUUM HIVE Flow manual (Appendix 1 and the installation sections). Metric is HUUM's; inches are rounded.</p>
    <div className="pj-grid pj-two">
      <div>
        <h3>Key specs</h3>
        <div className="pj-table-wrap"><table>
          <tbody>
            <tr><th scope="row">Nominal heat output</th><td>9.8 kW</td></tr>
            <tr><th scope="row">Room size</th><td>8–18 m³ (about 280–635 cu ft)</td></tr>
            <tr><th scope="row">Size (H × W × D)</th><td>884 × 526 × 586 mm (34.8″ × 20.7″ × 23.1″)</td></tr>
            <tr><th scope="row">Weight</th><td>67 kg without stones (about 148 lb)</td></tr>
            <tr><th scope="row">Stones</th><td>Up to 150 kg (about 330 lb), 50–150 mm. <strong>10 boxes</strong> on the Finn order.</td></tr>
            <tr><th scope="row">Chimney leg</th><td>114 mm (4.5″), temperature class T450, min. cross-section 10,400 mm²</td></tr>
            <tr><th scope="row">Flue gas temp.</th><td>339 °C average, 385 °C max at nominal output</td></tr>
            <tr><th scope="row">Efficiency</th><td>74.9%</td></tr>
            <tr><th scope="row">Flue draft</th><td>12 Pa</td></tr>
            <tr><th scope="row">Firewood</th><td>30 cm (12″) recommended, 40 cm (16″) max. First load up to 5 kg (75 min min.), reloads 2.2 kg then 1.8 kg, max 4 kg per hour.</td></tr>
            <tr><th scope="row">Chimney kit</th><td>HUUM backside thru-wall kit: flue leaves the back of the stove, through the partition, and turns up in the entry. Two main pipe sections of 1 m each; rain cap included.</td></tr>
          </tbody>
        </table></div>
      </div>
      <div>
        <h3>Clearances to combustibles</h3>
        <ul>
          <li><strong>Sides and back:</strong> 150 mm (about 6″)</li>
          <li><strong>Front:</strong> 500 mm (about 20″)</li>
          <li><strong>Ceiling:</strong> 826 mm (about 32½″), per HUUM's table</li>
          <li>At least 50 mm (2″) from a non-combustible wall.</li>
          <li>A single light heat shield (7 mm fiber-cement board or 1 mm metal, 30 mm air gap) cuts side distances by 50%; a double shield by up to 75%; ceiling by 25% with a single shield.</li>
          <li><strong>Floor:</strong> concrete at least 50 mm thick is fine. The 3″ slab qualifies.</li>
        </ul>
        <h3>Room</h3>
        <ul>
          <li>HUUM recommends a room height of 2000–2300 mm (6′7″–7′7″), 1900 mm minimum, and 1100–1300 mm from the top bench to the ceiling.</li>
          <li>Insulate the ceiling to the same spec as the walls.</li>
        </ul>
      </div>
    </div>
    <h3>Ventilation (gravity, wood-fired)</h3>
    <ul>
      <li><strong>Supply:</strong> fresh air low and as close to the stove as possible, Ø 50–100 mm. Burning 1 kg of wood takes 6–10 m³ of air.</li>
      <li><strong>Exhaust:</strong> always open, 400–600 mm (16″–24″) above the floor, Ø 50–100 mm.</li>
      <li><strong>Drying vent:</strong> high on the wall, closed during sessions and opened afterward to dry the room.</li>
      <li>Forced (mechanical) exhaust can starve the fire of combustion air. Check with an HVAC or sauna installer before adding a fan.</li>
    </ul>
  </section>

  {/* 5. MATERIALS */}
  <section className="pj-block" id="materials">
    <h2>Materials and shopping list</h2>
    <p>Quantities are still to be worked out. Status shows what has actually been ordered. Prices are as listed by sellers when researched and may have changed.</p>

    <h3>Confirmed items</h3>
    <div className="pj-grid pj-two">
      <figure>
        <a href="/projects-assets/sauna/items/shower-door-product.jpg"><img className="pj-contain" src="/projects-assets/sauna/items/shower-door-product.jpg" alt="American Standard Ovation Curve frameless sliding shower door with curved clear glass and silver hardware" width="1200" height="1200" loading="lazy" /></a>
        <figcaption>
          <strong>Window glass: American Standard Ovation Curve</strong>, 46–48 in. W × 72 in. H sliding frameless barn shower door, Silver Shine. The two curved panels become the sauna window.
        </figcaption>
      </figure>
      <div>
        <h3>Curved shower door (window glass)</h3>
        <dl className="pj-specs">
          <dt>Glass</dt><dd>1/4″ (6 mm) clear tempered, ANSI Z97.1. Can&apos;t be cut or drilled.</dd>
          <dt>Size</dt><dd>72″ H × 46-1/4″ overall W</dd>
          <dt>Curve</dt><dd>2-13/16″ projection</dd>
          <dt>Weight</dt><dd>82.74 lb</dd>
          <dt>Hardware</dt><dd>Silver Shine</dd>
          <dt>Model</dt><dd>AM00845400.213</dd>
          <dt>UPC</dt><dd>193406241563</dd>
          <dt>Home Depot</dt><dd>Internet #317855081 · Store SKU 1007885829</dd>
          <dt>Order</dt><dd>Home Depot WK14563146, ordered Jan 24, 2026, picked up Feb 1, 2026 (Keene, NH)</dd>
          <dt>Cost</dt><dd>$499.00 (no tax, free pickup)</dd>
          <dt>Links</dt><dd><a href="https://www.homedepot.com/p/American-Standard-Ovation-Curve-46-48-in-W-x-72-in-H-Sliding-Frameless-Barn-Shower-Door-in-Silver-Shine-AM00845400-213/317855081" rel="noopener noreferrer" target="_blank">Home Depot product page</a> · <a href="https://res.cloudinary.com/american-bath-group/image/upload/lixil/american-standard/spec-sheets/specs-am00845400-ovationcurve-48x72-frameless-shower-door-lo.pdf" rel="noopener noreferrer" target="_blank">Spec sheet (PDF)</a></dd>
        </dl>

        <h3>4″ dimpled rainscreen</h3>
        <dl className="pj-specs">
          <dt>Product</dt><dd>DRY-UP Dimple Board, 4″ wide × 65′ roll (SKU DB-04-R)</dd>
          <dt>Material</dt><dd>HDPE membrane, about 24 mil, 5/16″ dimple height</dd>
          <dt>Role</dt><dd>Installed 4.5″ deep around the slab perimeter to separate the exterior wall and frame from the slab and give water a drainage path. Product is a 4″-wide roll (DB-04-R).</dd>
          <dt>Order</dt><dd>Resch Enterprises (Do-It-Yourself Basement Solutions), order #11308, invoice #13637, Jan 24, 2026. Delivered Jan 29, 2026.</dd>
          <dt>Cost</dt><dd>$66.38 ($38.95 + $27.43 freight, no tax)</dd>
        </dl>

        <h3>Copper mesh (slab perimeter screen)</h3>
        <dl className="pj-specs">
          <dt>Product</dt><dd>3rd Gen 100% pure copper mesh, 2 rolls with scissors</dd>
          <dt>Role</dt><dd>Rustproof, mouse-resistant bug and rodent screen tucked under the bottom of the dimple board (installed 4.5″ deep) around the ~27 ft slab perimeter</dd>
          <dt>Order</dt><dd>Amazon order 113-5146242-6105802, Nov 30, 2026. Arriving Dec 2, 2026.</dd>
          <dt>Cost</dt><dd>$14.86</dd>
        </dl>

        <h3>Foil vapor barrier</h3>
        <dl className="pj-specs">
          <dt>Product</dt><dd>Harvia Aluminium Paper 1.25m × 30m² (SAS10001)</dd>
          <dt>Role</dt><dd>Interior foil vapor barrier for the sauna walls</dd>
          <dt>Order</dt><dd>Between Living order IRAYL0ACA, Dec 5, 2026. Expected Dec 18–22.</dd>
          <dt>Cost</dt><dd>$130.99 ($91.00 + $39.99 standard bulky shipping, no tax)</dd>
        </dl>

        <h3>Foil tape</h3>
        <dl className="pj-specs">
          <dt>Product</dt><dd>Nashua 330X Extreme Weather HVAC Foil Duct Tape, 2.83 in. × 50 yd. (model 1906077), 2 rolls</dd>
          <dt>Role</dt><dd>Seals the seams of the foil vapor barrier</dd>
          <dt>Order</dt><dd>Home Depot order WH55263111, Dec 5, 2026. Arriving Dec 6.</dd>
          <dt>Cost</dt><dd>$67.53 ($63.56 + $3.97 tax, free standard shipping)</dd>
        </dl>

        <h3>Through-roof chimney parts</h3>
        <dl className="pj-specs">
          <dt>Product</dt><dd>HUUM HK017-02 single-wall chimney pipe 0.5 m ×2, HK006-01 roof penetration 0–20°, HK014 rain collar</dd>
          <dt>Role</dt><dd>Straight-up through-the-roof flue for the HUUM HIVE Flow, reusing parts from the Finn through-the-wall kit</dd>
          <dt>Order</dt><dd>Sauna Marketplace order #491564, Dec 6, 2026. No delivery estimate yet.</dd>
          <dt>Cost</dt><dd>$574.00 ($210 + $302 + $62, free shipping, no tax)</dd>
        </dl>

        <h3>Rockwool insulation</h3>
        <dl className="pj-specs">
          <dt>Product</dt><dd>Rockwool Safe'n'Sound stone wool insulation, 15-1/4″ × 47″, 2 bags (SKU 774783027010)</dd>
          <dt>Order</dt><dd>Home Depot, Leominster, MA, store 2676, transaction 76659, Dec 16, 2026.</dd>
          <dt>Cost</dt><dd>$191.17 ($179.92 + $11.25 tax)</dd>
        </dl>
      </div>
    </div>

    <h3>Full list</h3>
    <div className="pj-table-wrap"><table>
      <thead><tr><th>Item</th><th>Choice and options</th><th className="pj-num">Listed price</th><th>Status</th></tr></thead>
      <tbody>
        <tr><td><strong>Finn Sauna order (quote #348)</strong></td><td>800 lineal ft 1×4 STS4 thermo-aspen T&amp;G · HUUM HIVE Flow 9.8 kW · 10 boxes of stones · HUUM backside thru-wall chimney kit · glass door with alder frame, 27⅛″ × 75″</td><td className="pj-num">Invoice #640 $10,753.00 (door $989.00, aspen $3,984.00, heater and stones $5,780.00; no tax). Quote #348 was $11,425.06 on Nov 20, before revision.</td><td><span className="pj-pill pj-ok">Bought</span> Invoice #640 (Sauna Materials Only) paid in full Dec 7: Nov 20 deposit $5,376.50 + Dec 7 balance $5,376.50</td></tr>
        <tr><td>Window glass</td><td>American Standard Ovation Curve 46–48 in. × 72 in. sliding frameless shower door, Silver Shine (model AM00845400.213)</td><td className="pj-num">$499.00</td><td><span className="pj-pill pj-ok">Bought</span> Picked up Feb 1, 2026</td></tr>
        <tr><td>Dimpled rainscreen</td><td>DRY-UP Dimple Board 4″ × 65′ roll (DB-04-R), slab perimeter</td><td className="pj-num">$38.95 + $27.43 freight</td><td><span className="pj-pill pj-ok">Bought</span> Delivered Jan 29, 2026</td></tr>
        <tr><td>Copper mesh (slab perimeter)</td><td>3rd Gen 100% pure copper mesh, 2 rolls with scissors. Tucked under the bottom of the dimple board (installed 4.5″ deep) around the ~27 ft slab perimeter (rustproof, mouse-resistant bug/rodent screen).</td><td className="pj-num">$14.86</td><td><span className="pj-pill pj-ok">Bought</span> Ordered Nov 30, arriving Dec 2, 2026</td></tr>
        <tr><td>Concrete and mesh</td><td>Quikrete 60 lb concrete mix ×20 · welded wire mesh sheets 42″ × 84″ ×4</td><td className="pj-num">$97.00 · $71.48</td><td><span className="pj-pill pj-ok">Bought</span> Nov 6–7, used in the slab</td></tr>
        <tr><td>Siding</td><td>LP SmartSide ExpertFinish 38 Series, Harvest Honey, 6″ (5.84″ face), 3/8″ × 16 ft. Cedar Texture or Brushed Smooth. Plus Harvest Honey touch-up kit.</td><td className="pj-num">By quote</td><td><span className="pj-pill pj-muted">Planned</span></td></tr>
        <tr><td>Low supply vent (4″ stainless)</td><td>Europlast DM100i disc valve · Europlast DMT100i flat face · Unique Bargains 304 adjustable diffuser</td><td className="pj-num">$16.44 · $21.91 · $22.49</td><td><span className="pj-pill pj-muted">Planned</span> pick one</td></tr>
        <tr><td>Fresh-air intake duct (4″)</td><td>Galvanized or stainless duct near the stove. Schedule 40 PVC was on the list, but it softens around 140 °F.</td><td className="pj-num">Galv. ~$14.98 / 5 ft · stainless $116.57 / 24″</td><td><span className="pj-pill pj-muted">Planned</span></td></tr>
        <tr><td>High drying vent</td><td><strong>ProSaunas adjustable hatch, alder</strong> (first choice) · Thermory alder hatch · Thermory thermo-aspen vent</td><td className="pj-num">$71.40 · $82 + $27.95 ship · $144</td><td><span className="pj-pill pj-muted">Planned</span></td></tr>
        <tr><td>Duct boot</td><td>4″ round to 10″ × 4″ straight boot behind the 11″ × 5.2″ vent face (Imperial or Master Flow), or a 90° end boot</td><td className="pj-num">$15.98 · 90°: $29.99</td><td><span className="pj-pill pj-muted">Planned</span></td></tr>
        <tr><td>Black trim (sill exterior)</td><td>EverBlack 5/4 × 6 × 18′ color-through black cellular PVC. Alternative: white AZEK painted dark.</td><td className="pj-num">$65.20 + ~$25 ship</td><td><span className="pj-pill pj-muted">Planned</span></td></tr>
        <tr><td>Copper ring and flashing</td><td>16 oz copper: 18″ roll, or 24″ × 96″ sheet</td><td className="pj-num">$20.29/ft · $312.49</td><td><span className="pj-pill pj-muted">Planned</span></td></tr>
        <tr><td>High-temp silicone</td><td>Around penetrations only, not flue joints: Rutland 500 °F (clear or black) · Red Devil · DAP High Temp</td><td className="pj-num">$15.99 · $15.99 · $9.34</td><td><span className="pj-pill pj-muted">Planned</span></td></tr>
        <tr><td>Bench lights</td><td><strong>Cariitti Optical Light Bars 3M</strong> (glass, UL1598, 125 °C) vs <strong>PROSAUNAS 16′ LED kit</strong> (rated 200 °F / 93 °C, so under the benches only). Drivers go outside the hot room.</td><td className="pj-num">$770 · $298.35</td><td><span className="pj-pill pj-muted">Planned</span> pick one</td></tr>
        <tr><td>Foil vapor barrier</td><td>Harvia Aluminium Paper 1.25m × 30m² (SAS10001), about 323 sq ft</td><td className="pj-num">$91.00 + $39.99 shipping</td><td><span className="pj-pill pj-ok">Bought</span> Ordered Dec 5, expected Dec 18–22</td></tr>
        <tr><td>Foil tape</td><td>Nashua 330X Extreme Weather HVAC Foil Duct Tape, 2.83 in. × 50 yd. (model 1906077) ×2</td><td className="pj-num">$63.56 + $3.97 tax</td><td><span className="pj-pill pj-ok">Bought</span> Ordered Dec 5, arriving Dec 6</td></tr>
        <tr><td>Through-roof chimney parts</td><td>HUUM HK017-02 single-wall chimney pipe 0.5 m ×2 · HK006-01 roof penetration 0–20° · HK014 rain collar. Reuses parts from the Finn through-the-wall kit.</td><td className="pj-num">$210 + $302 + $62, free shipping</td><td><span className="pj-pill pj-ok">Bought</span> Ordered Dec 6, no delivery estimate yet</td></tr>
        <tr><td>Rockwool insulation</td><td>Rockwool Safe'n'Sound stone wool insulation, 15-1/4″ × 47″, 2 bags (SKU 774783027010)</td><td className="pj-num">$179.92 + $11.25 tax</td><td><span className="pj-pill pj-ok">Bought</span> Dec 16, Home Depot</td></tr>
      </tbody>
    </table></div>
  </section>

  {/* 6. EXPENSES */}
  <section className="pj-block" id="expenses">
    <h2>Expenses</h2>
    <p>Only amounts that show up in receipts or order emails. Blank rows are purchases we know about but don't have a receipt for yet.</p>
    <div className="pj-table-wrap"><table>
      <thead><tr><th>Date</th><th>Vendor</th><th>What</th><th className="pj-num">Amount</th></tr></thead>
      <tbody>
        <tr><td>Jan 24, 2026</td><td>Resch Enterprises</td><td>DRY-UP Dimple Board 4″ × 65′ roll ($38.95) + freight ($27.43), no tax. Order #11308, invoice #13637. Delivered Jan 29.</td><td className="pj-num">$66.38</td></tr>
        <tr><td>Jan 24, 2026</td><td>Home Depot</td><td>American Standard Ovation Curve shower door (window glass), order WK14563146, no tax. Picked up Feb 1 in Keene, NH.</td><td className="pj-num">$499.00</td></tr>
        <tr><td>Nov 6, 2026</td><td>Home Depot</td><td>Quikrete 60 lb ×20 ($97.00), welded wire mesh 42″ × 84″ ×4 ($71.48), tax $10.53. Picked up Nov 7.</td><td className="pj-num">$179.01</td></tr>
        <tr><td>Nov 20, 2026</td><td>Finn Sauna</td><td>Deposit on quote #348 (wood, stove, stones, chimney kit, door)</td><td className="pj-num">$5,376.50</td></tr>
        <tr><td>Nov 30, 2026</td><td>Amazon</td><td>3rd Gen 100% pure copper mesh (2 rolls with scissors), order 113-5146242-6105802. Tucked under the bottom of the dimple board (installed 4.5″ deep) around the slab perimeter. Arriving Dec 2.</td><td className="pj-num">$14.86</td></tr>
        <tr><td>Dec 5, 2026</td><td>Between Living</td><td>Harvia Aluminium Paper 1.25m × 30m² (SAS10001) foil vapor barrier ($91.00) + standard bulky shipping ($39.99), no tax. Order IRAYL0ACA. Expected Dec 18–22.</td><td className="pj-num">$130.99</td></tr>
        <tr><td>Dec 5, 2026</td><td>Home Depot</td><td>Nashua 330X Extreme Weather HVAC Foil Duct Tape, 2.83 in. × 50 yd. (model 1906077) ×2 ($63.56) + tax ($3.97), free standard shipping. Order WH55263111. Arriving Dec 6.</td><td className="pj-num">$67.53</td></tr>
        <tr><td>Dec 6, 2026</td><td>Sauna Marketplace</td><td>HUUM HK017-02 single-wall chimney pipe 0.5 m ×2 ($210), HK006-01 roof penetration 0–20° ($302), HK014 rain collar ($62), free shipping, no tax. Order #491564. No delivery estimate yet.</td><td className="pj-num">$574.00</td></tr>
        <tr><td>Dec 7, 2026</td><td>Finn Sauna</td><td>Balance on invoice #640, Sauna Materials Only: alder-frame sauna door ($989.00), thermally modified aspen 1×4 (800 @ $4.98, $3,984.00), HUUM HIVE Flow 9.8 kW with 10 boxes of stones ($5,780.00), no tax. Invoice total $10,753.00 after the Nov 20 deposit. Paid by credit card.</td><td className="pj-num">$5,376.50</td></tr>
        <tr><td>Dec 16, 2026</td><td>Home Depot</td><td>Rockwool Safe'n'Sound insulation, 15-1/4″ × 47″, 2 bags ($179.92) + tax ($11.25). Store 2676 (Leominster, MA), transaction 76659.</td><td className="pj-num">$191.17</td></tr>
        <tr><td>~Nov 1</td><td>?</td><td>XPS foam board</td><td className="pj-num pj-blank">to be filled in</td></tr>
        <tr><td>Nov</td><td>?</td><td>Lumber: 2×4s, 4×4s, form boards</td><td className="pj-num pj-blank">to be filled in</td></tr>
        <tr><td>Nov</td><td>?</td><td>Plywood (curved ribs and lower sheathing)</td><td className="pj-num pj-blank">to be filled in</td></tr>
        <tr><td>Nov</td><td>?</td><td>OSB roof deck</td><td className="pj-num pj-blank">to be filled in</td></tr>
        <tr><td>Nov</td><td>?</td><td>Metal edge form, R-15 batts, fasteners</td><td className="pj-num pj-blank">to be filled in</td></tr>
      </tbody>
      <tfoot><tr><td colSpan={3}>Recorded so far</td><td className="pj-num">$12,475.94</td></tr></tfoot>
    </table></div>
    <p className="pj-note">Not counted: a Nov 15 Home Depot order for a rub brick and diamond polishing pads ($38.78) that may have been for finishing the slab edge. Needs confirming.</p>
  </section>

  {/* 7. DECISIONS */}
  <section className="pj-block" id="decisions">
    <h2>Decision log</h2>
    <ul className="pj-log">
      <li><time dateTime="2026-11-07">Nov 7</time><div>Slab poured: 3″ concrete with welded wire mesh over 2″ XPS foam on the patio (thickness and mesh confirmed Nov 30).</div></li>
      <li><time dateTime="2026-11-10">Nov 10</time><div>Asked Finn Sauna for a quote: thermo-aspen STS4 T&amp;G, HUUM HIVE Flow, glass door as a left-hand outswing with the hinge on the right, and a flue going out the wall behind the stove, then up.</div></li>
      <li><time dateTime="2026-11-18">Nov 18</time><div>A clear (non-frosted) door is fine, since it's faster than the overseas frosted one. Delivery priority: wood, then stove and chimney, then door.</div></li>
      <li><time dateTime="2026-11-20">Nov 20</time><div>Finn quote #348 received. Accepted the 28″ × 76″ rough opening and confirmed the chimney kit includes two 1 m pipe sections and a cap. Approved the quote and paid the deposit the same day.</div></li>
      <li><time dateTime="2026-11-24">Nov 24</time><div>Finn ordered the wood. Door glass: gray tint instead of clear.</div></li>
      <li><time dateTime="2026-11-29">Nov 29</time><div>Siding: Harvest Honey LP SmartSide, installed vertically with narrow 5.84″ boards. Window: two curved shower-door panes with a ½″ post and a three-layer steam-bent cedar header. Sill: alder inside, black PVC outside. Shopping list: ProSaunas alder hatch picked for the drying vent.</div></li>
      <li><time dateTime="2026-11-30">Nov 30</time><div>9 ft walls. Glass 6 ft tall starting 6″ off the ground. Roof that reads flat, with a copper ring. Over the taped ZIP deck: a tapered XPS V-valley (≥ ¼″ per ft) with a ½″ HD polyiso cover board and 60-mil EPDM, draining to a scupper and a concealed downspout chase in the 12″ exterior vestibule, right of the door. The door swings out past the vestibule, hinged on the right viewed from outside. Straight chimney pipe (HUUM thru-wall kit) rises in that vestibule, with no collar or cap showing. Slab confirmed 3″ with mesh, over 2″ XPS on the patio. Wall base: 4×4 posts on 1″ galvanized bases, exterior to the slab, held off the concrete by 4″ dimple board with copper mesh at the bottom. Window placed clear of the patio wall, facing the entry side. PROSAUNAS LED kit added as the lower-cost lighting option. Ordered 100% pure copper mesh to tuck under the bottom of the dimple board (installed 4.5″ deep) around the slab perimeter.</div></li>
    </ul>
  </section>

  {/* 8. OPEN ITEMS */}
  <section className="pj-block" id="open">
    <h2>Open items</h2>
    <ul className="pj-open">
      <li><strong>Supply vent:</strong> which 4″ stainless vent. None of the options is built to stop short of closed, so leave it cracked or add a stop.</li>
      <li><strong>Bench lights:</strong> Cariitti glass bars ($770, 125 °C) or the PROSAUNAS strip ($298.35, 93 °C, under the benches only).</li>
      <li><strong>Siding texture:</strong> Cedar Texture or Brushed Smooth. Also confirm the CDX is at least 7/16″, which LP requires for vertical lap.</li>
      <li><strong>Entry depth vs. door swing:</strong> decided Nov 30 — 12″ exterior vestibule, with the door swinging out past the front (hinge on the right, viewed from outside).</li>
      <li><strong>Ceiling height:</strong> HUUM recommends a 6′7″–7′7″ room. With 9 ft walls, plan a lower interior ceiling and set bench height to suit.</li>
      <li><strong>Chimney cap:</strong> the Finn kit includes a cap, but the design shows plain pipe. Decide whether the cap goes on.</li>
      <li><strong>Permits:</strong> check with the Winchendon building department about a permit and the wood-stove and chimney inspection.</li>
    </ul>
  </section>
    </div>
  );
}
