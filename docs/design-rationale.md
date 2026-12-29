
# Design rationale
by Norbert

## Sketches

- **Our sketches:** As only the blog was different from the starter in terms of functionality and user tasks, we only made sketches for that page, because we didn't have an existing layout.

  <img src="blog-sketch.jpg" alt="Blog post layout and blog card sketched for desktop width" width="600">

- **What we changed between them:** During the implementation we added topic tags and a return button to the blog posts.

## Palette and type

| Primary colors | What it is used for |
| --- | --- |
| Cream (canvas) `#F7F3EA` | Page background |
| Dark pine green (forest) `#263B2A` | Main text, links and main buttons |
| Terracotta `#B87960` | Brand colour, card offsets, focus outlines, errors |
| Sage green `#AEB99A` | Accents; a lighter tint is behind beginner badges |

| Secondary colors | What it is used for |
| --- | --- |
| Sand `#D9C5A5` | Accents; a lighter tint is behind the other level badges |
| Oat `#E8D2B8` | Home page intro and footer background |
| Muted moss `#D9DDC7` | Page title blocks and notices |
| Soft green-grey `#596653` | Less important text |

| Text colour | Background colour | Contrast ratio | Measured with |
| --- | --- | --- | --- |
| `#263B2A` | `#F7F3EA` | 10.89:1 | Calculated with coolors.co |
| `#596653` | `#F7F3EA` | 5.50:1 | Calculated with coolors.co |
| `#263B2A` | `#E8D2B8` | 8.24:1 | Calculated with coolors.co |
| `#263B2A` | `#D9DDC7` | 8.68:1 | Calculated with coolors.co |

- **Our fonts and sizes:** Hanken Grotesk, for headings and body text. Sizes are set in `rem`, so they grow if a visitor chooses larger text.

  | Text on the home page | Size | Weight | Line height |
  | --- | --- | --- | --- |
  | Main title | 42 to 72 px, grows with the screen | 900 | 1.02 |
  | Section headings | 30 px | 850 | 1.2 |
  | Card titles | 24 px | 850 | 1.3 |
  | Intro text | 20 px | 400 | 1.55 |
  | Body text | 17 px | 400 | 1.65 |
  | Small labels and footer note | 14 px | 700 for labels, 400 for the note | 1.5 |

- **Why these colours and fonts fit our users:** TODO:

## Layout at phone and laptop width

| Page | On a phone (390 px wide) | On a laptop (1100 px wide) |
| --- | --- | --- |
| All pages | The logo is on top, with the menu on two rows below it. The footer is stacked. | The logo is on the left and the menu is on one row on the right. The footer has the site name on the left and links on the right. |
| Home | The intro text comes first, with the photo below it. Workshop and blog cards are in one column. | The intro text is on the left and the photo on the right. Workshop and blog cards are three in a row. |
| Workshops | The filters are stacked. Cards are in one column, with the photo on top. | The filters are on one row. Cards are two in a row, with the photo on the left of each card. |
| Workshop page | One column: "At a glance" and the instructor come before the description and the booking form. | The description and booking form are on the left, "At a glance" and the instructor on the right. |
| Blog | The search and topic filter are stacked. Cards are in one column. | The search and topic filter are on one row. Cards are two in a row. |
| Blog post | The title block has the text first, with the photo below it. | The title block has the text on the left and the photo on the right. |
| About and Contact | One column. | One wider column. |

## The principles we applied

| Principle | What we did | Where it shows on our site |
| --- | --- | --- |
| Visibility of system status | We show users where they are and what is available. | The menu frames the current section, each session shows how many places are left, and the button says "Saving your booking…" while it works. |
| Recognition rather than recall | We put the facts users compare on the card itself. | Workshop cards show the level, length and price, so users do not have to open each one. |
| Error prevention and recovery | We mark what is needed before sending, and explain problems in words. | The booking form marks fields as required or optional. After a mistake, a box lists each problem and the typed details stay in the form. |
| Minimalist design | A small palette, plenty of white space, and only four text fields in the booking form, one of them optional. |

## Forms and feedback

**Form:** Booking form ("Book your place"), on each workshop's page

| State | What the user sees |
| --- | --- |
| Empty | Each field is marked "(required)" or "(optional)". Sessions show how many places are left, and a notice says that payment is only possible in person. |
| Pending | The button changes to "Saving your booking…" and cannot be pressed again. Screen readers announce the same text. |
| Invalid | A "Not saved" box at the top lists each problem with a link to its field, and each field shows its own message, such as "Enter your first name." What the user typed stays in the form. |
| Full | A full session shows "Full" and cannot be chosen. If the last place goes while the user is typing, the form says "This session is full. Choose another session." and keeps the other details. |
| Failed | If the server has a problem, the form says the booking was not saved and asks the user to try again in a minute. If no answer comes back, it says "Not confirmed", because the booking may have been saved, and that trying again will not book twice. The details stay in the form. |
| Repeated | Sending the same form twice saves one booking and opens the same confirmation. If the session or e-mail address was changed after saving, the form asks the user to reload the page to make another booking. |
| Saved | A confirmation page says "Your booking is saved." and shows the workshop, time and place. It repeats that payment is in person and that this is a practice project, so no one will contact the user. |

## What makes it our own

- **What differs from the starter:** unique logo and favicon, blog page added, blog cards and blog posts are added, workshop pages are more detailed and each one is available for booking, topic tags appearance, workshop card layout is changed on home page to horizontal layout, color palette
- **What we kept from the starter, and why it fits our users:** Basic layout of pages with similar functionality, card appearances, rounded edges, navigation bar, contact page content, footer, booking logic and process. | We have decided to keep these for two reasons:
   - serves same or similar functionality or user task on our site
   - design choices that we agreed on keeping/was matching our vision
