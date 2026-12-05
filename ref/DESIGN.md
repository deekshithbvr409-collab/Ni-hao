# DESIGN.md --- Premium Editorial Fashion E-commerce

> **Document purpose:** Primary visual and UX design blueprint for a
> premium fashion e-commerce storefront.\
> **Reference basis:** User-supplied screenshot (736 × 1238 px) showing
> the GAZU fashion storefront concept.\
> **Branding note:** "GAZU" is the name visible in the reference only.
> Replace it with the project's approved brand identity.\
> **Product-category assumption:** Fashion/apparel, with Men, Women and
> Kids shown in the reference navigation. Beauty appears in the top
> navigation but is not represented in the visible category strip.
> Confirm whether Beauty is an actual store category before
> implementation.

------------------------------------------------------------------------

## 0. Evidence, estimates and design decisions

This document separates what can be observed from what must be decided
during implementation.

-   **Visible:** Directly represented in the supplied screenshot.
-   **Estimated:** Approximate values inferred from the screenshot's
    proportions. They are starting tokens, not measured source
    specifications.
-   **Recommended:** A deliberate improvement or implementation choice
    proposed for the new store.
-   **Inferred:** A likely interaction or behavior that cannot be
    verified from a static screenshot.

The screenshot is a tall, narrow capture with a desktop-style horizontal
header. Its displayed dimensions are 736 × 1238 px. It shows the top of
the homepage and the beginning of a product collection; it does not show
a complete product detail page, cart, checkout, footer, dropdown menu or
mobile-specific state.

Do not treat the values below as exact measurements of the original
website. The purpose is to reproduce its visual character while creating
a coherent, usable and original store.

## 1. Design philosophy and visual direction

### 1.1 Design concept

**Premium editorial minimalism for contemporary fashion.**

The store should feel like a fashion campaign that also functions as a
highly usable online shop. The visual language combines:

1.  Editorial art direction --- campaign photography, confident
    headlines and deliberate composition.
2.  Monochromatic minimalism --- black, off-white, warm grey and
    restrained neutral tones.
3.  Commerce clarity --- visible category paths, understandable product
    information and accessible purchase actions.
4.  Strong typography --- oversized display type balanced with small,
    carefully tracked utility labels.
5.  Image-led storytelling --- models and clothing remain the primary
    visual focus.

### 1.2 Brand personality

-   Confident, understated and contemporary.
-   Premium without appearing inaccessible.
-   Fashion-forward rather than decorative.
-   Clean, calm and editorial.
-   Product-focused, with minimal interface clutter.

### 1.3 What to preserve from the reference

-   A narrow black announcement strip at the very top.
-   A light neutral header with a centered wordmark.
-   A large hero with oversized typography behind or alongside a model.
-   A high-contrast dark category band.
-   A second campaign/editorial section.
-   A horizontal service-benefit strip.
-   A clean product collection grid.
-   Mostly square or near-square product imagery.
-   Minimal iconography and restrained borders.

### 1.4 What to improve

-   Ensure the hero headline never obscures the model's face or key
    garment details.
-   Make navigation labels, utility icons and product controls
    comfortably usable on touch devices.
-   Add clear product prices, color/size availability and accessible
    product names.
-   Provide visible focus states and sufficient contrast for small
    utility text.
-   Use real responsive layouts rather than shrinking the desktop
    composition.
-   Keep motion subtle and respect reduced-motion preferences.
-   Make search, cart, wishlist, account and category navigation
    functional and discoverable.
-   Avoid making the entire experience dependent on grayscale
    photography; product color and variant accuracy must remain clear.

## 2. Complete color palette

The screenshot is predominantly monochrome. The following palette is an
**estimated and recommended token set**, not a pixel-perfect extraction.

  Token                HEX         Intended use
  -------------------- ----------- ------------------------------------------
  `color-ink`          `#101010`   Main text, primary buttons, dark bands
  `color-black`        `#050505`   Announcement bar, strong contrast areas
  `color-white`        `#FFFFFF`   Product cards and clean content surfaces
  `color-paper`        `#F5F4F1`   Main warm light background
  `color-stone`        `#E8E6E1`   Hero and campaign background
  `color-mist`         `#D8D6D1`   Secondary neutral surfaces
  `color-muted`        `#777570`   Secondary text and muted metadata
  `color-line`         `#D6D4CF`   Dividers, subtle borders
  `color-soft-black`   `#242424`   Secondary dark surfaces
  `color-focus`        `#315E8A`   Accessible keyboard focus indicator
  `color-success`      `#276749`   Success states
  `color-error`        `#B42318`   Error and validation states

### 2.1 Usage proportions

Recommended starting balance:

-   55--65% light neutral backgrounds.
-   20--30% photography and product imagery.
-   10--15% black or dark surfaces.
-   2--5% muted supporting tones and state colors.

These are visual-balance guidelines, not strict rules.

### 2.2 Color rules

-   Use `color-ink` for body copy and headings on light backgrounds.
-   Use white text on black announcement bars and dark category bands.
-   Use `color-paper` or `color-stone` behind campaign imagery when the
    photography benefits from a warm neutral setting.
-   Use borders sparingly. Prefer spacing and background changes to
    excessive card outlines.
-   Do not use gradients as a defining visual feature. The reference
    appears flat and neutral.
-   Do not use gold, neon or saturated accent colors unless the brand
    strategy specifically calls for them.
-   Never communicate sale, stock or validation status through color
    alone.

## 3. Typography system

The reference combines an oversized geometric/sans-serif wordmark and
display headline with compact uppercase navigation and small tracked
editorial labels. The exact font family cannot be identified from the
screenshot.

### 3.1 Recommended font direction

Use a modern, neutral sans-serif family for interface and body text.
Select one display family that complements it.

Possible font options:

-   **Primary UI:** Inter, Manrope or DM Sans.
-   **Display alternative:** Helvetica Neue-style grotesk, Space Grotesk
    or a similar contemporary sans-serif.
-   **Editorial optional accent:** A restrained serif such as Cormorant
    Garamond only if the brand wants a more fashion-magazine character.

Recommended default: **Manrope for headings and interface**, with a
restrained weight range. A single family with several weights is
preferable to a large collection of unrelated fonts.

### 3.2 Type scale

All sizes below are recommended CSS starting values and should be
adjusted to the final content and viewport.

  --------------------------------------------------------------------------------
  Token            Desktop size      Mobile size Weight       Use
  ------------ ---------------- ---------------- ------------ --------------------
  Display XL        112--200 px        56--88 px 700--800     Hero
                                                              wordmark/statement

  Display L           64--88 px        42--56 px 700--800     Campaign headline

  H1                  48--64 px        36--44 px 650--750     Main page title

  H2                  32--40 px        28--34 px 650--700     Section headings

  H3                  20--24 px        20--22 px 600--650     Card/feature
                                                              headings

  Body L              17--18 px        16--17 px 400          Introductory copy

  Body                14--16 px        14--16 px 400          Product and body
                                                              copy

  Label               10--12 px        10--12 px 500--600     Eyebrows and utility
                                                              labels

  Micro                9--10 px        10--11 px 500          Compact metadata
                                                              only
  --------------------------------------------------------------------------------

### 3.3 Typography behavior

-   Use uppercase for short navigation labels, category names and
    editorial eyebrow text.
-   Use moderate letter spacing for small uppercase labels: estimated
    `0.12em–0.22em`.
-   Avoid excessive tracking on long sentences.
-   Keep body copy sentence case for readability.
-   Use tight display line-height: approximately `0.88–1.05`.
-   Use body line-height around `1.45–1.65`.
-   Avoid using the oversized hero type at small widths if it competes
    with the model or clips unpredictably.
-   Keep product names and prices readable; do not imitate the tiny
    utility text in the screenshot for essential commerce information.

## 4. Spacing and layout system

The screenshot uses broad horizontal sections, strong alignment and
generous breathing room. The following is a recommended spacing scale.

### 4.1 Spacing tokens

  Token           Value
  ------------ --------
  `space-1`        4 px
  `space-2`        8 px
  `space-3`       12 px
  `space-4`       16 px
  `space-5`       20 px
  `space-6`       24 px
  `space-8`       32 px
  `space-10`      40 px
  `space-12`      48 px
  `space-16`      64 px
  `space-20`      80 px
  `space-24`      96 px
  `space-32`     128 px

### 4.2 Container and grid

Recommended desktop container:

-   Maximum content width: 1440 px.
-   Standard horizontal page padding: 48--64 px.
-   Wide campaign sections may extend edge-to-edge.
-   Product grid: four columns on large desktop, three on medium
    desktop, two on mobile.
-   Product grid gap: 16--24 px, depending on available width.
-   Section vertical spacing: 64--104 px on desktop and 40--64 px on
    mobile.

Recommended layout grid:

-   12-column desktop grid.
-   8-column tablet grid.
-   4-column mobile grid.
-   Use consistent gutters and align section headings, product grids and
    service content to the same container edges.

### 4.3 Alignment

-   Center the wordmark in the main header.
-   Keep primary category navigation aligned left.
-   Keep utility actions aligned right.
-   Use consistent left alignment for editorial text blocks.
-   Use deliberate asymmetry in campaign sections, but preserve clear
    reading order.
-   Align product cards to a common image ratio and metadata baseline.

## 5. Homepage page structure and section layouts

The visible screenshot suggests the following order. The final store can
extend this structure with commerce-critical sections.

### 5.1 Announcement bar

**Visible in reference:** A thin black strip with a delivery message at
left and utility links at right.

Recommended specification:

-   Background: `#050505`.
-   Text: white or near-white.
-   Estimated desktop height: 24--30 px.
-   Font: 9--11 px, medium weight, uppercase.
-   Left message: shipping threshold or current store announcement.
-   Right links: Download app, Track order, Help; include only if these
    destinations exist.
-   Use a thin separator between utility links.
-   Make links keyboard-accessible and provide clear hover/focus states.

On mobile, prioritize one concise announcement. Move secondary utility
links into the menu or account area.

### 5.2 Main header

**Visible in reference:** Light neutral background, category links on
the left, centered wordmark and utility actions on the right.

Recommended specification:

-   Background: `color-paper` or `color-stone`.
-   Estimated desktop height: 76--96 px.
-   Three-zone layout: category navigation / centered brand / utility
    actions.
-   Wordmark is the strongest header element.
-   Utility actions: Search, Account, Wishlist and Cart.
-   Use consistent outline icons with labels where space allows.
-   Cart should display a quantity count and have an accessible name.
-   Header may become sticky after scroll, but this behavior is
    **recommended/inferred**, not visible in the screenshot.
-   If sticky, use a subtle background and a restrained divider rather
    than a heavy shadow.

### 5.3 Hero campaign

**Visible in reference:** Large pale-grey campaign area. A model is
positioned centrally, overlapping a very large black wordmark. Small
editorial copy sits to the left, while collection information appears
near the lower-right. Two calls to action sit near the lower-left.

Recommended desktop composition:

-   Full-width section.
-   Estimated height: 480--620 px depending on viewport.
-   Background: `color-stone`.
-   Main model image: centered or slightly right of center, ideally with
    a transparent/clean background or carefully art-directed crop.
-   Oversized headline/brand type behind the model.
-   Small eyebrow copy at upper-left or left-middle.
-   Primary CTA: black filled button with white text.
-   Secondary CTA: text link with subtle underline or bottom border.
-   Collection label: small uppercase metadata near the lower-right.
-   Ensure the model image has a deliberate stacking order and does not
    block interactive elements.

Content hierarchy: 1. Brand campaign statement. 2. Hero model image. 3.
Primary shopping CTA. 4. Secondary collection CTA. 5. Season or
collection metadata.

The model and hero wordmark should be treated as a single art-directed
composition on desktop. On mobile, separate or reposition them to avoid
unreadable overlap.

### 5.4 Category strip

**Visible in reference:** A full-width black band with three category
tiles: Men, Women and Kids. Each tile has a small portrait, short
descriptive copy and a category CTA.

Recommended specification:

-   Background: `color-black`.
-   Text: white.
-   Three equal columns on desktop.
-   Each tile uses a compact portrait image and adjacent text.
-   Category label: 14--16 px, uppercase, medium/semi-bold.
-   Description: 12--14 px, muted white/grey.
-   CTA: small text link with directional arrow.
-   Estimated section padding: 24--36 px vertical.
-   Entire tile may be clickable if the interaction has a clear
    accessible label.

If Beauty is a genuine category, include it only after validating
category priorities. Four categories may require a four-column desktop
layout or a responsive horizontal scroll pattern.

### 5.5 Secondary campaign section

**Visible in reference:** Pale neutral background, text on the left and
a large model on the right.

Recommended specification:

-   Two-column composition.
-   Left: eyebrow, short campaign headline, brief copy and one CTA.
-   Right: large model/product photograph.
-   Background: `color-stone` or `color-paper`.
-   Estimated desktop section height: 340--480 px.
-   Image should crop intentionally, with the subject's face and outfit
    visible.
-   Mobile: stack copy and image; avoid overlaying text on busy
    photography unless contrast is guaranteed.

### 5.6 Service-benefit strip

**Visible in reference:** Four horizontally arranged service assurances
with outline icons, uppercase labels and short explanatory text.

Visible concepts: - Fast delivery. - Easy returns. - Quality assured. -
Secure payment.

Recommended specification:

-   Light neutral background.
-   Four columns on wide desktop.
-   Icon size: estimated 24--32 px.
-   Heading: 11--13 px, bold or semibold, uppercase.
-   Supporting text: 11--13 px.
-   Use consistent icon stroke weight.
-   On mobile, use a two-column grid or compact swipeable row; do not
    force four tiny columns.
-   Only publish claims the store can actually honor. "Quality assured,"
    return windows and delivery promises must match store policy.

### 5.7 Featured product section

**Visible in reference:** A light background section titled "Best of
GAZU," a "View all" link and a four-column product row beginning below
the fold.

Recommended specification:

-   Section title aligned left.
-   "View all" aligned right.
-   Four-column product grid on wide desktop.
-   Product images use a consistent near-square ratio (estimated 1:1 in
    the screenshot).
-   Product cards have minimal framing.
-   Wishlist heart appears at the top-right of the image.
-   Product names, prices, available colors and badges should appear
    below images.
-   Provide a clear route to the complete collection.
-   Include enough whitespace around the grid to retain the editorial
    feeling.

### 5.8 Additional recommended homepage sections

Not visible in the screenshot, but useful for a complete fashion store:

-   New arrivals or latest collection.
-   Shop by category.
-   Editorial campaign/story section.
-   Trending or best-selling products.
-   Brand story or craftsmanship content.
-   Newsletter signup.
-   Full footer with customer service, policies, social links and
    payment information.

Use these selectively. Do not turn the homepage into an endless sequence
of repetitive product grids.

## 6. Navigation and header behavior

### 6.1 Desktop navigation

Primary categories should be clear and limited to the store's actual
taxonomy. The screenshot shows Men, Women, Kids and Beauty.

Recommended behaviors (inferred/recommended): - Hover or click category
to reveal a structured mega menu if there are meaningful
subcategories. - Use click as well as hover so touch and keyboard users
can access menus. - Mega menu should have clear headings, category links
and optional campaign imagery. - Close on Escape and outside click. -
Preserve visible focus state. - Do not make essential destinations
available only on hover.

### 6.2 Utility navigation

-   Search opens a search field or search overlay.
-   Account opens sign-in/account routes.
-   Wishlist opens saved products.
-   Cart opens a cart drawer or cart page.
-   Provide visible item count where relevant.
-   Icons should have accessible labels and consistent stroke style.

### 6.3 Mobile navigation

-   Replace desktop category links with a menu trigger.
-   Keep the brand wordmark centered or clearly prominent.
-   Keep search and cart accessible in the header.
-   Use a full-height or well-structured slide-in menu.
-   Use large touch targets (recommended minimum 44 × 44 CSS px).
-   Show category hierarchy with expandable groups.
-   Keep account, wishlist, help and order tracking accessible without
    crowding the top bar.

## 7. Product cards and product display system

### 7.1 Product card anatomy

Each product card should support:

1.  Product image.
2.  Optional secondary image on hover.
3.  Wishlist toggle.
4.  Optional badge: New, Sale or Limited.
5.  Product name.
6.  Price and optional compare-at price.
7.  Color swatches, where relevant.
8.  Optional quick-add/size selection.

### 7.2 Product image treatment

-   Recommended image ratio: 1:1 for the reference-inspired editorial
    grid.
-   Alternative: 4:5 for apparel photography if full outfit presentation
    is important.
-   Use consistent crop behavior within a collection.
-   Use high-resolution photography with consistent lighting and
    background treatment.
-   Avoid stretching or distorting garment images.
-   Product images should remain visually dominant.
-   Use a secondary image on hover only when it provides useful
    alternate information.

### 7.3 Card styling

-   Background: white or transparent against the page background.
-   Border: none by default.
-   Corner radius: 0--4 px recommended to preserve the sharp editorial
    aesthetic.
-   Shadow: none by default.
-   Wishlist control: small circular or unboxed outline heart near image
    top-right, with adequate hit area.
-   Quick-add: discreet but clearly discoverable.
-   Product metadata should remain legible and aligned.

### 7.4 Product detail page (recommended extension)

The screenshot does not show a product detail page. Use the same visual
language:

-   Large image gallery, ideally 2-column on desktop or a large image
    plus thumbnail rail.
-   Product title, price and variant selection in a clear information
    column.
-   Size selector with size guide.
-   Color selection with labeled swatches.
-   Prominent Add to Bag button.
-   Delivery/returns information near the purchase action.
-   Expandable description, material/care and fit information.
-   Related products below the main product area.
-   Mobile purchase action may use a sticky bottom bar, provided it does
    not obscure content or accessibility controls.

## 8. Buttons, badges, icons and UI components

### 8.1 Buttons

**Primary button** - Black background. - White text. - Square or
minimally rounded corners. - Recommended height: 44--52 px. - Horizontal
padding: 20--28 px. - Uppercase or sentence case; use consistently. -
Hover: subtle inversion to white with black border/text, or a restrained
opacity/brightness change. - Active: slight visual compression or darker
tone. - Focus: clear high-contrast outline.

**Secondary button** - Transparent background. - Dark text. - Thin
underline or 1 px border. - Same typographic language as primary
action. - Avoid competing with the primary CTA.

**Text link** - Minimal styling with underline or arrow. - Underline
should appear on hover/focus if not permanently visible. - Keep target
size comfortable on touch devices.

### 8.2 Badges

Use restrained small labels: - New. - Sale. - Limited. - Low stock.

Recommended style: - Small uppercase type. - Neutral background or
simple text label. - Avoid excessive rounded pill styling; the reference
is more square and editorial. - Always provide textual meaning, not
color alone.

### 8.3 Icons

-   Use a consistent outline icon family.
-   Approximate stroke width: 1.5--1.8 px.
-   Keep icon dimensions consistent: 16--22 px for utility actions.
-   Use recognizable search, user, heart, shopping bag, menu, truck,
    package, shield and lock icons.
-   Do not mix filled and outlined icon styles without a deliberate
    rule.
-   Pair icon-only controls with accessible names and visible tooltips
    where appropriate.

### 8.4 Borders and corner radius

-   Dividers: 1 px neutral grey.
-   Inputs: 1 px neutral border, clear focus ring.
-   Product imagery: square corners or very small radius.
-   Buttons: 0--3 px radius recommended.
-   Overlays/drawers: 0--8 px radius depending on visual treatment.
-   Avoid a generic rounded-card aesthetic; it would weaken the
    reference's sharp editorial identity.

## 9. Backgrounds, gradients, shadows, glass effects and depth

### 9.1 Backgrounds

-   Main page: warm off-white.
-   Hero and campaign sections: light stone grey.
-   Category strip and announcement: black.
-   Product section: white or warm off-white.
-   Alternate section backgrounds to establish rhythm.

### 9.2 Gradients

No prominent gradient is visible in the screenshot. Avoid gradients as a
default visual device. If used for image readability, keep them
extremely subtle and localized.

### 9.3 Shadows and depth

The reference appears mostly flat, with depth created through
photography, typography scale and contrast rather than visible UI
shadows.

Recommended: - No shadow on standard product cards. - Very subtle shadow
only for floating search panels, menus or cart drawers if needed. - Use
borders and surface contrast before adding elevation. - Do not add neon
glow, glassmorphism or heavy blur effects; these conflict with the
monochromatic editorial direction.

### 9.4 Overlays

-   Use dark image overlays only when needed to guarantee text contrast.
-   Prefer choosing a better crop or placing text outside the image.
-   If text overlays a photograph, provide a sufficient contrast layer
    and test all image variants.

## 10. Animation and interaction specifications

The screenshot does not reveal animation. The following are
**recommended interactions**, not observed source behavior.

### 10.1 Motion principles

-   Motion should be subtle, fast and purposeful.
-   Use animation to communicate state changes or add editorial polish.
-   Avoid blocking shopping tasks with long transitions.
-   Avoid motion that causes layout shifts.
-   Respect `prefers-reduced-motion`.

### 10.2 Recommended motion tokens

  Interaction            Recommended duration Easing
  -------------------- ---------------------- -------------
  Button hover                    140--200 ms ease-out
  Icon state                      120--180 ms ease-out
  Product image swap              220--320 ms ease-in-out
  Dropdown/mega menu              180--240 ms ease-out
  Cart drawer                     240--320 ms ease-in-out
  Scroll reveal                   350--550 ms ease-out
  Page transition                 180--280 ms ease-in-out

These are starting specifications, not measured timings from the
reference.

### 10.3 Recommended interactions

-   Product image crossfade on hover.
-   Wishlist heart state change with clear selected state.
-   Button hover inversion or subtle shade shift.
-   Mega menu reveal with a short fade/slide.
-   Cart drawer slide-in with backdrop and focus management.
-   Search suggestions as the user types.
-   Product gallery image selection and zoom.
-   Filter panel expand/collapse.
-   Small scroll reveal for campaign content, used sparingly.
-   Add-to-cart confirmation with updated cart count.

### 10.4 Motion to avoid

-   Large parallax movement on every section.
-   Long intro animations before the store becomes usable.
-   Auto-playing carousels that move too quickly.
-   Cursor effects that interfere with normal pointer behavior.
-   Animations that hide prices, size selectors or purchase actions.
-   Excessive bounce, spring or glow effects.

## 11. Responsive design rules and breakpoints

The supplied image does not show multiple viewport states. The
breakpoints below are recommended implementation targets, not observed
original breakpoints.

  ------------------------------------------------------------------------
  Device class                    Suggested viewport Layout behavior
  --------------------- ---------------------------- ---------------------
  Small mobile                              ≤ 480 px Single/two-column
                                                     content, compact
                                                     header

  Large mobile                           481--767 px Two-column product
                                                     grid, stacked
                                                     campaigns

  Tablet                                768--1023 px Two/three-column
                                                     grids, simplified
                                                     navigation

  Desktop                              1024--1439 px Full header,
                                                     three/four-column
                                                     product grid

  Wide desktop                             ≥ 1440 px Max-width container,
                                                     spacious campaign
                                                     layout
  ------------------------------------------------------------------------

Use content-driven breakpoints where necessary instead of relying only
on device labels.

### 11.1 Desktop

-   Full announcement bar with utility links.
-   Three-zone header.
-   Full category navigation.
-   Hero composition with oversized type and model.
-   Three category tiles in the dark strip.
-   Two-column campaign section.
-   Four service benefits in one row.
-   Four product cards per row on wide screens.

### 11.2 Tablet

-   Reduce hero headline size and section height.
-   Keep model visible without collision with text.
-   Consider a compact header or category menu.
-   Use two or three product columns depending on width.
-   Category strip may remain three columns with smaller image tiles.
-   Stack service benefits into two columns.

### 11.3 Mobile

-   Compact announcement strip with concise message.
-   Simplified header with menu, centered wordmark, search/cart as space
    allows.
-   Do not force desktop navigation into a tiny horizontal row.
-   Hero image and headline should stack or use a carefully art-directed
    composition.
-   Primary CTA should be obvious and easy to tap.
-   Category cards can become a two-column grid or horizontal swipe row.
-   Secondary campaign should stack image and text.
-   Service benefits should use a two-column grid or accessible
    horizontal list.
-   Product grid should usually be two columns; use one column only for
    layouts where larger imagery is central to the brand.
-   Maintain readable product names, prices and controls.
-   Avoid horizontal page overflow.

## 12. Mobile-specific UX behavior

Mobile should be designed as a first-class shopping experience, not a
compressed desktop page.

Recommended behaviors: - Menu opens as a drawer or full-screen
navigation panel. - Search opens a dedicated search field or overlay. -
Filters open in a bottom sheet or full-screen panel. - Sort options use
a simple sheet or menu. - Product cards expose wishlist and quick-add
controls with touch-friendly hit areas. - Product galleries support
swipe gestures and visible pagination. - Size selection uses clearly
labeled options. - Cart access remains visible. - Checkout forms use
appropriate mobile keyboard types and clear field labels. - Sticky
purchase controls may be used on product detail pages, but must not
cover content or system navigation. - Preserve scroll position when
returning from a product page to a collection where feasible.

## 13. Image and asset guidelines

Photography is the defining visual asset in this design direction.

### 13.1 Art direction

-   Use contemporary fashion campaign photography.
-   Prefer neutral, studio or architectural backgrounds.
-   Use consistent lighting and tonal treatment across a collection.
-   Mix full-body campaign imagery with closer garment/detail shots.
-   Choose models and styling that match the brand's actual audience and
    product range.
-   Avoid inconsistent stock-photo aesthetics.
-   Do not use grayscale imagery for every product if customers need
    accurate color representation.

### 13.2 Asset ratios and exports

Recommended starting ratios: - Main desktop hero: 16:9, 3:2 or custom
wide composition. - Secondary campaign: 4:3 or 3:2. - Product card: 1:1
or 4:5. - Category tile: 3:4 or 4:5 portrait. - Editorial banners: wide
landscape or custom art-directed crop.

Use modern image formats such as AVIF or WebP where supported, with
responsive image sizes and appropriate fallbacks. Supply descriptive alt
text for meaningful product images; use empty alt text for purely
decorative imagery.

### 13.3 Image consistency

-   Establish consistent image crop rules per component.
-   Use `object-fit: cover` only when cropping is acceptable.
-   Use contain-style presentation for product images that must show the
    entire item.
-   Ensure hero text does not obscure faces or important clothing
    details.
-   Provide mobile-specific crops when desktop art direction does not
    translate.

### 13.4 Asset organization

Recommended conceptual asset groups: - Brand wordmark and logo
variants. - Hero campaign desktop/mobile. - Category portraits. -
Secondary campaign images. - Product images by product identifier and
view. - Editorial and story imagery. - UI icon assets.

## 14. Component design specifications

Build a consistent component library around the design system.
Components should share tokens and behavior rather than inventing local
styles.

  -----------------------------------------------------------------------
  Component                           Main design specification
  ----------------------------------- -----------------------------------
  AnnouncementBar                     Black, compact, white microcopy,
                                      optional utility links

  SiteHeader                          Warm neutral, centered wordmark,
                                      category and utility zones

  DesktopNavigation                   Minimal uppercase links, accessible
                                      mega-menu behavior

  MobileNavigation                    Drawer/full-screen menu, expandable
                                      categories

  SearchOverlay                       Clear input, suggestions,
                                      recent/popular searches

  HeroCampaign                        Stone background, oversized display
                                      type, campaign image, CTAs

  CategoryFeatureTile                 Dark surface, portrait image,
                                      title, short copy, link

  EditorialCampaign                   Two-column image/text section,
                                      neutral background

  ServiceBenefits                     Four icon/text items, responsive
                                      grid

  ProductGrid                         Responsive grid with consistent
                                      gaps

  ProductCard                         Image, wishlist, badge, title,
                                      price, optional swatches

  ProductGallery                      Main image, thumbnails, zoom/swipe
                                      support

  ProductFilters                      Clear filter groups, active filter
                                      state, reset action

  SortControl                         Accessible select/menu with current
                                      selection

  CartDrawer                          Item list, quantity controls,
                                      subtotal, checkout CTA

  WishlistButton                      Accessible toggle with
                                      selected/unselected state

  PrimaryButton                       Black filled, white label, visible
                                      focus/active states

  SecondaryLink                       Underlined or restrained text
                                      action

  Footer                              Structured service, policy,
                                      category and social links
  -----------------------------------------------------------------------

### 14.1 Component consistency

-   Use the same button height and typography rules across the store.
-   Keep icon sizing and stroke style consistent.
-   Standardize product image ratios within a collection.
-   Keep product metadata spacing consistent.
-   Use common loading, empty, error and success states.
-   Ensure components work with keyboard and touch input.
-   Keep component variants limited and intentional.

## 15. Accessibility and usability guidelines

Premium visual design must not come at the cost of accessibility.

### 15.1 Contrast and text

-   Meet WCAG 2.2 AA contrast requirements for normal text (generally
    4.5:1) and large text (generally 3:1).
-   Test muted grey text; small text in the screenshot appears very
    compact and should not be copied if contrast or readability is
    inadequate.
-   Do not place important text over photography without sufficient
    contrast.
-   Allow browser zoom and text scaling without clipping.

### 15.2 Keyboard and assistive technology

-   All links, buttons, menus, filters and form controls must be
    keyboard accessible.
-   Provide visible focus indicators.
-   Use semantic headings in logical order.
-   Give icon-only buttons accessible names.
-   Manage focus when opening and closing drawers, dialogs and menus.
-   Support Escape to close overlays where appropriate.
-   Announce cart updates and validation feedback to assistive
    technology.

### 15.3 Touch and interaction

-   Target at least 44 × 44 CSS px for important touch controls where
    practical.
-   Do not rely on hover to reveal essential functionality.
-   Make size/color selections clearly distinguishable.
-   Ensure error messages explain how to correct the issue.
-   Keep checkout forms short, labeled and understandable.

### 15.4 Motion

-   Respect reduced-motion settings.
-   Avoid flashing or disorienting movement.
-   Do not auto-advance essential content without user control.
-   Ensure animated elements remain usable when motion is disabled.

## 16. Frontend implementation recommendations

These recommendations translate the design blueprint into implementation
constraints without prescribing a specific stack.

### 16.1 Design tokens

Create centralized tokens for: - Colors. - Typography families, sizes,
weights and line heights. - Spacing. - Container widths and grid gaps. -
Border widths and radii. - Shadows. - Breakpoints. - Motion durations
and easing.

Avoid scattering raw values across individual components. The token
values in this document are starting estimates and should be refined
after viewing the implementation at real viewport sizes.

### 16.2 Component architecture

-   Build the announcement bar, header, navigation, hero, category
    tiles, service strip, product card, product grid and footer as
    reusable components.
-   Keep product data separate from presentation.
-   Use shared button, icon, badge and form-control variants.
-   Separate desktop and mobile navigation behavior where the
    interaction model differs.
-   Keep campaign content data-driven so seasonal images and copy can be
    updated without rebuilding layout.

### 16.3 Performance

-   Optimize hero and product images.
-   Use responsive image sources and appropriate dimensions.
-   Lazy-load below-the-fold imagery.
-   Prioritize loading the hero asset because it dominates the initial
    viewport.
-   Avoid loading large animation libraries for simple transitions.
-   Prevent layout shift by reserving image dimensions.
-   Keep product browsing and checkout responsive on mid-range mobile
    devices.

### 16.4 Functional completeness

The visual system must support real commerce states: - Loading and
skeleton states. - Empty wishlist and empty cart. - Search with no
results. - Product unavailable or out-of-stock. - Selected size and
color. - Price changes or sale prices. - Cart quantity updates. - Form
validation and payment errors. - Order confirmation.

Do not design only the ideal/default state.

### 16.5 Browser and device validation

Test at minimum: - 375 px mobile width. - 390 px mobile width. - 768 px
tablet width. - 1024 px laptop/tablet landscape width. - 1440 px desktop
width. - 1920 px wide desktop width.

Also test keyboard navigation, zoom, reduced motion and slow network
conditions.

## 17. Design quality checklist

### Visual identity

-   [ ] The site feels editorial, premium and fashion-focused.
-   [ ] Black, white and warm neutrals remain the dominant palette.
-   [ ] Typography has a clear hierarchy.
-   [ ] Photography feels consistent and intentional.
-   [ ] The brand identity is original and does not copy the reference
    wordmark.

### Homepage

-   [ ] Announcement bar is compact and readable.
-   [ ] Header is balanced and navigation is discoverable.
-   [ ] Hero image and oversized typography work together.
-   [ ] Primary and secondary CTAs are clear.
-   [ ] Category strip is visually distinct.
-   [ ] Secondary campaign has clear text/image hierarchy.
-   [ ] Service benefits are legible and accurate.
-   [ ] Featured products have consistent card layouts.

### Commerce UX

-   [ ] Search works and has useful empty states.
-   [ ] Category navigation is usable on desktop and mobile.
-   [ ] Product filters and sorting are understandable.
-   [ ] Product details expose size, color, price and availability.
-   [ ] Wishlist and cart states are clear.
-   [ ] Checkout is simple, responsive and accessible.

### Responsive behavior

-   [ ] No horizontal overflow.
-   [ ] Hero composition adapts to small screens.
-   [ ] Navigation is touch-friendly.
-   [ ] Product grid is readable on mobile.
-   [ ] Service benefits adapt without cramped text.
-   [ ] Product imagery uses appropriate crops.

### Accessibility and performance

-   [ ] Text and controls meet contrast requirements.
-   [ ] Keyboard focus is visible.
-   [ ] Icon-only actions have accessible labels.
-   [ ] Reduced-motion preferences are respected.
-   [ ] Images have appropriate alt text.
-   [ ] Layout shift is minimized.
-   [ ] Below-the-fold images are optimized and lazy-loaded.

## 18. Implementation priorities

Use the following order to preserve design consistency and reduce
rework.

### Priority 1 --- Establish the visual foundation

1.  Confirm the final brand name and logo/wordmark.
2.  Confirm the actual product categories and audience.
3.  Approve the monochromatic warm-neutral palette.
4.  Select and test the typography pairing.
5.  Establish spacing, container and grid tokens.
6.  Define image art direction.

### Priority 2 --- Build the main visual experience

1.  Announcement bar.
2.  Main header and desktop/mobile navigation.
3.  Hero campaign composition.
4.  Category feature strip.
5.  Secondary editorial campaign.
6.  Service-benefit strip.
7.  Featured product section.

### Priority 3 --- Complete shopping components

1.  Product card and product grid.
2.  Collection/category page.
3.  Search and filters.
4.  Product detail page.
5.  Wishlist.
6.  Cart and checkout.

### Priority 4 --- Add interaction polish

1.  Hover and focus states.
2.  Product image transitions.
3.  Menu and search transitions.
4.  Cart drawer behavior.
5.  Add-to-cart feedback.
6.  Subtle scroll reveals where useful.

### Priority 5 --- Validate and refine

1.  Responsive layout review.
2.  Accessibility review.
3.  Image and performance optimization.
4.  Empty, loading and error states.
5.  Cross-browser checks.
6.  Final visual consistency pass.

------------------------------------------------------------------------

## Final design direction

The recommended direction is **Contemporary Editorial Fashion ---
Monochrome Minimalism**.

The resulting store should feel like a refined fashion campaign with the
usability of a mature e-commerce platform. The signature visual elements
are a compact black announcement bar, centered wordmark, warm-grey hero,
oversized black display typography, carefully art-directed model
photography, a high-contrast category band, restrained service icons and
clean product cards.

Preserve the reference's confidence, whitespace, image-led storytelling
and monochromatic character. Improve it with stronger mobile behavior,
more legible commerce information, accessible interactions, consistent
product metadata and complete shopping states.

### Decisions still requiring brand confirmation

The screenshot does not establish: - The final brand name or logo. -
Whether the store sells Men, Women, Kids, Beauty or all four. - The
actual product range, price positioning or customer demographic. -
Shipping thresholds, delivery promises or return policy. - Final font
licenses and exact photography assets. - The actual behavior of menus,
search, wishlist, cart and checkout.

Resolve these business decisions before treating this blueprint as final
production design. The visual system above is a complete starting
specification, while these details must come from the actual brand and
commerce requirements.
